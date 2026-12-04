/* ==========================================================================
   MakanPintar — Explore Page Module (index.html)
   ========================================================================== */

(function () {
  'use strict';

  const App = window.MakanApp;
  if (!App || !document.getElementById('view-explore')) return;

  const { DATA, state, saveJson, formatRM, escapeHtml, showToast, navigate, openMealOrder, closeSheetModal } = App;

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

  function updateProfileDot() {
    document.getElementById('avatar-online-dot')?.classList.toggle('visible', Boolean(state.user));
  }

  function openProfileSheet() {
    if (!state.user) {
      navigate('signin');
      return;
    }
    const modal = document.getElementById('sheet-modal');
    if (!modal) return;
    document.getElementById('sheet-title').textContent = state.user.name;
    document.getElementById('sheet-subtitle').textContent = state.user.role + ' · ' + state.user.email;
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

  document.addEventListener('click', (e) => {
    const openMealBtn = e.target.closest('[data-open-meal]');
    if (openMealBtn) {
      openMealOrder(openMealBtn.dataset.openMeal);
      return;
    }

    const locPick = e.target.closest('[data-pick-loc]');
    if (locPick) {
      state.location = locPick.dataset.pickLoc;
      localStorage.setItem('mp_location', state.location);
      const locLabel = document.getElementById('current-location-label');
      if (locLabel) locLabel.textContent = state.location;
      App.refreshView('profile');
      closeSheetModal();
      showToast('Switched to ' + state.location);
    }
  });

  document.getElementById('btn-location-picker')?.addEventListener('click', openLocationSheet);
  document.getElementById('btn-profile')?.addEventListener('click', () => {
    navigate('profile');
  });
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

  const locLabel = document.getElementById('current-location-label');
  if (locLabel) locLabel.textContent = state.location;

  updateProfileDot();
  renderPromo();
  renderExploreMeals();
  window.MakanSkeleton?.reveal(
    'view-explore',
    document.querySelector('#explore-meal-grid img'),
    240
  );
  App.register('explore', () => {
    updateProfileDot();
    renderPromo();
    renderExploreMeals();
  });

  if (document.getElementById('promo-card')) {
    setInterval(() => {
      if (state.view === 'explore') {
        state.promoIndex = (state.promoIndex + 1) % DATA.promos.length;
        renderPromo();
      }
    }, 6000);
  }
})();
