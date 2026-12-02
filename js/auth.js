/*
 * MyMeal auth (front-end prototype).
 * Accounts live in localStorage so the flow can be tried without a server.
 * Replace the "store" functions with real API calls before production:
 * passwords must be hashed server-side and sessions must be server-issued.
 */
(function () {
  const USERS_KEY = 'mymeal.users';
  const SESSION_KEY = 'mymeal.session';

  const ROLES = {
    student: {
      label: 'Student', icon: 'school', home: 'explore.html', canSignUp: true,
      blurb: 'Browse verified meal prices and Smart picks.',
      signinHint: 'Sign in to see meals within your budget.',
      signupHint: 'Free account. Start browsing straight away.'
    },
    vendor: {
      label: 'Vendor', icon: 'storefront', home: 'vendor.html', canSignUp: true,
      blurb: 'Manage your stall, menu and prices.',
      signinHint: 'Sign in to manage your stall and menu.',
      signupHint: 'An administrator approves new stalls before you can sign in.'
    },
    admin: {
      label: 'Administrator', icon: 'admin_panel_settings', home: 'admin.html', canSignUp: false,
      blurb: 'Verify prices and manage stalls.',
      signinHint: 'Administrator accounts are created by an existing administrator.',
      signupHint: ''
    }
  };

  // ---------- store ----------
  const load = () => JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  const save = (u) => localStorage.setItem(USERS_KEY, JSON.stringify(u));
  const getSession = () => JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');

  async function hash(email, password) {
    const data = new TextEncoder().encode(email + ':' + password);
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  async function seed() {
    if (load().length) return;
    const demo = [
      ['student', 'Aina Student', 'student@um.edu.my', 'approved', {}],
      ['vendor', 'Kak Som', 'vendor@um.edu.my', 'approved', { stall: 'Kak Som', location: 'UM Central Cafeteria' }],
      ['admin', 'Campus Admin', 'admin@um.edu.my', 'approved', {}]
    ];
    const users = [];
    for (const [role, name, email, status, extra] of demo) {
      users.push({ id: crypto.randomUUID(), role, name, email, status, hash: await hash(email, 'demo1234'), ...extra });
    }
    save(users);
  }

  // ---------- actions ----------
  const STATUS_MESSAGES = {
    pending: 'Your stall is waiting for administrator approval.',
    rejected: 'Your stall request was not approved. Contact the administrator.',
    deactivated: 'This account has been deactivated. Contact the administrator.'
  };

  async function signIn(role, email, password) {
    await seed();
    email = email.trim().toLowerCase();
    const user = load().find(u => u.email === email && u.role === role);
    // Same message for unknown email and wrong password, so accounts cannot be probed.
    if (!user || user.hash !== await hash(email, password)) {
      throw new Error('Incorrect email or password for a ' + ROLES[role].label + ' account.');
    }
    if (user.status !== 'approved') throw new Error(STATUS_MESSAGES[user.status] || 'Account unavailable.');
    startSession(user);
    return user;
  }

  async function signUp(role, f) {
    await seed();
    if (!ROLES[role] || !ROLES[role].canSignUp) throw new Error('This account type cannot be created here.');
    const email = f.email.trim().toLowerCase();
    if (!f.name.trim()) throw new Error('Enter your full name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid email address.');
    if (role === 'vendor' && (!f.stall.trim() || !f.location.trim())) throw new Error('Enter your stall name and location.');
    if (f.password.length < 8) throw new Error('Password must be at least 8 characters.');
    const users = load();
    if (users.some(u => u.email === email)) throw new Error('An account with this email already exists.');
    const user = {
      id: crypto.randomUUID(), role, name: f.name.trim(), email,
      status: role === 'vendor' ? 'pending' : 'approved',
      hash: await hash(email, f.password)
    };
    if (role === 'vendor') { user.stall = f.stall.trim(); user.location = f.location.trim(); }
    users.push(user);
    save(users);
    if (user.status === 'approved') startSession(user);
    return user;
  }

  function startSession(u) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ id: u.id, name: u.name, email: u.email, role: u.role, stall: u.stall || null }));
  }

  function signOut() {
    localStorage.removeItem(SESSION_KEY);
    location.href = 'index.html';
  }

  function requireRole(role) {
    const s = getSession();
    if (!s) { location.replace('index.html'); return null; }
    if (s.role !== role) { location.replace(ROLES[s.role].home); return null; }
    return s;
  }

  // ---------- UI helpers ----------
  const $ = (id) => document.getElementById(id);
  const queryRole = (allowed) => {
    const r = new URLSearchParams(location.search).get('role');
    return allowed.includes(r) ? r : allowed[0];
  };

  function showError(msg) {
    $('error-text').textContent = msg;
    $('error').hidden = false;
  }
  const clearError = () => { $('error').hidden = true; };

  function renderTabs(allowed, active, onPick) {
    const wrap = $('role-tabs');
    wrap.innerHTML = '';
    allowed.forEach(r => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', r === active);
      b.className = 'flex-1 h-10 rounded-full text-[12px] font-bold inline-flex items-center justify-center gap-1 active:scale-95 transition-transform ' +
        (r === active ? 'bg-[#00B14F] text-white shadow-sm' : 'bg-surface-container text-on-surface');
      b.innerHTML = '<span class="material-symbols-outlined text-[16px]">' + ROLES[r].icon + '</span>' + ROLES[r].label;
      b.addEventListener('click', () => onPick(r));
      wrap.appendChild(b);
    });
  }

  function bindPasswordToggle() {
    const t = $('toggle-pw');
    if (!t) return;
    t.addEventListener('click', () => {
      const p = $('password');
      const show = p.type === 'password';
      p.type = show ? 'text' : 'password';
      t.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      t.firstElementChild.textContent = show ? 'visibility_off' : 'visibility';
    });
  }

  function redirectIfSignedIn() {
    const s = getSession();
    if (s) { location.replace(ROLES[s.role].home); return true; }
    return false;
  }

  // ---------- pages ----------
  const pages = {
    index() {
      if (redirectIfSignedIn()) return;
      $('roles').innerHTML = Object.entries(ROLES).map(([key, r]) =>
        '<a href="signin.html?role=' + key + '" class="flex items-center gap-3 p-4 rounded-[20px] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)] active:scale-[0.98] transition-transform">' +
        '<span class="w-12 h-12 rounded-full bg-secondary-container text-secondary flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-[24px]">' + r.icon + '</span></span>' +
        '<span class="flex flex-col flex-1 min-w-0"><span class="text-[15px] font-bold text-[#1A1D1B]">I am a ' + r.label.toLowerCase() + '</span>' +
        '<span class="text-[12px] text-[#6B7280]">' + r.blurb + '</span></span>' +
        '<span class="material-symbols-outlined text-outline">chevron_right</span></a>'
      ).join('');
    },

    signin() {
      if (redirectIfSignedIn()) return;
      const roles = Object.keys(ROLES);
      let role = queryRole(roles);
      const render = () => {
        renderTabs(roles, role, (r) => {
          role = r;
          history.replaceState(null, '', '?role=' + r);
          clearError();
          render();
        });
        $('subtitle').textContent = ROLES[role].signinHint;
        $('alt').innerHTML = ROLES[role].canSignUp
          ? 'New here? <a class="font-bold text-[#00B14F]" href="signup.html?role=' + role + '">Create a ' + ROLES[role].label.toLowerCase() + ' account</a>'
          : 'Need access? Ask an existing administrator.';
      };
      render();
      bindPasswordToggle();
      $('form').addEventListener('submit', async (e) => {
        e.preventDefault();
        clearError();
        const email = $('email').value, password = $('password').value;
        if (!email.trim() || !password) return showError('Enter your email and password.');
        $('submit').disabled = true;
        try {
          const u = await signIn(role, email, password);
          location.href = ROLES[u.role].home;
        } catch (err) {
          showError(err.message);
          $('submit').disabled = false;
        }
      });
    },

    signup() {
      if (redirectIfSignedIn()) return;
      const roles = Object.keys(ROLES).filter(r => ROLES[r].canSignUp);
      let role = queryRole(roles);
      const render = () => {
        renderTabs(roles, role, (r) => {
          role = r;
          history.replaceState(null, '', '?role=' + r);
          clearError();
          render();
        });
        $('subtitle').textContent = ROLES[role].signupHint;
        $('vendor-fields').hidden = role !== 'vendor';
        $('submit').textContent = role === 'vendor' ? 'Request stall account' : 'Create account';
        $('note').textContent = role === 'vendor' ? 'Your stall will appear to students after an administrator verifies it.' : '';
        $('to-signin').href = 'signin.html?role=' + role;
      };
      render();
      bindPasswordToggle();
      $('form').addEventListener('submit', async (e) => {
        e.preventDefault();
        clearError();
        $('submit').disabled = true;
        try {
          const u = await signUp(role, {
            name: $('name').value, email: $('email').value, password: $('password').value,
            stall: $('stall').value, location: $('location').value
          });
          if (u.status === 'approved') { location.href = ROLES[u.role].home; return; }
          $('form-view').hidden = true;
          $('done-view').hidden = false;
        } catch (err) {
          showError(err.message);
          $('submit').disabled = false;
        }
      });
    },

    home(session) {
      const n = $('user-name');
      if (n && session) n.textContent = session.name;
    }
  };

  // ---------- boot ----------
  document.addEventListener('DOMContentLoaded', () => {
    let session = null;
    const required = document.body.dataset.requireRole;
    if (required) {
      session = requireRole(required);
      if (!session) return;
    }
    document.querySelectorAll('[data-signout]').forEach(el => el.addEventListener('click', signOut));
    const page = pages[document.body.dataset.page];
    if (page) page(session);
  });

  window.Auth = { signIn, signUp, signOut, getSession, requireRole };
})();
