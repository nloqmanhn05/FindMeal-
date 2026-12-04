/* ==========================================================================
   MakanPintar — Shared Auth Shell & Form Controller (signin.html & signup.html)
   Pure Vanilla JS
   ========================================================================== */

(function () {
  'use strict';

  const App = window.MakanApp || null;
  const STORAGE_USERS = 'mp_users';
  const STORAGE_SESSION = 'mp_user';

  let toastTimer = null;

  function showToast(message) {
    if (App && typeof App.showToast === 'function') {
      App.showToast(message);
      return;
    }
    const toastEl = document.getElementById('toast');
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  }

  function loadUsers() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_USERS) || '[]');
    } catch {
      return [];
    }
  }

  function saveUsers(users) {
    try {
      localStorage.setItem(STORAGE_USERS, JSON.stringify(users));
    } catch {
      // Ignore storage quota errors
    }
  }

  function saveSession(user) {
    try {
      localStorage.setItem(STORAGE_SESSION, JSON.stringify(user));
    } catch {
      // Ignore storage quota errors
    }
  }

  function bindPasswordToggles() {
    document.querySelectorAll('[data-toggle-pass]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = document.getElementById(btn.dataset.togglePass);
        const icon = btn.querySelector('.material-symbols-outlined');
        if (!input || !icon) return;
        const showing = input.type === 'text';
        input.type = showing ? 'password' : 'text';
        icon.textContent = showing ? 'visibility_off' : 'visibility';
      });
    });
  }

  function showError(errBox, message, field) {
    errBox.textContent = message;
    errBox.classList.add('visible');
    if (field) {
      field.setAttribute('aria-invalid', 'true');
      field.focus();
    }
  }

  function clearErrors(errBox, fields) {
    errBox.classList.remove('visible');
    fields.forEach((f) => f && f.removeAttribute('aria-invalid'));
  }

  function initSignIn() {
    const form = document.getElementById('signin-form');
    if (!form) return;

    const emailInput = document.getElementById('signin-email');
    const passInput = document.getElementById('signin-password');
    const roleSelect = document.getElementById('signin-role');
    const errBox = document.getElementById('signin-error');
    const submitBtn = document.getElementById('btn-signin-submit');
    const btnText = document.getElementById('signin-btn-text');
    const btnIcon = submitBtn.querySelector('.material-symbols-outlined');

    [emailInput, passInput].forEach((el) => {
      el.addEventListener('input', () => clearErrors(errBox, [emailInput, passInput]));
    });

    document.getElementById('btn-campus-id').addEventListener('click', () => {
      clearErrors(errBox, [emailInput, passInput]);
      emailInput.value = 'amir.hakim@student.upnm.edu.my';
      passInput.value = 'campus123';
      roleSelect.value = 'Student';
      showToast('Campus ID filled — tap Sign In to continue');
      emailInput.focus();
    });

    document.getElementById('btn-signin-back')?.addEventListener('click', () => {
      if (App) {
        App.navigate(App.state.previousView || 'explore');
      } else {
        window.location.href = 'index.html';
      }
    });

    document.getElementById('btn-forgot-password')?.addEventListener('click', (e) => {
      if (App) {
        e.preventDefault();
        App.navigate('reset-password');
      } else if (e.currentTarget.tagName === 'BUTTON') {
        window.location.href = 'reset-password.html';
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors(errBox, [emailInput, passInput]);

      const email = emailInput.value.trim().toLowerCase();
      const password = passInput.value;
      const role = roleSelect.value;

      const users = loadUsers();
      const existing = users.find((u) => u.email === email);

      if (existing && existing.password !== password) {
        showError(errBox, 'Incorrect password for ' + email + '.', passInput);
        return;
      }

      submitBtn.disabled = true;
      btnText.textContent = 'Signing in...';
      if (btnIcon) btnIcon.textContent = 'hourglass_top';

      setTimeout(() => {
        const fallbackName = email
          .split('@')[0]
          .replace(/[._]/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());

        const sessionUser = existing
          ? { name: existing.name, email: existing.email, role: existing.role }
          : { name: fallbackName || 'Student', email, role };

        saveSession(sessionUser);
        if (App) App.state.user = sessionUser;
        btnText.textContent = 'Welcome back!';
        if (btnIcon) btnIcon.textContent = 'check_circle';

        setTimeout(() => {
          if (App) {
            form.reset();
            submitBtn.disabled = false;
            btnText.textContent = 'Sign In';
            if (btnIcon) btnIcon.textContent = 'arrow_forward';
            App.refreshView('explore');
            App.refreshView('profile');
            App.navigate(App.state.previousView || 'explore');
          } else {
            window.location.href = 'index.html';
          }
        }, 350);
      }, 500);
    });
  }

  function initSignUp() {
    const form = document.getElementById('signup-form');
    if (!form) return;

    const nameInput = document.getElementById('signup-name');
    const emailInput = document.getElementById('signup-email');
    const roleSelect = document.getElementById('signup-role');
    const passInput = document.getElementById('signup-password');
    const confirmInput = document.getElementById('signup-confirm');
    const errBox = document.getElementById('signup-error');
    const submitBtn = document.getElementById('btn-signup-submit');
    const btnText = document.getElementById('signup-btn-text');

    [nameInput, emailInput, passInput, confirmInput].forEach((el) => {
      el.addEventListener('input', () =>
        clearErrors(errBox, [nameInput, emailInput, passInput, confirmInput])
      );
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors(errBox, [nameInput, emailInput, passInput, confirmInput]);

      const name = nameInput.value.trim();
      const email = emailInput.value.trim().toLowerCase();
      const role = roleSelect.value;
      const password = passInput.value;

      if (!name || !email) {
        showError(errBox, 'Please fill in your full name and university email.', nameInput);
        return;
      }

      if (password !== confirmInput.value) {
        showError(errBox, 'Passwords do not match. Please try again.', confirmInput);
        return;
      }

      const users = loadUsers();
      if (users.some((u) => u.email === email)) {
        showError(
          errBox,
          'An account with this university email already exists. Please sign in.',
          emailInput
        );
        return;
      }

      submitBtn.disabled = true;
      btnText.textContent = 'Creating account...';

      users.push({ name, email, role, password });

      setTimeout(() => {
        saveUsers(users);
        const sessionUser = { name, email, role };
        saveSession(sessionUser);
        if (App) App.state.user = sessionUser;
        btnText.textContent = 'Welcome to MakanPintar!';

        setTimeout(() => {
          if (App) {
            form.reset();
            submitBtn.disabled = false;
            btnText.textContent = 'Create Account';
            App.refreshView('explore');
            App.refreshView('profile');
            App.navigate('explore');
          } else {
            window.location.href = 'index.html';
          }
        }, 400);
      }, 500);
    });
  }

  function initResetPassword() {
    const form = document.getElementById('reset-form');
    if (!form) return;

    const currentInput = document.getElementById('reset-current');
    const newInput = document.getElementById('reset-new');
    const confirmInput = document.getElementById('reset-confirm');
    const errBox = document.getElementById('reset-error');
    const submitBtn = document.getElementById('btn-reset-submit');
    const btnText = document.getElementById('reset-btn-text');
    const btnIcon = submitBtn.querySelector('.material-symbols-outlined');

    [currentInput, newInput, confirmInput].forEach((el) => {
      el.addEventListener('input', () =>
        clearErrors(errBox, [currentInput, newInput, confirmInput])
      );
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors(errBox, [currentInput, newInput, confirmInput]);

      const currentPass = currentInput.value;
      const newPass = newInput.value;
      const confirmPass = confirmInput.value;

      if (!currentPass) {
        showError(errBox, 'Please enter your current password.', currentInput);
        return;
      }

      if (newPass.length < 8) {
        showError(errBox, 'Password must be at least 8 characters.', newInput);
        return;
      }

      if (newPass !== confirmPass) {
        showError(errBox, 'Passwords do not match. Please try again.', confirmInput);
        return;
      }

      let sessionUser = null;
      try {
        sessionUser = JSON.parse(localStorage.getItem(STORAGE_SESSION) || 'null');
      } catch {}

      const users = loadUsers();
      if (sessionUser && sessionUser.email) {
        const idx = users.findIndex((u) => u.email === sessionUser.email.toLowerCase());
        if (idx !== -1) {
          if (users[idx].password && users[idx].password !== currentPass) {
            showError(errBox, 'Current password is incorrect.', currentInput);
            return;
          }
          users[idx].password = newPass;
          saveUsers(users);
        }
      }

      submitBtn.disabled = true;
      btnText.textContent = 'Updating...';
      if (btnIcon) btnIcon.textContent = 'hourglass_top';

      setTimeout(() => {
        btnText.textContent = 'Password updated!';
        if (btnIcon) btnIcon.textContent = 'check_circle';
        showToast('Password updated! Please sign in.');
        setTimeout(() => {
          if (App) {
            form.reset();
            submitBtn.disabled = false;
            btnText.textContent = 'Reset Password';
            if (btnIcon) btnIcon.textContent = 'arrow_forward';
            App.navigate('signin');
          } else {
            window.location.href = 'signin.html';
          }
        }, 650);
      }, 450);
    });
  }

  if (!App) bindPasswordToggles();
  initSignIn();
  initSignUp();
  initResetPassword();
})();
