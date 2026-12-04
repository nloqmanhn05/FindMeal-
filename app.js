/* ==========================================================================
   MakanPintar — Shared App Core (Multi-Page + Single-Page Safe)
   Provides window.MakanApp for explore.js, swap.js, order.js, and orders.js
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

  function detectCurrentView() {
    if (document.getElementById('view-explore')) return 'explore';
    if (document.getElementById('view-swap')) return 'swap';
    if (document.getElementById('view-order')) return 'order';
    if (document.getElementById('view-orders')) return 'orders';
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
    if (['explore', 'swap', 'orders'].includes(state.view) && viewName !== state.view) {
      saveSession('mp_prev_view', state.view);
      state.previousView = state.view;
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
    closeSheetModal
  };
})();
