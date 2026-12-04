/* ==========================================================================
   MakanPintar — My Orders List Module (orders.html)
   ========================================================================== */

(function () {
  'use strict';

  const App = window.MakanApp;
  if (!App || !document.getElementById('view-orders')) return;

  const {
    state,
    saveJson,
    saveOrderDraft,
    escapeHtml,
    findSwapOfferMeal,
    showToast,
    navigate,
    renderActivePassUI
  } = App;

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

  document.addEventListener('click', (e) => {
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
    }
  });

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

  function showOrdersWithSkeleton() {
    window.MakanSkeleton?.show('view-orders');
    renderOrdersList();
    window.MakanSkeleton?.reveal(
      'view-orders',
      document.querySelector('#orders-list .order-list-thumb'),
      240
    );
  }

  showOrdersWithSkeleton();
  App.register('orders', showOrdersWithSkeleton);
})();
