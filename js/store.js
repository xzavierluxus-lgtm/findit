// Shared FindIt Data, Auth Session, and Matching Helpers (persisted in localStorage)
const CAMPUS_LOCATIONS = [
  'Bakery',
  'Water Factory',
  'E.G. White',
  'Nasdag',
  'J.J. Nortey',
  'M.A. Bediako',
  'Seth Laryea',
  'Computer Science Dept',
  'Football Field',
  'Volleyball',
  'Basketball',
  'Gym',
  'Columbia',
  'Summer Hat',
  'Graduate School',
  'Bulley Block',
  'Boluwatife Block',
  'Baobab',
  'Church Building',
  'Cafeteria',
  'American High',
];

const INITIAL_ITEMS = [
  {
    id: 'item-1',
    type: 'lost',
    category: 'Bag',
    title: 'Black Canvas Backpack',
    location: 'J.J. Nortey',
    date: '2026-12-23',
    status: 'open',
    ownerEmail: 'maya@campus.edu',
    description: 'Matte black backpack with laptop sleeve and a small silver zipper pull. Left near the study desks.',
    secretDetail: 'red keychain',
    secretPrompt: 'What color keychain is inside the front pocket?',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'item-2',
    type: 'found',
    category: 'Bag',
    title: 'Dark Backpack Found at J.J. Nortey',
    location: 'J.J. Nortey',
    date: '2026-12-23',
    status: 'open',
    ownerEmail: 'liam@campus.edu',
    description: 'Black canvas rucksack found by the quiet study zone. Has a padded laptop compartment inside.',
    secretDetail: 'red keychain',
    secretPrompt: 'Describe the small item tucked in the front pocket:',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'item-3',
    type: 'found',
    category: 'ID Card',
    title: 'University Student ID Card',
    location: 'Cafeteria',
    date: '2026-12-24',
    status: 'open',
    ownerEmail: 'staff@campus.edu',
    description: 'Student ID card found near the cafeteria counter. Photo is hidden for privacy until verified.',
    secretDetail: '20240819',
    secretPrompt: 'Enter your Student ID number to verify:',
    image: 'https://images.unsplash.com/photo-1589758438368-0ad531db3366?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'item-4',
    type: 'lost',
    category: 'Keys',
    title: 'Silver Dorm Keys with Lanyard',
    location: 'Columbia',
    date: '2026-12-24',
    status: 'open',
    ownerEmail: 'maya@campus.edu',
    description: 'Set of 3 silver keys on a navy campus lanyard, dropped outside Columbia entrance.',
    secretDetail: 'batman',
    secretPrompt: 'What character is on the rubber keyring?',
    image: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'item-5',
    type: 'found',
    category: 'Phone',
    title: 'Smartphone in Clear Case',
    location: 'Computer Science Dept',
    date: '2026-12-22',
    status: 'open',
    ownerEmail: 'staff@campus.edu',
    description: 'Found on row C after the morning lecture at Computer Science Dept. Screen locked, clear silicone case.',
    secretDetail: 'dog',
    secretPrompt: 'What is on the lockscreen wallpaper?',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'item-6',
    type: 'lost',
    category: 'Phone',
    title: 'iPhone with Transparent Case',
    location: 'Computer Science Dept',
    date: '2026-12-22',
    status: 'open',
    ownerEmail: 'noah@campus.edu',
    description: 'Left my phone in a clear case on the lab desk after 10am class.',
    secretDetail: 'dog',
    secretPrompt: 'What is your lockscreen wallpaper?',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80',
  },
];

