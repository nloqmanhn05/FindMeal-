/* ==========================================================================
   MakanPintar — Order Card Detail Module (order.html)
   Includes Material 3 Expressive Contained Morphing Loader
   ========================================================================== */

(function () {
  'use strict';

  const App = window.MakanApp;
  if (!App || !document.getElementById('view-order')) return;

  const {
    DATA,
    state,
    saveJson,
    saveOrderDraft,
    formatRM,
    escapeHtml,
    getMealById,
    showToast,
    refreshView,
    navigate,
    renderActivePassUI,
    openOrderModal
  } = App;

  function calculateTotal() {
    const meal = getMealById(state.selectedMealId);
    let addonsPerUnit = 0;
    DATA.addons.forEach((a) => {
      if (state.selectedAddons.has(a.id)) addonsPerUnit += a.price;
    });
    return (meal.price + addonsPerUnit) * state.qty;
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

  function startM3ExpressiveLoader(container) {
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

  document.addEventListener('click', (e) => {
    const addonBtn = e.target.closest('[data-addon]');
    if (addonBtn) {
      const id = addonBtn.dataset.addon;
      if (state.selectedAddons.has(id)) state.selectedAddons.delete(id);
      else state.selectedAddons.add(id);
      addonBtn.classList.toggle('active');
      saveOrderDraft();
      updateOrderTotals();
    }
  });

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
  const submitOrderBtn = document.getElementById('btn-submit-order');
  submitOrderBtn?.addEventListener('click', () => {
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
      refreshView('orders');
      openOrderModal(existingOrder);
      return;
    }

    if (submittingOrder) return;
    submittingOrder = true;
    const iconEl = document.getElementById('btn-order-icon');
    submitOrderBtn.classList.add('is-loading');
    submitOrderBtn.setAttribute('aria-label', 'Creating order pass');
    const stopLoader = iconEl ? startM3ExpressiveLoader(iconEl) : () => {};

    setTimeout(() => {
      stopLoader();
      submittingOrder = false;
      submitOrderBtn.classList.remove('is-loading');
      submitOrderBtn.removeAttribute('aria-label');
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
      refreshView('orders');
      openOrderModal(pass);
    }, 1150);
  });

  renderOrderCard();
  App.register('order', renderOrderCard);
})();
