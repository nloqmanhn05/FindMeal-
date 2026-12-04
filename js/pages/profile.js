/* ==========================================================================
   MakanPintar — My Profile Module (profile.html)
   ========================================================================== */

(function () {
  'use strict';

  const App = window.MakanApp;
  if (!App || !document.getElementById('view-profile')) return;

  const { DATA, state, saveJson, escapeHtml, showToast, navigate, closeSheetModal } = App;

  const DIETARY_OPTIONS = ['Halal', 'Balanced', 'Vegetarian', 'High Protein', 'No Restrictions'];

  function getInitials(name) {
    const parts = String(name || 'AH').trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return String(name || 'AH').slice(0, 2).toUpperCase();
  }

  function renderProfile() {
    const initialsEl = document.getElementById('profile-initials');
    const nameEl = document.getElementById('profile-name');
    const emailEl = document.getElementById('profile-email');
    const roleEl = document.getElementById('profile-role');
    const locEl = document.getElementById('profile-location-val');
    const dietEl = document.getElementById('profile-diet-val');
    const logoutLabelEl = document.getElementById('profile-logout-label');
    const notifBtn = document.getElementById('notif-toggle');

    const user = state.user || {
      name: 'Aiman Hakim',
      email: 'aiman.hakim@student.edu.my',
      role: 'Student'
    };

    if (initialsEl) initialsEl.textContent = getInitials(user.name);
    if (nameEl) nameEl.textContent = user.name;
    if (emailEl) emailEl.textContent = user.email;
    if (roleEl) roleEl.textContent = user.role || 'Student';
    if (locEl) locEl.textContent = state.location;

    const diet = localStorage.getItem('mp_diet') || 'Halal';
    if (dietEl) dietEl.textContent = diet;

    if (logoutLabelEl) {
      logoutLabelEl.textContent = state.user ? 'Log Out' : 'Sign In';
    }

    if (notifBtn) {
      const enabled = localStorage.getItem('mp_notif') !== 'false';
      notifBtn.setAttribute('aria-checked', String(enabled));
    }
  }

  function openDietSheet() {
    const modal = document.getElementById('sheet-modal');
    if (!modal) return;
    const current = localStorage.getItem('mp_diet') || 'Halal';
    document.getElementById('sheet-title').textContent = 'Dietary Preferences';
    document.getElementById('sheet-subtitle').textContent = 'Used to highlight suitable campus meals';
    const list = document.getElementById('sheet-list');
    list.innerHTML = DIETARY_OPTIONS
      .map((opt) => {
        const sel = opt === current;
        return `
          <button type="button" class="sheet-option${sel ? ' selected' : ''}" data-pick-diet="${escapeHtml(opt)}">
            <span>${escapeHtml(opt)}</span>
            <span class="material-symbols-outlined" style="font-size:18px;color:var(--brand);">${sel ? 'check_circle' : 'restaurant_menu'}</span>
          </button>`;
      })
      .join('');
    modal.classList.add('open');
  }

  function openProfileLocationSheet() {
    const modal = document.getElementById('sheet-modal');
    if (!modal) return;
    document.getElementById('sheet-title').textContent = 'Campus Location';
    document.getElementById('sheet-subtitle').textContent = 'Choose your default campus cafeteria';
    const list = document.getElementById('sheet-list');
    list.innerHTML = DATA.locations
      .map((loc) => {
        const sel = loc === state.location;
        return `
          <button type="button" class="sheet-option${sel ? ' selected' : ''}" data-pick-profile-loc="${escapeHtml(loc)}">
            <span>${escapeHtml(loc)}</span>
            <span class="material-symbols-outlined" style="font-size:18px;color:var(--brand);">${sel ? 'check_circle' : 'location_on'}</span>
          </button>`;
      })
      .join('');
    modal.classList.add('open');
  }

  document.addEventListener('click', (e) => {
    const dietOpt = e.target.closest('[data-pick-diet]');
    if (dietOpt) {
      localStorage.setItem('mp_diet', dietOpt.dataset.pickDiet);
      closeSheetModal();
      renderProfile();
      showToast('Dietary preference: ' + dietOpt.dataset.pickDiet);
      return;
    }

    const locOpt = e.target.closest('[data-pick-profile-loc]');
    if (locOpt) {
      state.location = locOpt.dataset.pickProfileLoc;
      localStorage.setItem('mp_location', state.location);
      const locLabel = document.getElementById('current-location-label');
      if (locLabel) locLabel.textContent = state.location;
      closeSheetModal();
      renderProfile();
      showToast('Campus location: ' + state.location);
    }
  });

  document.getElementById('btn-profile-diet')?.addEventListener('click', openDietSheet);
  document.getElementById('btn-profile-saved')?.addEventListener('click', () => {
    navigate('orders');
  });
  document.getElementById('btn-profile-location')?.addEventListener('click', openProfileLocationSheet);

  const notifToggle = document.getElementById('notif-toggle');
  notifToggle?.addEventListener('click', () => {
    const isChecked = notifToggle.getAttribute('aria-checked') === 'true';
    const next = !isChecked;
    notifToggle.setAttribute('aria-checked', String(next));
    localStorage.setItem('mp_notif', String(next));
    showToast(next ? 'Notifications enabled' : 'Notifications muted');
  });

  document.getElementById('btn-profile-help')?.addEventListener('click', () => {
    showToast('Need help? Visit Student Affairs or email support@makanpintar.edu.my');
  });

  document.getElementById('btn-profile-logout')?.addEventListener('click', () => {
    if (state.user) {
      state.user = null;
      saveJson('mp_user', null);
      showToast('Logged out');
      setTimeout(() => {
        window.location.href = 'signin.html';
      }, 350);
    } else {
      window.location.href = 'signin.html';
    }
  });

  renderProfile();
  App.register('profile', renderProfile);
})();
