/* ==========================================================================
   MakanPintar — Pure Vanilla JS Controller (Multi-Page Safe)
   Works seamlessly across index.html, swap.html, order.html, and orders.html
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.MAKAN_DATA;

  const PAGE_MAP = {
    explore: 'index.html',
    swap: 'swap.html',
    order: 'order.html',
    orders: 'orders.html',
    signin: 'signin.html',
    signup: 'signup.html'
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

  function loadSession(key, fallback) {
    try {
      const raw = sessionStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveSession(key, val) {
    try {
      if (val === null) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Ignore storage errors
    }
  }

  function normalizeToken(token) {
    if (/^M\d{2}$/.test(String(token || ''))) return token;
    const digits = String(token || '').replace(/\D/g, '');
    const two = digits.length >= 2 ? digits.slice(-2) : String(Math.floor(10 + Math.random() * 90));
    return 'M' + two;
  }

  function loadInitialOrders() {
    const saved = loadJson('mp_orders', null);
    if (Array.isArray(saved)) {
      let changed = false;
      const normalized = saved.map((o) => {
        const nextToken = normalizeToken(o.token);
        if (nextToken !== o.token) changed = true;
        return { ...o, token: nextToken };
      });
      if (changed) saveJson('mp_orders', normalized);
      return normalized;
    }
    const legacy = loadJson('mp_active_pass', null);
    if (legacy && legacy.token) {
      const migrated = [{
        id: 'ord-' + Date.now(),
        token: normalizeToken(legacy.token),
        mealId: 'rice-egg-greens',
        dish: legacy.dish || 'Meal Order',
        stall: legacy.stall || 'Campus Stall',
        qty: legacy.qty || 1,
        addons: [],
        addonIds: [],
        totalText: legacy.totalText || 'RM4.00',
        image: DATA.meals[4].image,
        status: 'active',
        createdAt: Date.now()
      }];
      saveJson('mp_orders', migrated);
      return migrated;
    }
    return [];
  }

  const orderDraft = loadSession('mp_order_draft', null) || {};

  const state = {
    view: detectCurrentView(),
    previousView: loadSession('mp_prev_view', 'explore'),
    location: localStorage.getItem('mp_location') || DATA.locations[0],
    searchQuery: '',
    maxBudget: 999,
    promoIndex: 0,
    swapFoodQuery: '',
    swapMaxBudget: null,
    swapGroupId: 'ice',
    swapSort: 'best',
    selectedMealId: orderDraft.selectedMealId || 'rice-egg-greens',
    selectedMealOverride: orderDraft.selectedMealOverride || null,
    editingOrderId: orderDraft.editingOrderId || null,
    qty: orderDraft.qty || 1,
    selectedAddons: new Set(orderDraft.addonIds || []),
    orders: loadInitialOrders(),
    user: loadJson('mp_user', null)
  };

  function detectCurrentView() {
    if (document.getElementById('view-explore')) return 'explore';
    if (document.getElementById('view-swap')) return 'swap';
    if (document.getElementById('view-order')) return 'order';
    if (document.getElementById('view-orders')) return 'orders';
    return 'explore';
  }

  function saveOrderDraft() {
    saveSession('mp_order_draft', {
      selectedMealId: state.selectedMealId,
      selectedMealOverride: state.selectedMealOverride,
      editingOrderId: state.editingOrderId,
      qty: state.qty,
      addonIds: Array.from(state.selectedAddons)
    });
  }

  function formatRM(amount, withSpace = false) {
    return (withSpace ? 'RM ' : 'RM') + Number(amount).toFixed(2);
  }

  function findSwapOfferMeal(offerId) {
    for (const group of DATA.swapCatalog || []) {
      const offer = group.offers.find((o) => o.id === offerId);
      if (offer) {
        return {
          id: offer.id,
          name: group.itemName,
          fullName: group.itemName,
          stall: offer.stall,
          price: offer.price,
          prepTime: offer.prepTime,
          servingText: offer.servingText,
          location: offer.location,
          walkTime: offer.walkTime,
          fromLandmark: offer.fromLandmark,
          directions: offer.directions,
          image: group.image
        };
      }
    }
    return null;
  }

  function getMealById(id) {
    if (state.selectedMealOverride && state.selectedMealOverride.id === id) {
      return state.selectedMealOverride;
    }
    return DATA.meals.find((m) => m.id === id) || findSwapOfferMeal(id) || DATA.meals[4];
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ---- Toast ----
  let toastTimer = null;
  function showToast(message) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  // ---- Navigation (Multi-Page + Single-Page Safe) ----
  function navigate(viewName) {
    if (['explore', 'swap', 'orders'].includes(state.view) && viewName !== state.view) {
      saveSession('mp_prev_view', state.view);
    }

    const targetEl = document.getElementById('view-' + viewName);
    if (targetEl) {
      state.view = viewName;
      document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
      targetEl.classList.add('active');
      const activeNavKey = viewName === 'order' ? 'orders' : viewName;
      document.querySelectorAll('.nav-tab').forEach((tab) => {
        tab.classList.toggle('active', tab.dataset.nav === activeNavKey);
      });
      if (viewName === 'order') renderOrderCard();
      if (viewName === 'orders') renderOrdersList();
      const mainEl = targetEl.querySelector('.view-main');
      if (mainEl) mainEl.scrollTop = 0;
      return;
    }

    const page = PAGE_MAP[viewName];
    if (page) {
      window.location.href = page;
    }
  }

  // ---- Explore View ----
  function renderPromo() {
    const eyebrow = document.getElementById('promo-eyebrow');
    if (!eyebrow) return;
    const p = DATA.promos[state.promoIndex];
    eyebrow.textContent = p.eyebrow;
    document.getElementById('promo-title').textContent = p.title;
    document.getElementById('promo-desc').textContent = p.desc;
    document.getElementById('promo-cta').textContent = p.cta;
    document.getElementById('promo-icon').textContent = p.icon;

    const dots = document.getElementById('promo-dots');
    if (!dots) return;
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
    if (!grid) return;
    const q = state.searchQuery.trim().toLowerCase();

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

    const displayList = !q && state.maxBudget === 999
      ? DATA.meals.filter((m) => m.section === 'explore')
      : filtered;

    const countEl = document.getElementById('explore-meal-count');
    if (countEl) {
      countEl.textContent = displayList.length + (displayList.length === 1 ? ' meal' : ' meals');
    }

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

  // ---- Smart Swap View (Same-Food Price & Distance Comparator) ----
  function renderSwapMeals() {
    const listEl = document.getElementById('swap-shop-list');
    if (!listEl) return;

    const statusEl = document.getElementById('swap-filter-status');
    const clearBtn = document.getElementById('btn-swap-clear');
    const savingsBanner = document.getElementById('swap-savings-banner');

    const q = state.swapFoodQuery.trim().toLowerCase();
    const hasBudget = state.swapMaxBudget !== null && !Number.isNaN(state.swapMaxBudget) && state.swapMaxBudget >= 0;
    if (clearBtn) clearBtn.classList.toggle('visible', Boolean(q) || hasBudget);

    let matchedGroups = [];
    if (q) {
      matchedGroups = DATA.swapCatalog.filter(
        (g) =>
          g.itemName.toLowerCase().includes(q) ||
          g.label.toLowerCase().includes(q) ||
          g.keywords.some((kw) => kw.includes(q) || q.includes(kw))
      );
    } else {
      const selected = DATA.swapCatalog.find((g) => g.id === state.swapGroupId) || DATA.swapCatalog[0];
      if (selected) matchedGroups = [selected];
    }

    const allOffers = [];
    matchedGroups.forEach((group) => {
      group.offers.forEach((offer) => {
        if (!hasBudget || offer.price <= state.swapMaxBudget) {
          allOffers.push({
            ...offer,
            groupId: group.id,
            itemName: group.itemName,
            image: group.image
          });
        }
      });
    });

    if (q && allOffers.length === 0) {
      DATA.meals.forEach((m) => {
        const matchesFood =
          m.name.toLowerCase().includes(q) ||
          m.fullName.toLowerCase().includes(q) ||
          m.stall.toLowerCase().includes(q);
        const matchesBudget = !hasBudget || m.price <= state.swapMaxBudget;
        if (matchesFood && matchesBudget) {
          const distMatch = String(m.walkTime || '').match(/(\d+)\s*m\)/);
          allOffers.push({
            id: m.id,
            groupId: m.id,
            itemName: m.name,
            stall: m.stall,
            price: m.price,
            distanceM: distMatch ? Number(distMatch[1]) : 250,
            walkTime: m.walkTime,
            fromLandmark: m.fromLandmark,
            location: m.location,
            prepTime: m.prepTime,
            servingText: m.servingText,
            directions: m.directions,
            image: m.image
          });
        }
      });
    }

    allOffers.sort((a, b) => {
      if (state.swapSort === 'distance') {
        return a.distanceM !== b.distanceM ? a.distanceM - b.distanceM : a.price - b.price;
      }
      return a.price !== b.price ? a.price - b.price : a.distanceM - b.distanceM;
    });

    if (allOffers.length === 0) {
      if (savingsBanner) savingsBanner.classList.add('hidden');
      if (statusEl) statusEl.textContent = 'No shops match your filter';
      listEl.innerHTML = `
        <div class="empty-state">
          <span class="material-symbols-outlined">search_off</span>
          <div style="font-weight:700;color:var(--text);">No matching shop offers</div>
          <div style="font-size:12px;margin-top:4px;">Try another item like Ice, Roti Canai, or raise your RM budget.</div>
          <button type="button" class="budget-pill active" id="btn-swap-empty-reset" style="margin-top:12px;">
            Reset Filters
          </button>
        </div>
      `;
      document.getElementById('btn-swap-empty-reset')?.addEventListener('click', resetSwapFilters);
      return;
    }

    const minPrice = Math.min(...allOffers.map((o) => o.price));
    const maxPrice = Math.max(...allOffers.map((o) => o.price));
    const bestOverall = allOffers
      .slice()
      .sort((a, b) => (a.price !== b.price ? a.price - b.price : a.distanceM - b.distanceM))[0];
    const savings = maxPrice - minPrice;

    if (savingsBanner) {
      savingsBanner.classList.remove('hidden');
      document.getElementById('swap-savings-title').textContent = `Best Deal: ${bestOverall.stall}`;
      document.getElementById('swap-savings-sub').textContent =
        `${bestOverall.itemName} · ${formatRM(bestOverall.price, true)} · ${bestOverall.walkTime}`;
      document.getElementById('swap-savings-pill').textContent =
        savings > 0.001 ? `Save ${formatRM(savings, true)}` : 'Lowest';
    }

    const itemLabel = q ? `"${state.swapFoodQuery.trim()}"` : matchedGroups[0].itemName;
    if (statusEl) {
      statusEl.textContent = `Comparing ${allOffers.length} ${allOffers.length === 1 ? 'shop' : 'shops'} for ${itemLabel}`;
    }

    listEl.innerHTML = allOffers
      .map((offer) => {
        const isBest = offer.id === bestOverall.id;
        return `
          <article class="swap-shop-card${isBest ? ' is-best' : ''}" data-open-swap-offer="${offer.id}" role="button" tabindex="0">
            <div class="swap-shop-left">
              <div class="swap-shop-name">${escapeHtml(offer.itemName)}</div>
              <div class="swap-shop-meta">
                <span>${escapeHtml(offer.stall)}</span>
                <span>·</span>
                <span class="swap-distance-pill">
                  <span class="material-symbols-outlined">directions_walk</span>
                  ${escapeHtml(offer.walkTime)}
                </span>
              </div>
            </div>
            <div class="swap-shop-right">
              <span class="swap-shop-price">${formatRM(offer.price, true)}</span>
            </div>
          </article>`;
      })
      .join('');
  }

  function resetSwapFilters() {
    state.swapFoodQuery = '';
    state.swapMaxBudget = null;
    const foodEl = document.getElementById('swap-food-input');
    const budgetEl = document.getElementById('swap-budget-input');
    if (foodEl) foodEl.value = '';
    if (budgetEl) budgetEl.value = '';
    renderSwapMeals();
  }

  // ---- Order Card View ----
  function openMealOrder(mealId, overrideMeal = null) {
    state.selectedMealId = mealId;
    state.selectedMealOverride = overrideMeal;
    state.editingOrderId = null;
    state.qty = 1;
    state.selectedAddons.clear();
    saveOrderDraft();
    const routeBox = document.getElementById('route-toggle');
    if (routeBox) {
      routeBox.classList.remove('open');
      routeBox.setAttribute('aria-expanded', 'false');
    }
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
    const imgEl = document.getElementById('order-img');
    if (!imgEl) return;
    const meal = getMealById(state.selectedMealId);
    imgEl.src = meal.image;
    imgEl.alt = meal.fullName;
    document.getElementById('order-prep-time').textContent = meal.prepTime;
    document.getElementById('order-stall').textContent = meal.stall.toUpperCase();
    document.getElementById('order-dish').textContent = meal.fullName;
    document.getElementById('order-serving').textContent = meal.servingText;
    document.getElementById('order-location').textContent = meal.location;
    document.getElementById('order-walk').textContent = meal.walkTime;
    const landmarkEl = document.getElementById('order-landmark');
    if (landmarkEl) landmarkEl.textContent = meal.fromLandmark;
    document.getElementById('order-directions').textContent = meal.directions;

    const chipsEl = document.getElementById('addon-chips');
    if (chipsEl) {
      chipsEl.innerHTML = DATA.addons
        .map((addon) => {
          const active = state.selectedAddons.has(addon.id) ? ' active' : '';
          return `<button type="button" class="addon-chip${active}" data-addon="${addon.id}">${escapeHtml(addon.label)}</button>`;
        })
        .join('');
    }

    updateOrderTotals();
  }

  function updateOrderTotals() {
    const qtyEl = document.getElementById('qty-display');
    if (!qtyEl) return;
    const total = calculateTotal();
    const savedOrder = state.editingOrderId
      ? state.orders.find((o) => o.id === state.editingOrderId)
      : null;

    qtyEl.textContent = String(state.qty);
    document.getElementById('btn-qty-minus').disabled = state.qty <= 1;
    document.getElementById('price-display').textContent = formatRM(total);

    const textEl = document.getElementById('btn-order-text');
    const iconEl = document.getElementById('btn-order-icon');
    if (savedOrder) {
      textEl.textContent = 'Show Pass';
      iconEl.textContent = 'qr_code_2';
    } else {
      textEl.textContent = 'Make Order';
      iconEl.textContent = 'shopping_bag';
    }
  }

  function renderActivePassUI() {
    const badge = document.getElementById('nav-order-badge');
    if (!badge) return;
    const activeOrders = state.orders.filter((o) => o.status === 'active');

    if (activeOrders.length > 0) {
      badge.classList.add('visible');
      badge.textContent = String(activeOrders.length);
    } else {
      badge.classList.remove('visible');
    }
  }

  function renderOrdersList() {
    const listEl = document.getElementById('orders-list');
    if (!listEl) return;

    const titleEl = document.getElementById('orders-summary-title');
    const subEl = document.getElementById('orders-summary-sub');
    const pillEl = document.getElementById('orders-count-pill');

    const activeCount = state.orders.filter((o) => o.status === 'active').length;
    if (pillEl) pillEl.textContent = `${activeCount} active`;

    if (state.orders.length === 0) {
      if (titleEl) titleEl.textContent = 'No Meal Passes Yet';
      if (subEl) subEl.textContent = 'Pick a meal from Explore or Swap to create an order pass';
      listEl.innerHTML = `
        <div class="empty-state">
          <span class="material-symbols-outlined">receipt_long</span>
          <div style="font-weight:700;color:var(--text);">Your order list is empty</div>
          <div style="font-size:12px;margin-top:4px;">Place multiple orders across stalls and track all your passes here.</div>
          <button type="button" class="budget-pill active" data-nav="explore" style="margin-top:12px;">
            Browse Meals
          </button>
        </div>
      `;
      return;
    }

    if (titleEl) titleEl.textContent = activeCount > 0 ? 'Active Meal Passes' : 'All Passes Collected';
    if (subEl) {
      subEl.textContent = `${state.orders.length} total ${state.orders.length === 1 ? 'order' : 'orders'} · Show token at stall counter`;
    }

    listEl.innerHTML = state.orders
      .map((order) => {
        const isCollected = order.status === 'collected';
        const addonsText = order.addons && order.addons.length > 0
          ? `${order.qty}x · ${order.addons.join(', ')}`
          : `${order.qty}x · Standard serving`;
        return `
          <article class="order-list-card${isCollected ? ' is-collected' : ''}" data-order-detail="${order.id}" role="button" tabindex="0">
            <div class="order-list-top">
              <img class="order-list-thumb" src="${order.image}" alt="${escapeHtml(order.dish)}" loading="lazy">
              <div class="order-list-info">
                <div class="order-list-meta">
                  <span class="order-token-pill">${escapeHtml(order.token)}</span>
                  <span class="order-status-pill${isCollected ? ' collected' : ''}">
                    ${isCollected ? 'Collected' : 'Ready to Collect'}
                  </span>
                </div>
                <div class="order-list-dish">${escapeHtml(order.dish)}</div>
                <div class="order-list-stall">${escapeHtml(order.stall)}</div>
                <div class="order-list-addons">${escapeHtml(addonsText)}</div>
              </div>
            </div>
            <div class="order-list-bottom">
              <span class="order-list-price">${escapeHtml(order.totalText)}</span>
              <div class="order-list-actions">
                <button type="button" class="order-action-btn" data-toggle-collected="${order.id}">
                  ${isCollected ? 'Reopen' : 'Collected'}
                </button>
              </div>
            </div>
          </article>`;
      })
      .join('');
  }

  function openOrderModal(pass) {
    const modal = document.getElementById('order-modal');
    if (!modal) return;
    document.getElementById('modal-token').textContent = pass.token;
    document.getElementById('modal-summary').textContent = pass.qty + 'x · ' + pass.totalText;
    document.getElementById('modal-order-desc').innerHTML =
      `Show pass <strong>${escapeHtml(pass.token)}</strong> at ${escapeHtml(pass.stall)} counter to collect and pay.`;
    modal.classList.add('open');
  }

  function closeOrderModal() {
    document.getElementById('order-modal')?.classList.remove('open');
  }

  // ---- Location & Profile Sheets ----
  function openLocationSheet() {
    const modal = document.getElementById('sheet-modal');
    if (!modal) return;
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
    modal.classList.add('open');
  }

  function openProfileSheet() {
    if (!state.user) {
      window.location.href = 'signin.html';
      return;
    }
    const modal = document.getElementById('sheet-modal');
    if (!modal) return;
    document.getElementById('sheet-title').textContent = state.user.name;
    document.getElementById('sheet-subtitle').textContent =
      state.user.role + ' · ' + state.user.email;
    const list = document.getElementById('sheet-list');
    const activeCount = state.orders.filter((o) => o.status === 'active').length;
    list.innerHTML = `
      <button type="button" class="sheet-option" id="btn-sheet-pass">
        <span>${activeCount > 0 ? `View My Orders (${activeCount} active)` : 'No active order pass yet'}</span>
        <span class="material-symbols-outlined" style="font-size:18px;color:var(--brand);">receipt_long</span>
      </button>
      <button type="button" class="sheet-option" id="btn-sheet-signout" style="color:var(--error);">
        <span>Sign Out</span>
        <span class="material-symbols-outlined" style="font-size:18px;">logout</span>
      </button>
    `;
    modal.classList.add('open');

    document.getElementById('btn-sheet-pass')?.addEventListener('click', () => {
      closeSheetModal();
      navigate('orders');
    });
    document.getElementById('btn-sheet-signout')?.addEventListener('click', () => {
      state.user = null;
      saveJson('mp_user', null);
      updateProfileDot();
      closeSheetModal();
      showToast('Signed out of MakanPintar');
    });
  }

  function closeSheetModal() {
    document.getElementById('sheet-modal')?.classList.remove('open');
  }

  function updateProfileDot() {
    document.getElementById('avatar-online-dot')?.classList.toggle('visible', Boolean(state.user));
  }

  // ---- Event Wiring ----
  function bindEvents() {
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

      const swapOfferCard = e.target.closest('[data-open-swap-offer]');
      if (swapOfferCard) {
        const offerId = swapOfferCard.dataset.openSwapOffer;
        const offerMeal = findSwapOfferMeal(offerId) || DATA.meals.find((m) => m.id === offerId);
        if (offerMeal) openMealOrder(offerMeal.id, offerMeal);
        return;
      }

      const swapSortPill = e.target.closest('[data-swap-sort]');
      if (swapSortPill) {
        state.swapSort = swapSortPill.dataset.swapSort;
        document.querySelectorAll('.swap-sort-pill').forEach((p) => {
          p.classList.toggle('active', p.dataset.swapSort === state.swapSort);
        });
        renderSwapMeals();
        return;
      }

      const toggleCollectedBtn = e.target.closest('[data-toggle-collected]');
      if (toggleCollectedBtn) {
        const ord = state.orders.find((o) => o.id === toggleCollectedBtn.dataset.toggleCollected);
        if (ord) {
          ord.status = ord.status === 'collected' ? 'active' : 'collected';
          saveJson('mp_orders', state.orders);
          renderOrdersList();
          renderActivePassUI();
          showToast(ord.status === 'collected' ? `${ord.token} marked collected` : `${ord.token} reopened`);
        }
        return;
      }

      const detailBtn = e.target.closest('[data-order-detail]');
      if (detailBtn) {
        const ord = state.orders.find((o) => o.id === detailBtn.dataset.orderDetail);
        if (ord) {
          state.selectedMealId = ord.mealId;
          state.selectedMealOverride = findSwapOfferMeal(ord.mealId);
          state.editingOrderId = ord.id;
          state.qty = ord.qty || 1;
          state.selectedAddons = new Set(ord.addonIds || []);
          saveOrderDraft();
          navigate('order');
        }
        return;
      }

      const addonBtn = e.target.closest('[data-addon]');
      if (addonBtn) {
        const id = addonBtn.dataset.addon;
        if (state.selectedAddons.has(id)) state.selectedAddons.delete(id);
        else state.selectedAddons.add(id);
        addonBtn.classList.toggle('active');
        saveOrderDraft();
        updateOrderTotals();
        return;
      }

      const locPick = e.target.closest('[data-pick-loc]');
      if (locPick) {
        state.location = locPick.dataset.pickLoc;
        localStorage.setItem('mp_location', state.location);
        const locLabel = document.getElementById('current-location-label');
        if (locLabel) locLabel.textContent = state.location;
        closeSheetModal();
        showToast('Switched to ' + state.location);
        return;
      }

      const eyeBtn = e.target.closest('[data-toggle-pass]');
      if (eyeBtn) {
        const input = document.getElementById(eyeBtn.dataset.togglePass);
        const icon = eyeBtn.querySelector('.material-symbols-outlined');
        if (input && icon) {
          const showing = input.type === 'text';
          input.type = showing ? 'password' : 'text';
          icon.textContent = showing ? 'visibility_off' : 'visibility';
        }
      }
    });

    // Explore controls
    document.getElementById('btn-location-picker')?.addEventListener('click', openLocationSheet);
    document.getElementById('btn-profile')?.addEventListener('click', openProfileSheet);
    document.getElementById('btn-header-search')?.addEventListener('click', () => {
      document.getElementById('explore-search-input')?.focus();
    });

    const searchInput = document.getElementById('explore-search-input');
    const clearBtn = document.getElementById('btn-search-clear');
    searchInput?.addEventListener('input', () => {
      state.searchQuery = searchInput.value;
      clearBtn?.classList.toggle('visible', state.searchQuery.length > 0);
      renderExploreMeals();
    });
    clearBtn?.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      state.searchQuery = '';
      clearBtn.classList.remove('visible');
      renderExploreMeals();
    });

    document.getElementById('btn-filter-cycle')?.addEventListener('click', () => {
      const pills = Array.from(document.querySelectorAll('.budget-pill'));
      if (!pills.length) return;
      const activeIdx = pills.findIndex((p) => p.classList.contains('active'));
      pills[(activeIdx + 1) % pills.length].click();
    });

    document.getElementById('budget-pills')?.addEventListener('click', (e) => {
      const pill = e.target.closest('.budget-pill');
      if (!pill) return;
      document.querySelectorAll('.budget-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      state.maxBudget = Number(pill.dataset.max);
      renderExploreMeals();
    });

    document.getElementById('promo-cta')?.addEventListener('click', () => {
      const p = DATA.promos[state.promoIndex];
      navigate(p.action);
    });

    // Orders list controls
    document.getElementById('btn-clear-collected')?.addEventListener('click', () => {
      const before = state.orders.length;
      state.orders = state.orders.filter((o) => o.status !== 'collected');
      if (state.orders.length === before) {
        showToast('No collected orders to clear');
        return;
      }
      saveJson('mp_orders', state.orders);
      renderOrdersList();
      renderActivePassUI();
      showToast('Cleared collected orders');
    });

    document.getElementById('btn-close-orders-summary')?.addEventListener('click', () => {
      document.getElementById('orders-summary')?.classList.add('hidden');
    });

    // Smart Swap controls
    const swapFoodInput = document.getElementById('swap-food-input');
    const swapBudgetInput = document.getElementById('swap-budget-input');

    swapFoodInput?.addEventListener('input', () => {
      state.swapFoodQuery = swapFoodInput.value;
      renderSwapMeals();
    });

    swapBudgetInput?.addEventListener('input', () => {
      const raw = swapBudgetInput.value.trim();
      state.swapMaxBudget = raw === '' ? null : parseFloat(raw);
      renderSwapMeals();
    });

    document.getElementById('btn-swap-clear')?.addEventListener('click', resetSwapFilters);
    document.getElementById('btn-swap-eco')?.addEventListener('click', () => {
      showToast('Compare prices & walking distance across campus stalls!');
    });

    // Order Card controls
    document.getElementById('btn-order-back')?.addEventListener('click', () => {
      navigate(state.previousView || 'explore');
    });
    document.getElementById('btn-order-eco')?.addEventListener('click', () => {
      showToast('Verified subsidized student price · Updated today');
    });

    document.getElementById('btn-qty-plus')?.addEventListener('click', () => {
      if (state.qty < 10) {
        state.qty += 1;
        saveOrderDraft();
        updateOrderTotals();
      }
    });
    document.getElementById('btn-qty-minus')?.addEventListener('click', () => {
      if (state.qty > 1) {
        state.qty -= 1;
        saveOrderDraft();
        updateOrderTotals();
      }
    });

    const routeToggle = document.getElementById('route-toggle');
    routeToggle?.addEventListener('click', () => {
      const isOpen = routeToggle.classList.toggle('open');
      routeToggle.setAttribute('aria-expanded', String(isOpen));
    });

    let submittingOrder = false;
    document.getElementById('btn-submit-order')?.addEventListener('click', () => {
      const existingOrder = state.editingOrderId
        ? state.orders.find((o) => o.id === state.editingOrderId)
        : null;
      if (existingOrder) {
        existingOrder.qty = state.qty;
        existingOrder.addonIds = Array.from(state.selectedAddons);
        existingOrder.addons = DATA.addons
          .filter((a) => state.selectedAddons.has(a.id))
          .map((a) => a.label);
        existingOrder.totalText = formatRM(calculateTotal());
        saveJson('mp_orders', state.orders);
        saveOrderDraft();
        renderActivePassUI();
        renderOrdersList();
        openOrderModal(existingOrder);
        return;
      }

      if (submittingOrder) return;
      submittingOrder = true;
      const textEl = document.getElementById('btn-order-text');
      const iconEl = document.getElementById('btn-order-icon');
      if (textEl) textEl.textContent = 'Creating pass...';
      if (iconEl) iconEl.innerHTML = '<span class="spinner"></span>';

      setTimeout(() => {
        submittingOrder = false;
        if (iconEl) iconEl.textContent = 'shopping_bag';
        const meal = getMealById(state.selectedMealId);
        const totalText = formatRM(calculateTotal());
        const tokenNum = String(Math.floor(10 + Math.random() * 90));
        const addonLabels = DATA.addons
          .filter((a) => state.selectedAddons.has(a.id))
          .map((a) => a.label);
        const pass = {
          id: 'ord-' + Date.now(),
          token: 'M' + tokenNum,
          mealId: meal.id,
          dish: meal.name,
          stall: meal.stall,
          qty: state.qty,
          addons: addonLabels,
          addonIds: Array.from(state.selectedAddons),
          totalText,
          image: meal.image,
          status: 'active',
          createdAt: Date.now()
        };
        state.orders.unshift(pass);
        state.editingOrderId = pass.id;
        saveJson('mp_orders', state.orders);
        saveOrderDraft();
        updateOrderTotals();
        renderActivePassUI();
        renderOrdersList();
        openOrderModal(pass);
      }, 600);
    });

    // Order Modal buttons
    document.getElementById('btn-modal-keep')?.addEventListener('click', () => {
      closeOrderModal();
      navigate('orders');
    });
    document.getElementById('btn-modal-explore')?.addEventListener('click', () => {
      closeOrderModal();
      navigate('explore');
    });
    document.getElementById('order-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'order-modal') closeOrderModal();
    });

    // Sheet Modal buttons
    document.getElementById('btn-sheet-close')?.addEventListener('click', closeSheetModal);
    document.getElementById('sheet-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'sheet-modal') closeSheetModal();
    });
  }

  // ---- Init ----
  function init() {
    const locLabel = document.getElementById('current-location-label');
    if (locLabel) locLabel.textContent = state.location;

    renderPromo();
    renderExploreMeals();
    renderSwapMeals();
    renderOrderCard();
    renderOrdersList();
    renderActivePassUI();
    updateProfileDot();
    bindEvents();

    if (document.getElementById('promo-card')) {
      setInterval(() => {
        state.promoIndex = (state.promoIndex + 1) % DATA.promos.length;
        renderPromo();
      }, 6000);
    }
  }

  init();
})();
