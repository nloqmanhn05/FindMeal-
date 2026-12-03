/* ==========================================================================
   MakanPintar — Pure Vanilla JS Controller
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.MAKAN_DATA;

  const state = {
    view: 'explore',
    previousView: 'explore',
    location: localStorage.getItem('mp_location') || DATA.locations[0],
    searchQuery: '',
    maxBudget: 999,
    promoIndex: 0,
    swapFoodQuery: '',
    swapMaxBudget: null,
    selectedMealId: 'rice-egg-greens',
    qty: 1,
    selectedAddons: new Set(),
    activePass: loadJson('mp_active_pass', null),
    user: loadJson('mp_user', null)
  };

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try {
      if (val === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Ignore storage quota errors
    }
  }

  function formatRM(amount, withSpace = false) {
    return (withSpace ? 'RM ' : 'RM') + Number(amount).toFixed(2);
  }

  function getMealById(id) {
    return DATA.meals.find((m) => m.id === id) || DATA.meals[4];
  }

  // ---- Toast ----
  let toastTimer = null;
  function showToast(message) {
    const el = document.getElementById('toast');
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  // ---- Navigation ----
  function navigate(viewName) {
    if (viewName === 'signin' || viewName === 'signup') {
      window.location.href = viewName + '.html';
      return;
    }
    if (viewName !== state.view && ['explore', 'swap'].includes(state.view)) {
      state.previousView = state.view;
    }
    state.view = viewName;

    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    const target = document.getElementById('view-' + viewName);
    if (target) target.classList.add('active');

    document.querySelectorAll('.nav-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.nav === viewName);
    });

    if (viewName === 'order') renderOrderCard();
    const mainEl = target ? target.querySelector('.view-main') : null;
    if (mainEl) mainEl.scrollTop = 0;
  }

  // ---- Explore View ----
  function renderPromo() {
    const p = DATA.promos[state.promoIndex];
    document.getElementById('promo-eyebrow').textContent = p.eyebrow;
    document.getElementById('promo-title').textContent = p.title;
    document.getElementById('promo-desc').textContent = p.desc;
    document.getElementById('promo-cta').textContent = p.cta;
    document.getElementById('promo-icon').textContent = p.icon;

    const dots = document.getElementById('promo-dots');
    dots.innerHTML = '';
    DATA.promos.forEach((_, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'carousel-dot' + (idx === state.promoIndex ? ' active' : '');
      btn.setAttribute('aria-label', 'Slide ' + (idx + 1));
      btn.addEventListener('click', () => {
        state.promoIndex = idx;
        renderPromo();
      });
      dots.appendChild(btn);
    });
  }

  function renderExploreMeals() {
    const grid = document.getElementById('explore-meal-grid');
    const q = state.searchQuery.trim().toLowerCase();

    // Show explore meals by default, or search across ALL meals when filtering/searching
    const pool = q ? DATA.meals : DATA.meals.filter((m) => m.section === 'explore' || state.maxBudget <= 5);
    const filtered = pool.filter((meal) => {
      const withinBudget = meal.price <= state.maxBudget;
      const matchesQuery =
        !q ||
        meal.name.toLowerCase().includes(q) ||
        meal.fullName.toLowerCase().includes(q) ||
        meal.stall.toLowerCase().includes(q) ||
        meal.badge.toLowerCase().includes(q);
      return withinBudget && matchesQuery;
    });

    // If All Picks & no search, show the 4 primary explore meals first for exact Stitch parity
    const displayList = !q && state.maxBudget === 999
      ? DATA.meals.filter((m) => m.section === 'explore')
      : filtered;

    document.getElementById('explore-meal-count').textContent =
      displayList.length + (displayList.length === 1 ? ' meal' : ' meals');

    if (displayList.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <span class="material-symbols-outlined">search_off</span>
          <div style="font-weight:700;color:var(--text);">No meals found</div>
          <div style="font-size:12px;margin-top:4px;">Try another keyword or increase your budget filter.</div>
        </div>
      `;
      return;
    }

    grid.innerHTML = displayList
      .map(
        (meal) => `
      <article class="meal-card">
        <div>
          <div class="meal-img-wrap">
            <img src="${meal.image}" alt="${escapeHtml(meal.fullName)}" loading="lazy">
          </div>
          <div class="meal-body">
            <h3 class="meal-title">${escapeHtml(meal.name)}</h3>
            <p class="meal-stall">
              <span class="material-symbols-outlined">storefront</span>
              <span>${escapeHtml(meal.stall)}</span>
            </p>
            <div class="meal-price">${formatRM(meal.price, true)}</div>
          </div>
        </div>
        <div class="meal-footer">
          <button type="button" class="btn-order-card" data-open-meal="${meal.id}">
            <span class="material-symbols-outlined">receipt_long</span>
            <span>Order Card</span>
          </button>
        </div>
      </article>`
      )
      .join('');
  }

  // ---- Smart Swap View ----
  function renderSwapMeals() {
    const grid = document.getElementById('swap-meal-grid');
    const statusEl = document.getElementById('swap-filter-status');
    const clearBtn = document.getElementById('btn-swap-clear');

    const q = state.swapFoodQuery.trim().toLowerCase();
    const hasBudget = state.swapMaxBudget !== null && !Number.isNaN(state.swapMaxBudget) && state.swapMaxBudget >= 0;
    const hasFilter = Boolean(q) || hasBudget;

    clearBtn.classList.toggle('visible', hasFilter);

    const pool = hasFilter
      ? DATA.meals.slice().sort((a, b) => {
          if (a.section !== b.section) return a.section === 'swap' ? -1 : 1;
          return a.price - b.price;
        })
      : DATA.meals.filter((m) => m.section === 'swap');

    const results = pool.filter((meal) => {
      const matchesFood =
        !q ||
        meal.name.toLowerCase().includes(q) ||
        meal.fullName.toLowerCase().includes(q) ||
        meal.badge.toLowerCase().includes(q) ||
        meal.stall.toLowerCase().includes(q) ||
        meal.servingText.toLowerCase().includes(q);
      const matchesBudget = !hasBudget || meal.price <= state.swapMaxBudget;
      return matchesFood && matchesBudget;
    });

    if (!hasFilter) {
      statusEl.textContent = 'Type food name, budget, or both for sharper picks';
    } else {
      const parts = [];
      if (q) parts.push(`"${state.swapFoodQuery.trim()}"`);
      if (hasBudget) parts.push(`<= ${formatRM(state.swapMaxBudget)}`);
      statusEl.textContent = `${results.length} ${results.length === 1 ? 'match' : 'matches'} for ${parts.join(' · ')}`;
    }

    if (results.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <span class="material-symbols-outlined">search_off</span>
          <div style="font-weight:700;color:var(--text);">No matching meals</div>
          <div style="font-size:12px;margin-top:4px;">Try a broader food keyword or higher RM budget.</div>
          <button type="button" class="budget-pill active" id="btn-swap-empty-reset" style="margin-top:12px;">
            Reset Filters
          </button>
        </div>
      `;
      document.getElementById('btn-swap-empty-reset').addEventListener('click', resetSwapFilters);
      return;
    }

    grid.innerHTML = results
      .map(
        (meal) => `
      <article class="swap-card" data-open-meal="${meal.id}" role="button" tabindex="0">
        <div class="meal-img-wrap">
          <img src="${meal.image}" alt="${escapeHtml(meal.name)}" loading="lazy">
          <span class="meal-tag-badge">${escapeHtml(meal.badge)}</span>
        </div>
        <div class="swap-card-body">
          <div>
            <h4 class="swap-card-title">${escapeHtml(meal.name)}</h4>
            <div class="swap-card-stall">${escapeHtml(meal.stall)}</div>
            <div class="swap-card-price">${formatRM(meal.price)}</div>
          </div>
          <div class="swap-verified">
            <span class="material-symbols-outlined">check_circle</span>
            <span>Last verified: ${escapeHtml(meal.verifiedDate)}</span>
          </div>
        </div>
      </article>`
      )
      .join('');
  }

  function resetSwapFilters() {
    state.swapFoodQuery = '';
    state.swapMaxBudget = null;
    document.getElementById('swap-food-input').value = '';
    document.getElementById('swap-budget-input').value = '';
    renderSwapMeals();
  }

  // ---- Order Card View ----
  function openMealOrder(mealId) {
    state.selectedMealId = mealId;
    state.qty = 1;
    state.selectedAddons.clear();
    const routeBox = document.getElementById('route-toggle');
    routeBox.classList.remove('open');
    routeBox.setAttribute('aria-expanded', 'false');
    navigate('order');
  }

  function calculateTotal() {
    const meal = getMealById(state.selectedMealId);
    let addonsPerUnit = 0;
    DATA.addons.forEach((a) => {
      if (state.selectedAddons.has(a.id)) addonsPerUnit += a.price;
    });
    return (meal.price + addonsPerUnit) * state.qty;
  }

  function renderOrderCard() {
    const meal = getMealById(state.selectedMealId);
    document.getElementById('order-img').src = meal.image;
    document.getElementById('order-img').alt = meal.fullName;
    document.getElementById('order-prep-time').textContent = meal.prepTime;
    document.getElementById('order-stall').textContent = meal.stall.toUpperCase();
    document.getElementById('order-dish').textContent = meal.fullName;
    document.getElementById('order-serving').textContent = meal.servingText;
    document.getElementById('order-location').textContent = meal.location;
    document.getElementById('order-walk').textContent = meal.walkTime;
    document.getElementById('order-landmark').textContent = meal.fromLandmark;
    document.getElementById('order-directions').textContent = meal.directions;

    // Render add-on chips
    const chipsEl = document.getElementById('addon-chips');
    chipsEl.innerHTML = DATA.addons
      .map((addon) => {
        const active = state.selectedAddons.has(addon.id) ? ' active' : '';
        return `<button type="button" class="addon-chip${active}" data-addon="${addon.id}">${escapeHtml(addon.label)}</button>`;
      })
      .join('');

    updateOrderTotals();
  }

  function updateOrderTotals() {
    const total = calculateTotal();
    document.getElementById('qty-display').textContent = String(state.qty);
    document.getElementById('btn-qty-minus').disabled = state.qty <= 1;
    document.getElementById('price-display').textContent = formatRM(total);
    document.getElementById('btn-order-text').textContent = 'Make an Order - ' + formatRM(total);
  }

  function renderActivePassUI() {
    const banner = document.getElementById('active-pass-banner');
    const badge = document.getElementById('nav-order-badge');
    if (state.activePass) {
      banner.classList.add('visible');
      badge.classList.add('visible');
      document.getElementById('active-pass-title').textContent =
        'Active Pass ' + state.activePass.token + ' · ' + state.activePass.totalText;
      document.getElementById('active-pass-sub').textContent =
        state.activePass.qty + 'x ' + state.activePass.dish + ' · ' + state.activePass.stall;
    } else {
      banner.classList.remove('visible');
      badge.classList.remove('visible');
    }
  }

  function openOrderModal(pass) {
    document.getElementById('modal-token').textContent = pass.token;
    document.getElementById('modal-summary').textContent = pass.qty + 'x · ' + pass.totalText;
    document.getElementById('modal-order-desc').innerHTML =
      `Show pass <strong>${escapeHtml(pass.token)}</strong> at ${escapeHtml(pass.stall)} counter to collect and pay.`;
    document.getElementById('order-modal').classList.add('open');
  }

  function closeOrderModal() {
    document.getElementById('order-modal').classList.remove('open');
  }

  // ---- Location & Profile Sheets ----
  function openLocationSheet() {
    document.getElementById('sheet-title').textContent = 'Select Campus Cafeteria';
    document.getElementById('sheet-subtitle').textContent = 'Showing verified student stalls near you';
    const list = document.getElementById('sheet-list');
    list.innerHTML = DATA.locations
      .map((loc) => {
        const sel = loc === state.location;
        return `
          <button type="button" class="sheet-option${sel ? ' selected' : ''}" data-pick-loc="${escapeHtml(loc)}">
            <span>${escapeHtml(loc)}</span>
            <span class="material-symbols-outlined" style="font-size:18px;color:var(--brand);">${sel ? 'check_circle' : 'location_on'}</span>
          </button>`;
      })
      .join('');
    document.getElementById('sheet-modal').classList.add('open');
  }

  function openProfileSheet() {
    if (!state.user) {
      window.location.href = 'signin.html';
      return;
    }
    document.getElementById('sheet-title').textContent = state.user.name;
    document.getElementById('sheet-subtitle').textContent =
      state.user.role + ' · ' + state.user.email;
    const list = document.getElementById('sheet-list');
    list.innerHTML = `
      <button type="button" class="sheet-option" id="btn-sheet-pass">
        <span>${state.activePass ? 'View Active Pass (' + escapeHtml(state.activePass.token) + ')' : 'No active order pass yet'}</span>
        <span class="material-symbols-outlined" style="font-size:18px;color:var(--brand);">receipt_long</span>
      </button>
      <button type="button" class="sheet-option" id="btn-sheet-signout" style="color:var(--error);">
        <span>Sign Out</span>
        <span class="material-symbols-outlined" style="font-size:18px;">logout</span>
      </button>
    `;
    document.getElementById('sheet-modal').classList.add('open');

    document.getElementById('btn-sheet-pass').addEventListener('click', () => {
      closeSheetModal();
      if (state.activePass) openOrderModal(state.activePass);
      else navigate('order');
    });
    document.getElementById('btn-sheet-signout').addEventListener('click', () => {
      state.user = null;
      saveJson('mp_user', null);
      updateProfileDot();
      closeSheetModal();
      showToast('Signed out of MakanPintar');
    });
  }

  function closeSheetModal() {
    document.getElementById('sheet-modal').classList.remove('open');
  }

  function updateProfileDot() {
    document.getElementById('avatar-online-dot').classList.toggle('visible', Boolean(state.user));
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ---- Event Wiring ----
  function bindEvents() {
    // Global nav buttons
    document.addEventListener('click', (e) => {
      const navBtn = e.target.closest('[data-nav]');
      if (navBtn) {
        e.preventDefault();
        navigate(navBtn.dataset.nav);
        return;
      }

      const openMealBtn = e.target.closest('[data-open-meal]');
      if (openMealBtn) {
        openMealOrder(openMealBtn.dataset.openMeal);
        return;
      }

      const addonBtn = e.target.closest('[data-addon]');
      if (addonBtn) {
        const id = addonBtn.dataset.addon;
        if (state.selectedAddons.has(id)) state.selectedAddons.delete(id);
        else state.selectedAddons.add(id);
        addonBtn.classList.toggle('active');
        updateOrderTotals();
        return;
      }

      const locPick = e.target.closest('[data-pick-loc]');
      if (locPick) {
        state.location = locPick.dataset.pickLoc;
        localStorage.setItem('mp_location', state.location);
        document.getElementById('current-location-label').textContent = state.location;
        closeSheetModal();
        showToast('Switched to ' + state.location);
        return;
      }

      const eyeBtn = e.target.closest('[data-toggle-pass]');
      if (eyeBtn) {
        const input = document.getElementById(eyeBtn.dataset.togglePass);
        const icon = eyeBtn.querySelector('.material-symbols-outlined');
        const showing = input.type === 'text';
        input.type = showing ? 'password' : 'text';
        icon.textContent = showing ? 'visibility_off' : 'visibility';
      }
    });

    // Explore controls
    document.getElementById('btn-location-picker').addEventListener('click', openLocationSheet);
    document.getElementById('btn-profile').addEventListener('click', openProfileSheet);
    document.getElementById('btn-header-search').addEventListener('click', () => {
      document.getElementById('explore-search-input').focus();
    });

    const searchInput = document.getElementById('explore-search-input');
    const clearBtn = document.getElementById('btn-search-clear');
    searchInput.addEventListener('input', () => {
      state.searchQuery = searchInput.value;
      clearBtn.classList.toggle('visible', state.searchQuery.length > 0);
      renderExploreMeals();
    });
    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      state.searchQuery = '';
      clearBtn.classList.remove('visible');
      renderExploreMeals();
    });

    document.getElementById('btn-filter-cycle').addEventListener('click', () => {
      const pills = Array.from(document.querySelectorAll('.budget-pill'));
      const activeIdx = pills.findIndex((p) => p.classList.contains('active'));
      const next = pills[(activeIdx + 1) % pills.length];
      next.click();
    });

    document.getElementById('budget-pills').addEventListener('click', (e) => {
      const pill = e.target.closest('.budget-pill');
      if (!pill) return;
      document.querySelectorAll('.budget-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      state.maxBudget = Number(pill.dataset.max);
      renderExploreMeals();
    });

    document.getElementById('promo-cta').addEventListener('click', () => {
      const p = DATA.promos[state.promoIndex];
      navigate(p.action);
    });

    document.getElementById('active-pass-banner').addEventListener('click', () => {
      if (state.activePass) openOrderModal(state.activePass);
    });

    // Smart Swap controls
    const swapFoodInput = document.getElementById('swap-food-input');
    const swapBudgetInput = document.getElementById('swap-budget-input');

    swapFoodInput.addEventListener('input', () => {
      state.swapFoodQuery = swapFoodInput.value;
      renderSwapMeals();
    });

    swapBudgetInput.addEventListener('input', () => {
      const raw = swapBudgetInput.value.trim();
      state.swapMaxBudget = raw === '' ? null : parseFloat(raw);
      renderSwapMeals();
    });

    document.getElementById('btn-swap-clear').addEventListener('click', resetSwapFilters);
    document.getElementById('btn-swap-eco').addEventListener('click', () => {
      showToast('Smart Swaps add greens & protein with RM0 extra cost!');
    });

    // Order Card controls
    document.getElementById('btn-order-back').addEventListener('click', () => {
      navigate(state.previousView || 'explore');
    });
    document.getElementById('btn-order-eco').addEventListener('click', () => {
      showToast('Verified subsidized student price · Updated today');
    });

    document.getElementById('btn-qty-plus').addEventListener('click', () => {
      if (state.qty < 10) {
        state.qty += 1;
        updateOrderTotals();
      }
    });
    document.getElementById('btn-qty-minus').addEventListener('click', () => {
      if (state.qty > 1) {
        state.qty -= 1;
        updateOrderTotals();
      }
    });

    const routeToggle = document.getElementById('route-toggle');
    routeToggle.addEventListener('click', () => {
      const isOpen = routeToggle.classList.toggle('open');
      routeToggle.setAttribute('aria-expanded', String(isOpen));
    });

    let submittingOrder = false;
    document.getElementById('btn-submit-order').addEventListener('click', () => {
      if (submittingOrder) return;
      submittingOrder = true;
      const textEl = document.getElementById('btn-order-text');
      const iconEl = document.getElementById('btn-order-icon');
      textEl.textContent = 'Creating pass...';
      iconEl.innerHTML = '<span class="spinner"></span>';

      setTimeout(() => {
        submittingOrder = false;
        iconEl.textContent = 'arrow_forward';
        const meal = getMealById(state.selectedMealId);
        const totalText = formatRM(calculateTotal());
        const tokenNum = Math.floor(200 + Math.random() * 700);
        const pass = {
          token: '#MP-' + tokenNum,
          dish: meal.name,
          stall: meal.stall,
          qty: state.qty,
          totalText
        };
        state.activePass = pass;
        saveJson('mp_active_pass', pass);
        updateOrderTotals();
        renderActivePassUI();
        openOrderModal(pass);
      }, 600);
    });

    // Order Modal buttons
    document.getElementById('btn-modal-keep').addEventListener('click', () => {
      closeOrderModal();
      showToast('Pass saved to My Order & Explore banner');
    });
    document.getElementById('btn-modal-explore').addEventListener('click', () => {
      closeOrderModal();
      navigate('explore');
    });
    document.getElementById('order-modal').addEventListener('click', (e) => {
      if (e.target.id === 'order-modal') closeOrderModal();
    });

    // Sheet Modal buttons
    document.getElementById('btn-sheet-close').addEventListener('click', closeSheetModal);
    document.getElementById('sheet-modal').addEventListener('click', (e) => {
      if (e.target.id === 'sheet-modal') closeSheetModal();
    });
  }

  // ---- Init ----
  function init() {
    document.getElementById('current-location-label').textContent = state.location;
    renderPromo();
    renderExploreMeals();
    renderSwapMeals();
    renderOrderCard();
    renderActivePassUI();
    updateProfileDot();
    bindEvents();

    // Auto-advance promo banner every 6 seconds when on explore
    setInterval(() => {
      if (state.view === 'explore') {
        state.promoIndex = (state.promoIndex + 1) % DATA.promos.length;
        renderPromo();
      }
    }, 6000);
  }

  init();
})();