const FALLBACK_IMG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
      <rect width="800" height="500" fill="#ede9fe"/>
      <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#5b46f6" font-family="sans-serif" font-size="24">FindIt Item Photo</text>
    </svg>`
  );

const FindItStore = {
  getItems() {
    const saved = localStorage.getItem('findit_items_v2');
    if (saved) return JSON.parse(saved);
    localStorage.setItem('findit_items_v2', JSON.stringify(INITIAL_ITEMS));
    return [...INITIAL_ITEMS];
  },

  saveItems(items) {
    localStorage.setItem('findit_items_v2', JSON.stringify(items));
  },

  addItem(newItem) {
    const items = this.getItems();
    items.unshift(newItem);
    this.saveItems(items);
    return items;
  },

  closeItem(id) {
    const items = this.getItems();
    const target = items.find((i) => i.id === id);
    if (target) {
      target.status = 'closed';
      this.saveItems(items);
    }
    return items;
  },

  deleteItem(id) {
    const items = this.getItems().filter((i) => i.id !== id);
    this.saveItems(items);
    return items;
  },

  requireAdmin() {
    const user = this.getCurrentUser();
    if (!user) {
      window.location.replace('login.html');
      return null;
    }
    if (user.role !== 'admin') {
      window.location.replace('index.html');
      return null;
    }
    return user;
  },

  getUsers() {
    const saved = localStorage.getItem('findit_users');
    if (saved) return JSON.parse(saved);
    const defaults = [
      { name: 'Maya Student', email: 'maya@campus.edu', studentId: '20240819', password: 'password123', role: 'student' },
      { name: 'Campus Admin', email: 'admin@campus.edu', studentId: 'STAFF-01', password: 'admin123', role: 'admin' },
    ];
    localStorage.setItem('findit_users', JSON.stringify(defaults));
    return defaults;
  },

  registerUser(user) {
    const users = this.getUsers();
    if (users.some((u) => u.email.toLowerCase() === user.email.toLowerCase())) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    users.push({ ...user, role: 'student' });
    localStorage.setItem('findit_users', JSON.stringify(users));
    this.setCurrentUser({ name: user.name, email: user.email, studentId: user.studentId, role: 'student' });
    return { ok: true };
  },

  loginUser(email, password) {
    const users = this.getUsers();
    const found = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!found) return { ok: false, error: 'Invalid email or password.' };
    this.setCurrentUser({ name: found.name, email: found.email, studentId: found.studentId, role: found.role });
    return { ok: true, user: found };
  },

  getCurrentUser() {
    const raw = localStorage.getItem('findit_current_user');
    return raw ? JSON.parse(raw) : null;
  },

  setCurrentUser(user) {
    localStorage.setItem('findit_current_user', JSON.stringify(user));
  },

  logout() {
    localStorage.removeItem('findit_current_user');
  },

  requestPasswordReset(email) {
    const users = this.getUsers();
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      return { ok: false, error: 'No FindIt account found with that campus email.' };
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    localStorage.setItem('findit_reset_code', JSON.stringify({ email: user.email, code }));
    return { ok: true, code, email: user.email };
  },

  resetPasswordWithCode(email, code, newPassword) {
    const raw = localStorage.getItem('findit_reset_code');
    if (!raw) return { ok: false, error: 'Please request a verification code first.' };
    const saved = JSON.parse(raw);
    if (saved.email.toLowerCase() !== email.toLowerCase() || saved.code !== code.trim()) {
      return { ok: false, error: 'Invalid verification code. Please check your email.' };
    }
    const users = this.getUsers();
    const target = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!target) return { ok: false, error: 'Account not found.' };
    target.password = newPassword;
    localStorage.setItem('findit_users', JSON.stringify(users));
    localStorage.removeItem('findit_reset_code');
    return { ok: true };
  },

  computeSmartMatches() {
    const items = this.getItems();
    const lostItems = items.filter((i) => i.type === 'lost' && i.status === 'open');
    const foundItems = items.filter((i) => i.type === 'found' && i.status === 'open');
    const matches = [];

    lostItems.forEach((lost) => {
      foundItems.forEach((found) => {
        if (lost.category !== found.category) return;

        const lostWords = new Set(`${lost.title} ${lost.description}`.toLowerCase().split(/\W+/));
        const foundWords = new Set(`${found.title} ${found.description}`.toLowerCase().split(/\W+/));
        let overlap = 0;
        lostWords.forEach((w) => {
          if (w.length > 2 && foundWords.has(w)) overlap += 1;
        });

        const textScore = Math.min(96, 58 + overlap * 9);
        const imageScore = lost.category === found.category ? 88 : 65;
        const locBonus = lost.location === found.location ? 7 : 0;
        const finalScore = Math.min(98, Math.round(0.5 * imageScore + 0.5 * textScore + locBonus));

        if (finalScore >= 70) {
          matches.push({
            lost,
            found,
            finalScore,
            imageScore,
            textScore,
            sameLocation: lost.location === found.location,
          });
        }
      });
    });

    matches.sort((a, b) => b.finalScore - a.finalScore);
    return matches;
  },
};

// Shared Navbar Hydration, Location Helper & Toast Helper
function goBack() {
  if (window.history.length > 1 && document.referrer) {
    window.history.back();
  } else {
    window.location.href = 'index.html';
  }
}

function populateLocationSelect(selectId, includeAllOption = false) {
  const sel = document.getElementById(selectId);
  if (!sel) return;
  const options = includeAllOption ? ['<option value="all">All Locations</option>'] : [];
  CAMPUS_LOCATIONS.forEach((loc) => {
    options.push(`<option value="${loc}">${loc}</option>`);
  });
  sel.innerHTML = options.join('');
}

function showToast(msg) {
  let toastEl = document.getElementById('toast');
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.id = 'toast';
    toastEl.className = 'toast hidden';
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toastEl.classList.add('hidden'), 3200);
}

function initNavbar(activePage) {
  const user = FindItStore.getCurrentUser();
  const matches = FindItStore.computeSmartMatches();

  const matchBadge = document.getElementById('navMatchCount');
  if (matchBadge) matchBadge.textContent = matches.length;

  document.querySelectorAll('[data-page]').forEach((link) => {
    link.classList.toggle('active', link.dataset.page === activePage);
  });

  const authSlot = document.getElementById('navAuthSlot');
  if (authSlot) {
    if (user) {
      authSlot.innerHTML = `
        <span class="user-pill" title="${user.email}">👤 ${user.name.split(' ')[0]}</span>
        <button class="btn btn-ghost" id="logoutBtn">Log out</button>
      `;
      document.getElementById('logoutBtn').addEventListener('click', () => {
        FindItStore.logout();
        window.location.replace('login.html');
      });
    } else {
      authSlot.innerHTML = `<a href="login.html" class="btn btn-ghost">Sign In</a>`;
    }
  }
}

function renderItemCard(item) {
  const isProtected = item.status === 'open';
  const publicTitle = isProtected ? `${item.category} (${item.type === 'lost' ? 'Lost' : 'Found'})` : item.title;
  const publicDesc = isProtected
    ? 'Photo, color, and brand are hidden to prevent false claims. Verify ownership to unlock.'
    : item.description;

  return `
    <article class="item-card">
      <div class="card-media">
        <img class="${isProtected ? 'blurred-id' : ''}" src="${item.image}" alt="${publicTitle}" loading="lazy" onerror="this.src='${FALLBACK_IMG}'" />
        ${isProtected ? `<div class="id-shield">🔒 Photo &amp; Details Hidden for Verification</div>` : ''}
        <div class="card-badges">
          <span class="pill ${item.status === 'closed' ? 'pill-closed' : item.type === 'lost' ? 'pill-lost' : 'pill-found'}">
            ${item.status === 'closed' ? 'Returned' : item.type === 'lost' ? 'Lost' : 'Found'}
          </span>
          <span class="pill pill-cat">${item.category}</span>
        </div>
      </div>
      <div class="card-body">
        <h3 class="card-title">${publicTitle}</h3>
        <p class="card-meta">📍 ${item.location} • 📅 ${item.date}</p>
        <p class="card-desc">${publicDesc}</p>
        <div class="card-actions">
          <button class="btn btn-ghost" data-verify-id="${item.id}">
            ${item.status === 'closed' ? 'View Case' : 'Verify &amp; Unlock Details'}
          </button>
        </div>
      </div>
    </article>
  `;
}

function setupVerifyModal(onVerifiedCallback) {
  const detailModal = document.getElementById('detailModal');
  const detailModalBody = document.getElementById('detailModalBody');
  const closeBtn = document.getElementById('closeDetailModal');
  if (!detailModal || !detailModalBody) return;

  if (closeBtn) {
    closeBtn.addEventListener('click', () => detailModal.classList.add('hidden'));
  }
  detailModal.addEventListener('click', (e) => {
    if (e.target === detailModal) detailModal.classList.add('hidden');
  });

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-verify-id]');
    if (!btn) return;
    const item = FindItStore.getItems().find((i) => i.id === btn.dataset.verifyId);
    if (!item) return;

    const isProtected = item.status === 'open';
    const modalTitle = isProtected ? `${item.category} — Ownership Check` : item.title;
    const modalDesc = isProtected
      ? 'Color, brand, and full description stay hidden until you confirm a private detail.'
      : item.description;

    detailModalBody.innerHTML = `
      <img class="detail-img ${isProtected ? 'blurred-id' : ''}" src="${item.image}" alt="${modalTitle}" onerror="this.src='${FALLBACK_IMG}'" />
      <h2 id="detailTitle">${modalTitle}</h2>
      <p class="card-meta" style="margin:0.35rem 0 0.85rem;">
        📍 ${item.location} • 📅 ${item.date} • Status: <strong>${item.status.toUpperCase()}</strong>
      </p>
      <p>${modalDesc}</p>
      ${
        isProtected
          ? `
        <div class="verify-box">
          <h3>Prove Ownership (Private Detail Check)</h3>
          <p class="card-meta" style="margin-bottom:0.75rem;">${item.secretPrompt}</p>
          <form id="verifyForm" class="stack-form">
            <div class="form-group">
              <input type="text" id="verifyAnswer" required placeholder="Type your private detail (color, brand, or hidden item)..." />
            </div>
            <button type="submit" class="btn btn-primary">Verify &amp; Unlock Item</button>
          </form>
        </div>
      `
          : `<div class="verify-box"><strong>✅ Verified &amp; Returned:</strong> Full photo and details unlocked.</div>`
      }
    `;
    detailModal.classList.remove('hidden');

    const verifyForm = document.getElementById('verifyForm');
    if (verifyForm) {
      verifyForm.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const answer = document.getElementById('verifyAnswer').value.trim().toLowerCase();
        if (answer.includes(item.secretDetail.toLowerCase())) {
          FindItStore.closeItem(item.id);
          detailModal.classList.add('hidden');
          showToast(`Verified! "${item.title}" unlocked & marked as Returned.`);
          if (onVerifiedCallback) onVerifiedCallback();
        } else {
          showToast('Private detail did not match. Please double-check or contact staff.');
        }
      });
    }
  });
}
