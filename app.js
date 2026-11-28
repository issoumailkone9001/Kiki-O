// Image de secours si une photo ne charge pas (hors-ligne, lien cassé)
const FALLBACK_IMG = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#FFEDD5"/><text x="40" y="52" font-size="34" text-anchor="middle">🍽️</text></svg>');


let products = [
  { id: 1, name: "Thiéboudienne Rouge", category: "Plats chauds", price: 1500, available: true, image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Plat_ceebu_jen.jpg/640px-Plat_ceebu_jen.jpg" },
  { id: 2, name: "Yassa Poulet", category: "Plats chauds", price: 1500, available: true, image: "https://commons.wikimedia.org/wiki/Special:FilePath/Plat_de_yassa.jpg?width=640" },
  { id: 3, name: "Burger Kiki Special", category: "Snacks", price: 1200, available: true, image: "https://commons.wikimedia.org/wiki/Special:FilePath/NCI_Visuals_Food_Hamburger.jpg?width=640" },
  { id: 4, name: "Chawarma Poulet", category: "Snacks", price: 1000, available: true, image: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/%D0%A8%D0%B0%D1%83%D1%80%D0%BC%D0%B0_6.jpg/640px-%D0%A8%D0%B0%D1%83%D1%80%D0%BC%D0%B0_6.jpg" },
  { id: 5, name: "Jus de Bissap (50cl)", category: "Boissons", price: 500, available: true, image: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Hibiscus_tea.jpg/640px-Hibiscus_tea.jpg" },
  { id: 6, name: "Jus de Bouye (50cl)", category: "Boissons", price: 500, available: false, image: "https://commons.wikimedia.org/wiki/Special:FilePath/Baobab_fruit,_mature,_split_detail_with_dry_pulp_-_Adansonia_digitata.jpg?width=640" },
  { id: 7, name: "Tiramisu", category: "Desserts", price: 800, available: true, image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Tiramisu_-_Raffaele_Diomede.jpg/640px-Tiramisu_-_Raffaele_Diomede.jpg" }
];

let cart = [];
let selectedPayment = 'Mobile Money';
let currentCategory = 'All';

let orders = [
  {
    id: "CMD-8812",
    time: "12:15",
    items: [{ name: "Thiéboudienne Rouge", qty: 1, price: 1500 }],
    total: 1500,
    status: "retirée",
    createdAt: Date.now() - 3600000
  }
];

let activeOrderId = null;

// --- INITIALISATION ---
window.onload = function() {
  renderMenu();
  renderCart();
  renderVendeurOrders();
  renderVendeurMenu();
  renderAdminDashboard();
  restoreSession();
};

// --- LOGIQUE RÔLES ---
function switchRole(role) {
  document.getElementById('view-client').classList.toggle('hidden', role !== 'client');
  document.getElementById('view-vendeur').classList.toggle('hidden', role !== 'vendeur');
  document.getElementById('view-admin').classList.toggle('hidden', role !== 'admin');
}

// --- CLIENT TABS ---
function switchClientTab(tab) {
  ['menu', 'panier', 'commande', 'historique'].forEach(t => {
    document.getElementById(`client-tab-${t}`).classList.add('hidden');
    document.getElementById(`tab-client-${t}`).className = "py-2 px-4 border-b-2 border-transparent font-medium text-gray-500 text-sm";
  });
  document.getElementById(`client-tab-${tab}`).classList.remove('hidden');
  document.getElementById(`tab-client-${tab}`).className = "py-2 px-4 border-b-2 border-orange-500 font-bold text-orange-600 text-sm";

  if(tab === 'commande') renderActiveOrder();
  if(tab === 'historique') renderHistory();
}

// --- MENU & RECHERCHE ---
function filterCategory(cat) {
  currentCategory = cat;
  document.querySelectorAll('.cat-btn').forEach(btn => {
    btn.className = "cat-btn px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-200 text-gray-700 whitespace-nowrap";
  });
  event.target.className = "cat-btn px-3 py-1.5 rounded-full text-xs font-semibold bg-orange-500 text-white whitespace-nowrap";
  renderMenu();
}

function renderMenu() {
  const search = document.getElementById('search-input').value.toLowerCase();
  const grid = document.getElementById('products-grid');
  grid.innerHTML = "";

  const filtered = products.filter(p => {
    const matchesCat = currentCategory === 'All' || p.category === currentCategory;
    const matchesSearch = p.name.toLowerCase().includes(search);
    return matchesCat && matchesSearch;
  });

  filtered.forEach(p => {
    const isAvailable = p.available;
    grid.innerHTML += `
      <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center ${!isAvailable ? 'opacity-60' : ''}">
        <div class="flex items-center space-x-3">
          <img src="${p.image}" alt="${p.name}" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src=FALLBACK_IMG" class="w-20 h-20 rounded-lg object-cover bg-orange-50 flex-shrink-0">
          <div>
            <h3 class="font-bold text-gray-800 text-sm">${p.name}</h3>
            <p class="text-xs text-gray-500">${p.category}</p>
            <p class="text-orange-600 font-bold text-sm mt-1">${p.price} FCFA</p>
          </div>
        </div>
        <div>
          ${isAvailable ? 
            `<button onclick="addToCart(${p.id})" class="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-lg shadow">+ Ajouter</button>` : 
            `<span class="px-2 py-1 bg-red-100 text-red-600 text-xs font-bold rounded">Épuisé</span>`
          }
        </div>
      </div>
    `;
  });
}

// --- PANIER & COMMANDE ---
function addToCart(productId) {
  const prod = products.find(p => p.id === productId);
  const existing = cart.find(c => c.id === productId);
  if(existing) {
    existing.qty++;
  } else {
    cart.push({ ...prod, qty: 1 });
  }
  renderCart();
}

function changeQty(id, delta) {
  const item = cart.find(c => c.id === id);
  if(item) {
    item.qty += delta;
    if(item.qty <= 0) {
      cart = cart.filter(c => c.id !== id);
    }
  }
  renderCart();
}

function renderCart() {
  const container = document.getElementById('cart-items');
  const badge = document.getElementById('cart-badge');
  const totalEl = document.getElementById('cart-total');

  const totalItems = cart.reduce((acc, i) => acc + i.qty, 0);
  if(totalItems > 0) {
    badge.innerText = totalItems;
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }

  if(cart.length === 0) {
    container.innerHTML = `<p class="text-gray-500 text-sm py-4 text-center">Votre panier est vide.</p>`;
    totalEl.innerText = "0 FCFA";
    return;
  }

  container.innerHTML = "";
  let grandTotal = 0;

  cart.forEach(item => {
    const itemTotal = item.price * item.qty;
    grandTotal += itemTotal;
    container.innerHTML += `
      <div class="py-3 flex justify-between items-center">
        <div>
          <p class="font-bold text-sm text-gray-800">${item.name}</p>
          <p class="text-xs text-gray-500">${item.price} FCFA x ${item.qty}</p>
        </div>
        <div class="flex items-center space-x-2">
          <button onclick="changeQty(${item.id}, -1)" class="w-6 h-6 bg-gray-200 rounded text-sm font-bold">-</button>
          <span class="text-xs font-bold">${item.qty}</span>
          <button onclick="changeQty(${item.id}, 1)" class="w-6 h-6 bg-orange-500 text-white rounded text-sm font-bold">+</button>
        </div>
      </div>
    `;
  });

  totalEl.innerText = `${grandTotal} FCFA`;
}

function selectPayment(mode) {
  selectedPayment = mode;
  document.getElementById('pay-mm').className = mode === 'Mobile Money' ? 
    'p-3 border-2 border-orange-500 rounded-lg text-center text-xs font-bold text-orange-600 bg-orange-50' : 
    'p-3 border-2 border-gray-200 rounded-lg text-center text-xs font-bold text-gray-600';
  document.getElementById('pay-cb').className = mode === 'Carte Baucine/CB' ? 
    'p-3 border-2 border-orange-500 rounded-lg text-center text-xs font-bold text-orange-600 bg-orange-50' : 
    'p-3 border-2 border-gray-200 rounded-lg text-center text-xs font-bold text-gray-600';
}

function processCheckout() {
  if(cart.length === 0) return alert("Votre panier est vide !");

  const newId = "CMD-" + Math.floor(1000 + Math.random() * 9000);
  const now = new Date();
  const timeStr = `${now.getHours()}:${now.getMinutes() < 10 ? '0' : ''}${now.getMinutes()}`;

  const total = cart.reduce((acc, i) => acc + (i.price * i.qty), 0);

  const newOrder = {
    id: newId,
    time: timeStr,
    items: [...cart],
    total: total,
    status: "en_attente",
    createdAt: Date.now()
  };

  orders.unshift(newOrder);
  activeOrderId = newId;

  cart = [];
  renderCart();
  renderVendeurOrders();
  renderAdminDashboard();

  switchClientTab('commande');
}

function renderActiveOrder() {
  const container = document.getElementById('active-order-container');
  const active = orders.find(o => o.id === activeOrderId);

  if(!active) {
    container.innerHTML = `<p class="text-gray-500">Aucune commande active en cours.</p>`;
    return;
  }

  const isReady = active.status === 'prete';
  const isDone = active.status === 'retirée';

  container.innerHTML = `
    <div class="space-y-4">
      <div class="inline-block p-2 bg-orange-100 rounded-full text-orange-600 font-bold text-xs uppercase tracking-wider">
        Commande ${active.id}
      </div>
      
      <!-- TIMELINE DE STATUT -->
      <div class="flex justify-around items-center my-4 text-xs font-bold">
        <div class="${active.status === 'en_attente' ? 'text-orange-600 underline' : 'text-gray-400'}">1. En préparation</div>
        <div class="text-gray-300">➔</div>
        <div class="${isReady ? 'text-green-600 font-extrabold text-base animate-pulse' : 'text-gray-400'}">2. Commande Prête</div>
        <div class="text-gray-300">➔</div>
        <div class="${isDone ? 'text-gray-800' : 'text-gray-400'}">3. Retirée</div>
      </div>

      ${isReady ? `<div class="p-3 bg-green-500 text-white font-bold rounded-lg text-center animate-bounce">
        ✅ VOTRE COMMANDE EST PRÊTE AU COMPTOIR !
      </div>` : ''}

      <!-- QR CODE GENERATEUR -->
      <div class="flex justify-center my-4">
        <div id="qrcode-box" class="p-4 bg-white border-2 border-orange-400 rounded-xl shadow-inner"></div>
      </div>

      <p class="text-xs text-gray-500">Présentez ce QR Code unique au vendeur Kiki Traiteur pour récupérer votre repas.</p>
    </div>
  `;

  setTimeout(() => {
    document.getElementById('qrcode-box').innerHTML = "";
    new QRCode(document.getElementById("qrcode-box"), {
      text: active.id,
      width: 140,
      height: 140
    });
  }, 50);
}

function renderHistory() {
  const container = document.getElementById('history-list');
  container.innerHTML = "";

  orders.forEach(o => {
    container.innerHTML += `
      <div class="p-4 border rounded-lg flex justify-between items-center text-sm">
        <div>
          <p class="font-bold text-gray-800">${o.id} - ${o.total} FCFA</p>
          <p class="text-xs text-gray-500">${o.items.map(i => i.name).join(', ')}</p>
        </div>
        <span class="px-2 py-1 text-xs font-bold rounded ${
          o.status === 'retirée' ? 'bg-gray-100 text-gray-700' :
          o.status === 'prete' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
        }">${o.status}</span>
      </div>
    `;
  });
}

// --- VENDEUR ---
function switchVendeurTab(tab) {
  ['orders', 'scanner', 'menu-mg'].forEach(t => {
    document.getElementById(`vendeur-tab-${t}`).classList.add('hidden');
    document.getElementById(`tab-vendeur-${t}`).className = "py-2 px-4 border-b-2 border-transparent font-medium text-gray-500 text-sm";
  });
  document.getElementById(`vendeur-tab-${tab}`).classList.remove('hidden');
  document.getElementById(`tab-vendeur-${tab}`).className = "py-2 px-4 border-b-2 border-orange-500 font-bold text-orange-600 text-sm";
}

function renderVendeurOrders() {
  const container = document.getElementById('vendeur-orders-list');
  container.innerHTML = "";

  if(orders.length === 0) {
    container.innerHTML = `<p class="text-gray-500 text-sm">Aucune commande en attente.</p>`;
    return;
  }

  orders.forEach(o => {
    container.innerHTML += `
      <div class="p-4 border rounded-xl shadow-sm bg-gray-50 space-y-3">
        <div class="flex justify-between items-center">
          <span class="font-bold text-orange-600">${o.id}</span>
          <span class="text-xs text-gray-400">${o.time}</span>
        </div>
        <div class="text-sm">
          ${o.items.map(i => `<p>• ${i.qty}x ${i.name}</p>`).join('')}
        </div>
        <div class="flex gap-2 pt-2 border-t">
          <button onclick="updateOrderStatus('${o.id}', 'en_attente')" class="px-3 py-1 text-xs rounded font-bold ${o.status === 'en_attente' ? 'bg-orange-500 text-white' : 'bg-gray-200'}">En préparation</button>
          <button onclick="updateOrderStatus('${o.id}', 'prete')" class="px-3 py-1 text-xs rounded font-bold ${o.status === 'prete' ? 'bg-green-500 text-white' : 'bg-gray-200'}">Prête</button>
          <button onclick="updateOrderStatus('${o.id}', 'retirée')" class="px-3 py-1 text-xs rounded font-bold ${o.status === 'retirée' ? 'bg-gray-800 text-white' : 'bg-gray-200'}">Retirée</button>
        </div>
      </div>
    `;
  });
}

function updateOrderStatus(id, newStatus) {
  const order = orders.find(o => o.id === id);
  if(order) {
    order.status = newStatus;
    renderVendeurOrders();
    renderAdminDashboard();
    if(activeOrderId === id) renderActiveOrder();
  }
}

function validateManualQR() {
  const input = document.getElementById('manual-qr-input').value.trim().toUpperCase();
  const res = document.getElementById('scan-result');
  const order = orders.find(o => o.id === input);

  res.classList.remove('hidden', 'bg-green-100', 'text-green-800', 'bg-red-100', 'text-red-800');

  if(!order) {
    res.classList.add('bg-red-100', 'text-red-800');
    res.innerText = "❌ Erreur : Commande introuvable !";
  } else if(order.status === 'retirée') {
    res.classList.add('bg-red-100', 'text-red-800');
    res.innerText = "⚠️ Commande DÉJÀ retirée !";
  } else {
    order.status = 'retirée';
    res.classList.add('bg-green-100', 'text-green-800');
    res.innerText = `✅ Validation réussie ! Commande ${order.id} servie.`;
    renderVendeurOrders();
    renderAdminDashboard();
    if(activeOrderId === order.id) renderActiveOrder();
  }
}

function renderVendeurMenu() {
  const container = document.getElementById('vendeur-menu-list');
  container.innerHTML = "";

  products.forEach(p => {
    container.innerHTML += `
      <div class="py-3 flex justify-between items-center">
        <span class="font-bold text-sm text-gray-800">${p.name}</span>
        <button onclick="toggleAvailability(${p.id})" class="px-3 py-1 text-xs font-bold rounded-full ${p.available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}">
          ${p.available ? 'En Stock (Disponible)' : 'Épuisé'}
        </button>
      </div>
    `;
  });
}

function toggleAvailability(id) {
  const prod = products.find(p => p.id === id);
  if(prod) {
    prod.available = !prod.available;
    renderVendeurMenu();
    renderMenu();
  }
}

// --- ADMIN ---
function renderAdminDashboard() {
  const totalCA = orders.reduce((acc, o) => acc + o.total, 0);
  const totalDone = orders.filter(o => o.status === 'retirée').length;

  document.getElementById('admin-ca').innerText = `${totalCA} FCFA`;
  document.getElementById('admin-count').innerText = orders.length;
  document.getElementById('admin-done').innerText = totalDone;

  const table = document.getElementById('admin-orders-table');
  table.innerHTML = "";

  orders.forEach(o => {
    table.innerHTML += `
      <tr>
        <td class="p-3 font-bold">${o.id}</td>
        <td class="p-3">${o.time}</td>
        <td class="p-3">${o.items.map(i => `${i.qty}x ${i.name}`).join(', ')}</td>
        <td class="p-3 font-bold">${o.total} FCFA</td>
        <td class="p-3">
          <span class="px-2 py-1 text-xs font-bold rounded ${
            o.status === 'retirée' ? 'bg-gray-100 text-gray-700' :
            o.status === 'prete' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
          }">${o.status}</span>
        </td>
      </tr>
    `;
  });
}

// --- CONNEXION (prototype : comptes fictifs) ---
const ACCOUNTS = {
  client:  { label: 'Client',         icon: '🎓',    name: 'Étudiant ISM',            email: 'etudiant@ism.edu.sn',      password: '1234' },
  vendeur: { label: 'Vendeur',        icon: '🧑‍🍳', name: 'Personnel Kiki Traiteur', email: 'vendeur@kikitraiteur.com', password: '1234' },
  admin:   { label: 'Administrateur', icon: '🛡️',   name: 'Administrateur',          email: 'admin@kikitraiteur.com',   password: '1234' }
};
let pendingRole = null;

function chooseRole(role) {
  pendingRole = role;
  const acc = ACCOUNTS[role];
  document.getElementById('login-icon').textContent = acc.icon;
  document.getElementById('login-role').textContent = acc.label;
  document.getElementById('login-email').value = acc.email;
  document.getElementById('login-password').value = acc.password;
  document.getElementById('auth-roles').classList.add('hidden');
  document.getElementById('auth-login').classList.remove('hidden');
}

function backToRoles() {
  pendingRole = null;
  document.getElementById('auth-login').classList.add('hidden');
  document.getElementById('auth-roles').classList.remove('hidden');
}

function submitLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  if (!pendingRole || !email) return;
  const acc = ACCOUNTS[pendingRole];
  // Prototype : tout identifiant est accepté ; le nom affiché vient de l'e-mail saisi
  const name = email === acc.email ? acc.name : email.split('@')[0];
  sessionStorage.setItem('kikiSession', JSON.stringify({ role: pendingRole, name: name }));
  enterApp(pendingRole, name);
}

function enterApp(role, name) {
  document.getElementById('auth-screen').classList.add('hidden');
  document.getElementById('app-header').classList.remove('hidden');
  document.getElementById('app-main').classList.remove('hidden');
  document.getElementById('user-name').textContent = name;
  document.getElementById('user-role').textContent = ACCOUNTS[role].label;
  switchRole(role);
  window.scrollTo(0, 0);
}

function logout() {
  sessionStorage.removeItem('kikiSession');
  document.getElementById('app-header').classList.add('hidden');
  document.getElementById('app-main').classList.add('hidden');
  document.getElementById('auth-screen').classList.remove('hidden');
  backToRoles();
}

function restoreSession() {
  try {
    const sess = JSON.parse(sessionStorage.getItem('kikiSession'));
    if (sess && ACCOUNTS[sess.role]) enterApp(sess.role, sess.name);
  } catch (err) { /* pas de session */ }
}
