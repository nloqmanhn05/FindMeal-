/* ==========================================================================
   MakanPintar — Smart Swap Price & Distance Comparator Module (swap.html)
   ========================================================================== */

(function () {
  'use strict';

  const App = window.MakanApp;
  if (!App || !document.getElementById('view-swap')) return;

  const { DATA, state, saveSession, formatRM, escapeHtml, findSwapOfferMeal, showToast, openMealOrder } = App;

  function syncSwapToolbarUI() {
    const labels = {
      best: 'Filter: Best Value',
      price: 'Filter: Cheapest',
      distance: 'Filter: Nearest'
    };
    const labelEl = document.getElementById('swap-filter-label');
    if (labelEl) labelEl.textContent = labels[state.swapSort] || labels.best;

    document.querySelectorAll('.swap-drawer-pill').forEach((p) => {
      p.classList.toggle('active', p.dataset.swapSort === state.swapSort);
    });
    document.querySelectorAll('[data-swap-layout]').forEach((b) => {
      b.classList.toggle('active', b.dataset.swapLayout === state.swapLayout);
    });
    document.getElementById('swap-shop-list')?.classList.toggle('is-grid', state.swapLayout === 'grid');
  }

  function renderSwapMeals() {
    const listEl = document.getElementById('swap-shop-list');
    if (!listEl) return;

    listEl.classList.toggle('is-grid', state.swapLayout === 'grid');

    const statusEl = document.getElementById('swap-filter-status');
    const clearBtn = document.getElementById('btn-swap-clear');
    const savingsBanner = document.getElementById('swap-savings-banner');

    const q = state.swapFoodQuery.trim().toLowerCase();
    const hasBudget = state.swapMaxBudget !== null && !Number.isNaN(state.swapMaxBudget) && state.swapMaxBudget >= 0;
    const hasSearch = Boolean(q) || hasBudget;
    if (clearBtn) clearBtn.classList.toggle('visible', hasSearch);

    if (!hasSearch) {
      if (savingsBanner) savingsBanner.classList.add('hidden');
      if (statusEl) statusEl.textContent = 'Type food name, budget, or both to compare shops';
      listEl.innerHTML = `
        <div class="empty-state">
          <span class="material-symbols-outlined">search</span>
          <div style="font-weight:700;color:var(--text);">Search a food or budget</div>
          <div style="font-size:12px;margin-top:4px;">Enter an item like Ice, Roti, or a max RM budget above to compare shop prices and distance.</div>
        </div>
      `;
      return;
    }

    let matchedGroups = [];
    if (q) {
      matchedGroups = DATA.swapCatalog.filter(
        (g) =>
          g.itemName.toLowerCase().includes(q) ||
          g.label.toLowerCase().includes(q) ||
          g.keywords.some((kw) => kw.includes(q) || q.includes(kw))
      );
    } else {
      matchedGroups = DATA.swapCatalog;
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

    const maxDist = Math.max(1, ...allOffers.map((o) => o.distanceM));
    const maxP = Math.max(0.01, ...allOffers.map((o) => o.price));
    allOffers.sort((a, b) => {
      if (state.swapSort === 'distance') {
        return a.distanceM !== b.distanceM ? a.distanceM - b.distanceM : a.price - b.price;
      }
      if (state.swapSort === 'price') {
        return a.price !== b.price ? a.price - b.price : a.distanceM - b.distanceM;
      }
      const scoreA = (a.price / maxP) * 0.7 + (a.distanceM / maxDist) * 0.3;
      const scoreB = (b.price / maxP) * 0.7 + (b.distanceM / maxDist) * 0.3;
      return scoreA !== scoreB ? scoreA - scoreB : a.price - b.price;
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

    const itemLabel = q ? `"${state.swapFoodQuery.trim()}"` : `items <= ${formatRM(state.swapMaxBudget)}`;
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

  document.addEventListener('click', (e) => {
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
      saveSession('mp_swap_sort', state.swapSort);
      syncSwapToolbarUI();
      const drawer = document.getElementById('swap-filter-drawer');
      const filterBtn = document.getElementById('btn-swap-filter');
      if (drawer) drawer.hidden = true;
      if (filterBtn) filterBtn.setAttribute('aria-expanded', 'false');
      renderSwapMeals();
    }
  });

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

  document.getElementById('btn-swap-filter')?.addEventListener('click', () => {
    const drawer = document.getElementById('swap-filter-drawer');
    const filterBtn = document.getElementById('btn-swap-filter');
    if (!drawer || !filterBtn) return;
    const opening = drawer.hidden;
    drawer.hidden = !opening;
    filterBtn.setAttribute('aria-expanded', String(opening));
  });

  document.querySelectorAll('[data-swap-layout]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.swapLayout = btn.dataset.swapLayout;
      saveSession('mp_swap_layout', state.swapLayout);
      syncSwapToolbarUI();
    });
  });

  syncSwapToolbarUI();
  renderSwapMeals();
  App.register('swap', () => {
    syncSwapToolbarUI();
    renderSwapMeals();
  });
})();
