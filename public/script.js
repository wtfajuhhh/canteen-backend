/* ══════════════════════════════════════════════════════════════════
   CanteenBurg – Frontend JavaScript (API-connected)
   All menu, combo, cart and order data is fetched from the Express
   backend at /api/*
   ══════════════════════════════════════════════════════════════════ */

// ─── CONFIG ──────────────────────────────────────────────────────────────────────
const API = 'http://localhost:3001';   // Same origin – server serves both static files and API
const API_KEY = 'CB_a3f8c2d91e7b465f0234d8a1c9e6f2b4d7891a2c';

// Returns headers object with the API key included
function apiHeaders(extra = {}) {
    return { 'X-API-Key': API_KEY, ...extra };
}

// ─── STATE ──────────────────────────────────────────────────────────────────
let currentCategory = 'breakfast';
let currentFilter = 'all';

// ─── DOM REFS ────────────────────────────────────────────────────────────────
const menuGrid = document.getElementById('menuGrid');
const combosGrid = document.getElementById('combosGrid');
const cartCountEl = document.getElementById('cartCount');
const cartBtn = document.getElementById('cartBtn');
const cartSidebar = document.getElementById('cartSidebar');
const cartOverlay = document.getElementById('cartOverlay');
const cartClose = document.getElementById('cartClose');
const cartItemsEl = document.getElementById('cartItems');
const cartFooter = document.getElementById('cartFooter');
const cartTotalEl = document.getElementById('cartTotal');
const searchToggle = document.getElementById('searchToggle');
const searchWrapper = document.getElementById('searchWrapper');
const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const navLinks = document.getElementById('navLinks');
const navbar = document.getElementById('navbar');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');
const checkoutBtn = document.getElementById('checkoutBtn');

