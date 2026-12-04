/* ==========================================================================
   MakanPintar — Shared App Core (Multi-Page + Single-Page Safe)
   Provides window.MakanApp for explore.js, swap.js, order.js, and orders.js
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.MAKAN_DATA;

  const PAGE_MAP = {
    explore: 'index.html',
    swap: 'index.html#swap',
    order: 'index.html#order',
    orders: 'index.html#orders',
    profile: 'index.html#profile',
    signin: 'index.html#signin',
    signup: 'index.html#signup',
    'reset-password': 'index.html#reset-password'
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

  function detectCurrentView() {
    if (document.getElementById('view-explore')) return 'explore';
    if (document.getElementById('view-swap')) return 'swap';
    if (document.getElementById('view-order')) return 'order';
    if (document.getElementById('view-orders')) return 'orders';
    if (document.getElementById('view-profile')) return 'profile';
    return 'explore';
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
    swapSort: loadSession('mp_swap_sort', 'best'),
    swapLayout: loadSession('mp_swap_layout', 'list'),
    selectedMealId: orderDraft.selectedMealId || 'rice-egg-greens',
    selectedMealOverride: orderDraft.selectedMealOverride || null,
    editingOrderId: orderDraft.editingOrderId || null,
    qty: orderDraft.qty || 1,
    selectedAddons: new Set(orderDraft.addonIds || []),
    orders: loadInitialOrders(),
    user: loadJson('mp_user', null)
  };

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

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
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

  let toastTimer = null;
  function showToast(message) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  const viewHooks = {};
  function register(name, onRender) {
    viewHooks[name] = onRender;
  }

  function refreshView(name) {
    if (typeof viewHooks[name] === 'function') viewHooks[name]();
  }

  function navigate(viewName) {
    if (['explore', 'swap', 'orders', 'profile'].includes(state.view) && viewName !== state.view) {
      saveSession('mp_prev_view', state.view);
      state.previousView = state.view;
    }

    const targetEl = document.getElementById('view-' + viewName);
    if (targetEl) {
      const isAuthView = ['signin', 'signup', 'reset-password'].includes(viewName);
      document.getElementById('app-shell')?.classList.toggle('auth-mode', isAuthView);
      state.view = viewName;
      document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
      targetEl.classList.add('active');
      const activeNavKey = viewName === 'order' ? 'orders' : viewName;
      document.querySelectorAll('.nav-tab').forEach((tab) => {
        tab.classList.toggle('active', !isAuthView && tab.dataset.nav === activeNavKey);
      });
      refreshView(viewName);
      const mainEl = targetEl.querySelector('.view-main');
      if (mainEl) mainEl.scrollTop = 0;
      return;
    }

    const page = PAGE_MAP[viewName];
    if (page) window.location.href = page;
  }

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

  function closeSheetModal() {
    document.getElementById('sheet-modal')?.classList.remove('open');
  }

  // Shared global navigation & modal events
  document.addEventListener('click', (e) => {
    const navBtn = e.target.closest('[data-nav]');
    if (navBtn) {
      e.preventDefault();
      navigate(navBtn.dataset.nav);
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

  document.getElementById('btn-sheet-close')?.addEventListener('click', closeSheetModal);
  document.getElementById('sheet-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'sheet-modal') closeSheetModal();
  });

  renderActivePassUI();

  function applyHashView() {
    const hashView = window.location.hash.replace('#', '').trim();
    if (hashView && document.getElementById('view-' + hashView)) {
      navigate(hashView);
    }
  }

  window.addEventListener('hashchange', applyHashView);
  setTimeout(applyHashView, 0);

  function startExpressiveLoader(container) {
    if (!container) return () => {};
    const SAMPLES = 48;
    const CX = 12;
    const CY = 12;
    const R = 9.5; // ~0.79 active shape ratio inside 24px viewBox

    function sampleShape(radiusFn) {
      const pts = [];
      for (let i = 0; i < SAMPLES; i++) {
        const theta = (i / SAMPLES) * Math.PI * 2;
        const r = radiusFn(theta);
        pts.push([CX + r * Math.cos(theta), CY + r * Math.sin(theta)]);
      }
      return pts;
    }

    const shapes = [
      sampleShape(() => R),
      sampleShape((t) => 8.2 + 1.7 * Math.cos(4 * t)),
      sampleShape((t) => {
        const c = Math.abs(Math.cos(t));
        const s = Math.abs(Math.sin(t));
        return 8.8 / Math.pow(Math.pow(c, 1.35) + Math.pow(s, 1.35), 1 / 1.35);
      }),
      sampleShape((t) => 8.1 + 1.8 * Math.cos(7 * t)),
      sampleShape((t) => 8.6 + 1.1 * Math.cos(5 * t)),
      sampleShape((t) => 8.2 + 1.6 * Math.cos(6 * t)),
      sampleShape((t) => (10.2 * 6.8) / Math.hypot(6.8 * Math.cos(t), 10.2 * Math.sin(t)))
    ];

    function toPath(pts) {
      return pts
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`)
        .join(' ') + ' Z';
    }

    function springEase(t) {
      return 1 - Math.exp(-6.5 * t) * Math.cos(7.5 * t);
    }

    container.innerHTML = `<span class="m3-expressive-loader" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="currentColor" d="${toPath(shapes[0])}"></path></svg></span>`;
    const pathEl = container.querySelector('path');

    let fromIdx = 0;
    let toIdx = 1;
    let start = performance.now();
    const MORPH_MS = 380;
    let rafId = 0;
    let stopped = false;

    function tick(now) {
      if (stopped || !pathEl) return;
      const elapsed = now - start;
      const t = Math.min(1, elapsed / MORPH_MS);
      const k = springEase(t);

      const a = shapes[fromIdx];
      const b = shapes[toIdx];
      const blended = a.map((pt, i) => [
        pt[0] + (b[i][0] - pt[0]) * k,
        pt[1] + (b[i][1] - pt[1]) * k
      ]);
      pathEl.setAttribute('d', toPath(blended));

      if (t >= 1) {
        fromIdx = toIdx;
        toIdx = (toIdx + 1) % shapes.length;
        start = now;
      }
      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
    return function stop() {
      stopped = true;
      cancelAnimationFrame(rafId);
    };
  }

  window.MakanApp = {
    DATA,
    state,
    loadJson,
    saveJson,
    loadSession,
    saveSession,
    saveOrderDraft,
    formatRM,
    escapeHtml,
    findSwapOfferMeal,
    getMealById,
    showToast,
    register,
    refreshView,
    navigate,
    openMealOrder,
    renderActivePassUI,
    openOrderModal,
    closeOrderModal,
    closeSheetModal,
    startExpressiveLoader
  };
})();
