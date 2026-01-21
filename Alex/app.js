/* =========================
   GLOBAL STATE & AUTH
========================= */
const OWNER_USERNAME = 'alex';
let users = JSON.parse(localStorage.getItem('users') || '{}');
let currentUser = localStorage.getItem('currentUser');

document.addEventListener('DOMContentLoaded', () => {
  document.body.classList.add('fade-in');
});

function checkAuth() {
  if (!currentUser || !users[currentUser]) {
    window.location.href = 'index.html';
  }
  const user = users[currentUser];
  if (user?.isBanned) {
    alert(`You are banned! Wait until ban expires.`);
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
  }
}

function logout() {
  localStorage.removeItem('currentUser');
  window.location.href = 'index.html';
}

/* =========================
   USER UPDATE HELPERS
========================= */
function saveUsers() {
  localStorage.setItem('users', JSON.stringify(users));
}

function getUser() {
  return users[currentUser];
}

function updateNavbar() {
  const user = getUser();
  const navAvatar = document.getElementById('navUserAvatar');
  const navUsername = document.getElementById('navUsername');
  const navCoins = document.getElementById('navCoins');

  if (navAvatar) navAvatar.textContent = user.avatar || currentUser[0].toUpperCase();
  if (navUsername) navUsername.textContent = currentUser;
  if (navCoins) navCoins.textContent = `💰 ${user.coins || 0}`;

  // Apply profile card color if exists
  if (user.profileColor) {
    document.querySelectorAll('.profile-avatar, .profile-pic').forEach(el => {
      el.style.background = user.profileColor;
    });
  }

  // Apply website theme color
  if (user.websiteTheme) {
    document.body.style.background = user.websiteTheme;
  }
}

/* =========================
   CLICKER SYSTEM
========================= */
function initClicker(clickScoreId, clickFaceId) {
  const user = getUser();
  let score = user.highScore || 0;

  const scoreEl = document.getElementById(clickScoreId);
  const faceEl = document.getElementById(clickFaceId);
  const progressEl = document.getElementById('clickProgress');

  if (!scoreEl || !faceEl) return;

  scoreEl.textContent = score;
  let clickCount = 0;
  let bonusActive = false;

  faceEl.addEventListener('click', () => {
    let increment = bonusActive ? 2 : 1;
    score += increment;
    clickCount++;

    scoreEl.textContent = score;

    user.totalClicks = (user.totalClicks || 0) + increment;
    user.highScore = Math.max(user.highScore || 0, score);
    users[currentUser] = user;
    saveUsers();
    updateNavbar();

    // Progress bar logic
    if (progressEl) {
      let percent = Math.min((clickCount % 50) * 2, 100);
      progressEl.style.width = percent + '%';
      if (percent >= 100 && !bonusActive) {
        bonusActive = true;
        addMessage('system', '🎉 2x Clicks activated for 10s!', true);
        setTimeout(() => {
          bonusActive = false;
          progressEl.style.width = '0%';
          clickCount = 0;
        }, 10000);
      }
    }

    // Button animation
    faceEl.classList.add('click-animate');
    setTimeout(() => faceEl.classList.remove('click-animate'), 150);
  });
}

/* =========================
   LEADERBOARD
========================= */
function populateLeaderboard(listId) {
  const list = document.getElementById(listId);
  if (!list) return;

  const sorted = Object.entries(users)
    .filter(([_, u]) => u.country)
    .sort((a, b) => (b[1].highScore || 0) - (a[1].highScore || 0));

  list.innerHTML = sorted.map(([name, u], i) => `
    <div class="list-group-item d-flex justify-content-between align-items-center leaderboard-item">
      <span>#${i + 1} ${name} (${u.avatar || '💜'})</span>
      <span>${u.highScore} | ${u.country}</span>
    </div>
  `).join('');

  // Hover animation
  document.querySelectorAll('.leaderboard-item').forEach(el => {
    el.addEventListener('mouseenter', () => el.classList.add('hover-glow'));
    el.addEventListener('mouseleave', () => el.classList.remove('hover-glow'));
  });
}

/* =========================
   SHOP SYSTEM
========================= */
function initShop() {
  const user = getUser();
  document.querySelectorAll('.shop-item').forEach(item => {
    const key = item.dataset.key;
    const cost = parseInt(item.dataset.cost || 0);

    const btn = item.querySelector('button');
    if (!btn) return;

    // Set initial button text
    btn.textContent = user[key] ? 'Apply' : `Buy (${cost})`;

    btn.onclick = () => {
      if (!user[key]) {
        // Buy
        if ((user.coins || 0) < cost) {
          alert('Not enough coins!');
          return;
        }
        user.coins -= cost;
        user[key] = true;
        btn.textContent = 'Apply';
        saveUsers();
        updateNavbar();
      } else {
        // Apply
        // Profile color or theme
        if (key.startsWith('profileColor')) {
          user.profileColor = item.dataset.color;
        }
        if (key.startsWith('websiteTheme')) {
          user.websiteTheme = item.dataset.color;
        }
        saveUsers();
        updateNavbar();
        alert('Applied!');
      }
    };
  });
}

/* =========================
   PAGE INIT
========================= */
checkAuth();
updateNavbar();

// Auto-redirect logged in users from login page
document.addEventListener('DOMContentLoaded', () => {
  if (window.location.pathname.includes('index.html')) {
    if (currentUser && users[currentUser]) {
      window.location.replace('profile.html');
    }
  }
});