// ─── UTILITIES ───────────────────────────────────────────────────────────────
function escapeName(name) { return name.replace(/'/g, "\\'"); }

function getTagLabel(tag) {
    return { veg: '🌱 Veg', vegan: '🌿 Vegan', healthy: '🥗 Healthy' }[tag] || tag;
}

let toastTimer;
function showToast(message, icon = '✅') {
    const iconEl = toast.querySelector('.toast-icon');
    if (iconEl) iconEl.textContent = icon;
    toastMessage.textContent = message;
    toast.classList.add('active');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('active'), 3000);
}

// ─── LOADING SKELETON ────────────────────────────────────────────────────────
function showMenuSkeleton(count = 4) {
    menuGrid.innerHTML = Array.from({ length: count }).map(() => `
        <div class="menu-card skeleton-card">
            <div class="skeleton skeleton-img"></div>
            <div class="card-body">
                <div class="skeleton skeleton-line" style="width:70%;height:1.1rem;margin-bottom:.6rem"></div>
                <div class="skeleton skeleton-line" style="width:90%;height:.8rem;margin-bottom:.4rem"></div>
                <div class="skeleton skeleton-line" style="width:50%;height:.8rem;margin-bottom:1rem"></div>
                <div class="skeleton skeleton-line" style="width:100%;height:2.4rem;border-radius:.75rem"></div>
            </div>
        </div>`).join('');
}

// ─── RENDER MENU (API) ────────────────────────────────────────────────────────
async function fetchAndRenderMenu() {
    showMenuSkeleton();
    try {
        const url = `${API}/api/menu?category=${currentCategory}${currentFilter !== 'all' ? '&tag=' + currentFilter : ''}`;
        const res = await fetch(url, { headers: apiHeaders() });
        if (!res.ok) throw new Error('Network response was not ok');
        const items = await res.json();
        renderMenu(items);
    } catch (err) {
        console.error('Failed to load menu:', err);
        menuGrid.innerHTML = `
            <div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--text-muted)">
                <p style="font-size:1.4rem;margin-bottom:.5rem">⚠️ Failed to load menu</p>
                <p style="font-size:.9rem">Please make sure the server is running and refresh the page.</p>
            </div>`;
    }
}

function renderMenu(items) {
    if (!items || items.length === 0) {
        menuGrid.innerHTML = `
            <div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--text-muted)">
                <p style="font-size:1.2rem;margin-bottom:.5rem">No items found</p>
                <p style="font-size:.9rem">Try a different filter or category</p>
            </div>`;
        return;
    }

    menuGrid.innerHTML = items.map((item, i) => `
        <div class="menu-card" style="animation-delay:${i * 0.07}s">
            <div class="card-image-wrapper">
                <img class="card-image" src="${item.image}" alt="${item.name}" loading="lazy"
                     onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop'">
                <div class="card-tags">
                    ${item.tags.map(t => `<span class="card-tag ${t}">${getTagLabel(t)}</span>`).join('')}
                </div>
            </div>
            <div class="card-body">
                <h3 class="card-name">${item.name}</h3>
                <p class="card-desc">${item.desc}</p>
                <div class="card-meta">
                    <span class="card-cal">🔥 ${item.cal} cal</span>
                </div>
                <button class="add-btn"
                    onclick="event.stopPropagation(); addToCart(${item.id}, '${escapeName(item.name)}', ${item.price}, '${item.image}')"
                    aria-label="Add ${item.name} to cart">
                    Order for ₹${item.price}
                </button>
            </div>
        </div>`).join('');
}

// ─── RENDER COMBOS (API) ─────────────────────────────────────────────────────
async function fetchAndRenderCombos() {
    try {
        const res = await fetch(`${API}/api/combos`, { headers: apiHeaders() });
        if (!res.ok) throw new Error('Failed to load combos');
        const combos = await res.json();
        combosGrid.innerHTML = combos.map((combo, i) => `
            <div class="combo-card" style="animation-delay:${i * 0.1}s">
                <div class="combo-header">
                    <span class="combo-emoji">${combo.image}</span>
                    <div>
                        <h3 class="combo-title">${combo.name}</h3>
                        <p class="combo-desc">${combo.desc}</p>
                    </div>
                </div>
                <div class="combo-items">
                    ${combo.items.map(it => `<span class="combo-item">${it}</span>`).join('')}
                </div>
                <div class="combo-bottom">
                    <div class="combo-pricing">
                        <span class="combo-original">₹${combo.originalPrice}</span>
                        <span class="combo-price">₹${combo.comboPrice}</span>
                    </div>
                    <span class="combo-save">Save ₹${combo.originalPrice - combo.comboPrice}</span>
                </div>
            </div>`).join('');
    } catch (err) {
        console.error('Failed to load combos:', err);
        combosGrid.innerHTML = `<p style="text-align:center;color:var(--text-muted);padding:2rem">⚠️ Could not load combos.</p>`;
    }
}

// ─── CATEGORY TABS ───────────────────────────────────────────────────────────
document.getElementById('categoryTabs').addEventListener('click', (e) => {
    const tab = e.target.closest('.tab');
    if (!tab) return;
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentCategory = tab.dataset.category;
    fetchAndRenderMenu();
});

// ─── FILTER TAGS ─────────────────────────────────────────────────────────────
document.querySelector('.filter-tags').addEventListener('click', (e) => {
    const tag = e.target.closest('.filter-tag');
    if (!tag) return;
    document.querySelectorAll('.filter-tag').forEach(t => t.classList.remove('active'));
    tag.classList.add('active');
    currentFilter = tag.dataset.filter;
    fetchAndRenderMenu();
});

// ─── CART ─────────────────────────────────────────────────────────────────────

// Add item to cart (calls API)
async function addToCart(id, name, price, image) {
    try {
        const res = await fetch(`${API}/api/cart`, {
            method: 'POST',
            headers: apiHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ itemId: id, name, price, image })
        });
        if (!res.ok) throw new Error('Could not add to cart');
        const data = await res.json();
        renderCartFromData(data.cart, data.total);
        showToast(`${name} added to cart!`);
    } catch (err) {
        console.error(err);
        showToast('Failed to add item. Is the server running?', '⚠️');
    }
}

// Remove item from cart (calls API)
async function removeFromCart(id) {
    try {
        const res = await fetch(`${API}/api/cart/${id}`, { method: 'DELETE', headers: apiHeaders() });
        if (!res.ok) throw new Error('Could not remove from cart');
        const data = await res.json();
        renderCartFromData(data.cart, data.total);
    } catch (err) {
        console.error(err);
        showToast('Failed to remove item.', '⚠️');
    }
}

// Sync cart from API (called when cart sidebar opens)
async function syncCart() {
    try {
        const res = await fetch(`${API}/api/cart`, { headers: apiHeaders() });
        if (!res.ok) throw new Error('Could not sync cart');
        const data = await res.json();
        renderCartFromData(data.cart, data.total);
    } catch (err) {
        console.error('Cart sync failed:', err);
    }
}

// Render cart UI from server-response data
function renderCartFromData(cartItems, total) {
    const count = cartItems.reduce((sum, c) => sum + c.quantity, 0);
    cartCountEl.textContent = count;
    cartCountEl.classList.toggle('visible', count > 0);

    if (cartItems.length === 0) {
        cartItemsEl.innerHTML = `
            <div class="cart-empty">
                <span class="cart-empty-icon">🛒</span>
                <p>Your cart is empty</p>
                <span>Browse the menu and add your favorites!</span>
            </div>`;
        cartFooter.style.display = 'none';
    } else {
        cartItemsEl.innerHTML = cartItems.map(item => `
            <div class="cart-item">
                <img class="cart-item-img" src="${item.image || ''}" alt="${item.name}"
                     onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=80&h=80&fit=crop'">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-qty">Qty: ${item.quantity}</div>
                </div>
                <span class="cart-item-price">₹${item.price * item.quantity}</span>
                <button class="cart-item-remove" onclick="removeFromCart(${item.itemId})" aria-label="Remove">✕</button>
            </div>`).join('');
        cartFooter.style.display = 'block';
        cartTotalEl.textContent = `₹${total}`;
    }
}

// Cart sidebar open / close
function openCart() {
    cartSidebar.classList.add('active');
    cartOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    syncCart();
}
function closeCart() {
    cartSidebar.classList.remove('active');
    cartOverlay.classList.remove('active');
    document.body.style.overflow = '';
}

cartBtn.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

// ─── CHECKOUT ────────────────────────────────────────────────────────────────
checkoutBtn.addEventListener('click', async () => {
    try {
        const res = await fetch(`${API}/api/orders`, { method: 'POST', headers: apiHeaders() });
        if (res.status === 400) {
            showToast('Your cart is empty!', '⚠️');
            return;
        }
        if (!res.ok) throw new Error('Order failed');
        const data = await res.json();
        showToast(`🎉 Order ${data.order.id} placed! Use SMART10 for 10% off!`);
        renderCartFromData([], 0);
        closeCart();
    } catch (err) {
        console.error(err);
        showToast('Could not place order. Please try again.', '⚠️');
    }
});

// ─── SEARCH (API with debounce) ───────────────────────────────────────────────
searchToggle.addEventListener('click', () => {
    searchWrapper.classList.toggle('active');
    if (searchWrapper.classList.contains('active')) {
        searchInput.focus();
    } else {
        searchInput.value = '';
        searchResults.classList.remove('active');
    }
});

let searchTimer;
searchInput.addEventListener('input', (e) => {
    const q = e.target.value.trim();
    clearTimeout(searchTimer);
    if (q.length < 2) { searchResults.classList.remove('active'); return; }
    searchTimer = setTimeout(() => doSearch(q), 300);
});

async function doSearch(q) {
    try {
        const res = await fetch(`${API}/api/search?q=${encodeURIComponent(q)}`, { headers: apiHeaders() });
        const results = await res.json();
        if (results.length === 0) {
            searchResults.innerHTML = '<div style="padding:1rem;text-align:center;color:var(--text-muted)">No items found</div>';
        } else {
            searchResults.innerHTML = results.map(item => `
                <div class="search-result-item"
                     onclick="addToCart(${item.id}, '${escapeName(item.name)}', ${item.price}, '${item.image}')">
                    <img class="result-img" src="${item.image}" alt="${item.name}"
                         onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=80&h=80&fit=crop'">
                    <div class="result-info">
                        <div class="result-name">${item.name}</div>
                        <div class="result-cat">${item.category}</div>
                    </div>
                    <span class="result-price">₹${item.price}</span>
                </div>`).join('');
        }
        searchResults.classList.add('active');
    } catch (err) {
        console.error('Search error:', err);
    }
}

document.addEventListener('click', (e) => {
    if (!searchWrapper.contains(e.target)) {
        searchWrapper.classList.remove('active');
        searchResults.classList.remove('active');
        searchInput.value = '';
    }
});

// ─── MOBILE NAV ──────────────────────────────────────────────────────────────
mobileMenuBtn.addEventListener('click', () => {
    mobileMenuBtn.classList.toggle('active');
    navLinks.classList.toggle('active');
});
navLinks.addEventListener('click', (e) => {
    if (e.target.classList.contains('nav-link')) {
        mobileMenuBtn.classList.remove('active');
        navLinks.classList.remove('active');
    }
});

// ─── NAVBAR SCROLL ───────────────────────────────────────────────────────────
window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
});

// ─── SCROLL REVEAL ───────────────────────────────────────────────────────────
function initReveal() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('visible'); });
    }, { threshold: 0.1 });
    document.querySelectorAll('.section-header, .feature-card, .combo-card').forEach(el => {
        el.classList.add('reveal');
        observer.observe(el);
    });
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    fetchAndRenderMenu();
    fetchAndRenderCombos();
    syncCart();
    initReveal();
});
