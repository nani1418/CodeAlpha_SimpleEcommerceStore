/**
 * CODEALPHA E-COMMERCE STORE - FRONTEND SPA CORE SCRIPT
 */

// Application State
const state = {
  products: [],
  categories: [],
  cart: JSON.parse(localStorage.getItem('alpha_cart') || '[]'),
  token: localStorage.getItem('alpha_token') || null,
  user: JSON.parse(localStorage.getItem('alpha_user') || 'null'),
  coupon: null, // { code: 'ALPHA10', discountRate: 0.10 }
  activeCategory: 'all',
  searchQuery: '',
  maxPrice: 1500,
  sortBy: 'featured',
  checkoutStep: 1,
  currentProductDetail: null
};

// DOM Elements Initialization
const DOM = {
  // Products & Filters
  productsGrid: document.getElementById('productsGrid'),
  productsCount: document.getElementById('productsCount'),
  searchInput: document.getElementById('searchInput'),
  clearSearchBtn: document.getElementById('clearSearchBtn'),
  priceRange: document.getElementById('priceRange'),
  priceRangeVal: document.getElementById('priceRangeVal'),
  sortSelect: document.getElementById('sortSelect'),
  categoryChips: document.querySelectorAll('.category-chip'),

  // Cart
  cartOverlay: document.getElementById('cartOverlay'),
  cartDrawer: document.getElementById('cartDrawer'),
  cartTriggerBtn: document.getElementById('cartTriggerBtn'),
  closeCartBtn: document.getElementById('closeCartBtn'),
  cartBadgeCount: document.getElementById('cartBadgeCount'),
  cartDrawerCount: document.getElementById('cartDrawerCount'),
  cartNavTotal: document.getElementById('cartNavTotal'),
  cartItemsContainer: document.getElementById('cartItemsContainer'),
  cartSubtotal: document.getElementById('cartSubtotal'),
  cartDiscount: document.getElementById('cartDiscount'),
  discountRow: document.getElementById('discountRow'),
  cartTax: document.getElementById('cartTax'),
  cartShipping: document.getElementById('cartShipping'),
  cartGrandTotal: document.getElementById('cartGrandTotal'),
  couponInput: document.getElementById('couponInput'),
  applyCouponBtn: document.getElementById('applyCouponBtn'),
  couponMsg: document.getElementById('couponMsg'),
  checkoutBtn: document.getElementById('checkoutBtn'),

  // Auth
  authModalOverlay: document.getElementById('authModalOverlay'),
  closeAuthModal: document.getElementById('closeAuthModal'),
  userAuthBtn: document.getElementById('userAuthBtn'),
  userAuthLabel: document.getElementById('userAuthLabel'),
  tabLoginBtn: document.getElementById('tabLoginBtn'),
  tabRegisterBtn: document.getElementById('tabRegisterBtn'),
  loginForm: document.getElementById('loginForm'),
  registerForm: document.getElementById('registerForm'),
  loginAlert: document.getElementById('loginAlert'),
  registerAlert: document.getElementById('registerAlert'),
  myOrdersBtn: document.getElementById('myOrdersBtn'),

  // Product Detail Modal
  productModalOverlay: document.getElementById('productModalOverlay'),
  closeProductModal: document.getElementById('closeProductModal'),
  productModalBody: document.getElementById('productModalBody'),

  // Checkout Modal
  checkoutModalOverlay: document.getElementById('checkoutModalOverlay'),
  closeCheckoutModal: document.getElementById('closeCheckoutModal'),
  checkoutForm: document.getElementById('checkoutForm'),
  step1Content: document.getElementById('step1Content'),
  step2Content: document.getElementById('step2Content'),
  step3Content: document.getElementById('step3Content'),
  step1Indicator: document.getElementById('step1Indicator'),
  step2Indicator: document.getElementById('step2Indicator'),
  step3Indicator: document.getElementById('step3Indicator'),
  toStep2Btn: document.getElementById('toStep2Btn'),
  backToStep1Btn: document.getElementById('backToStep1Btn'),
  placeOrderBtn: document.getElementById('placeOrderBtn'),
  finishCheckoutBtn: document.getElementById('finishCheckoutBtn'),
  checkoutPayableTotal: document.getElementById('checkoutPayableTotal'),
  orderReceiptCard: document.getElementById('orderReceiptCard'),

  // Orders History
  ordersModalOverlay: document.getElementById('ordersModalOverlay'),
  closeOrdersModal: document.getElementById('closeOrdersModal'),
  ordersListContainer: document.getElementById('ordersListContainer'),

  // Toast
  toastContainer: document.getElementById('toastContainer')
};

// ==========================================
// 1. INITIALIZATION & LISTENERS
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  initUserSession();
  fetchProducts();
  renderCart();
  setupEventListeners();
});

function setupEventListeners() {
  // Category chip selection
  document.querySelectorAll('.category-chip').forEach(chip => {
    chip.addEventListener('click', (e) => {
      document.querySelectorAll('.category-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      state.activeCategory = chip.dataset.category;
      fetchProducts();
    });
  });

  // Search input debounce
  let searchDebounce;
  DOM.searchInput.addEventListener('input', (e) => {
    const val = e.target.value;
    DOM.clearSearchBtn.classList.toggle('hidden', val.length === 0);
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(() => {
      state.searchQuery = val;
      fetchProducts();
    }, 300);
  });

  DOM.clearSearchBtn.addEventListener('click', () => {
    DOM.searchInput.value = '';
    DOM.clearSearchBtn.classList.add('hidden');
    state.searchQuery = '';
    fetchProducts();
  });

  // Price Range Slider
  DOM.priceRange.addEventListener('input', (e) => {
    state.maxPrice = parseFloat(e.target.value);
    DOM.priceRangeVal.textContent = `$${state.maxPrice}`;
    fetchProducts();
  });

  // Sort Select
  DOM.sortSelect.addEventListener('change', (e) => {
    state.sortBy = e.target.value;
    fetchProducts();
  });

  // Cart Drawer Triggers
  DOM.cartTriggerBtn.addEventListener('click', openCartDrawer);
  DOM.closeCartBtn.addEventListener('click', closeCartDrawer);
  DOM.cartOverlay.addEventListener('click', closeCartDrawer);

  // Apply Coupon
  DOM.applyCouponBtn.addEventListener('click', handleApplyCoupon);

  // Auth Triggers & Tabs
  DOM.userAuthBtn.addEventListener('click', () => {
    if (state.user) {
      openOrdersModal();
    } else {
      openAuthModal();
    }
  });
  DOM.closeAuthModal.addEventListener('click', closeAuthModal);
  DOM.authModalOverlay.addEventListener('click', (e) => {
    if (e.target === DOM.authModalOverlay) closeAuthModal();
  });

  DOM.tabLoginBtn.addEventListener('click', () => {
    DOM.tabLoginBtn.classList.add('active');
    DOM.tabRegisterBtn.classList.remove('active');
    DOM.loginForm.classList.remove('hidden');
    DOM.registerForm.classList.add('hidden');
  });

  DOM.tabRegisterBtn.addEventListener('click', () => {
    DOM.tabRegisterBtn.classList.add('active');
    DOM.tabLoginBtn.classList.remove('active');
    DOM.registerForm.classList.remove('hidden');
    DOM.loginForm.classList.add('hidden');
  });

  DOM.loginForm.addEventListener('submit', handleLogin);
  DOM.registerForm.addEventListener('submit', handleRegister);

  // My Orders Trigger
  DOM.myOrdersBtn.addEventListener('click', openOrdersModal);
  DOM.closeOrdersModal.addEventListener('click', closeOrdersModal);

  // Product Modal Close
  DOM.closeProductModal.addEventListener('click', closeProductModal);
  DOM.productModalOverlay.addEventListener('click', (e) => {
    if (e.target === DOM.productModalOverlay) closeProductModal();
  });

  // Checkout Triggers
  DOM.checkoutBtn.addEventListener('click', () => {
    if (state.cart.length === 0) {
      showToast('Your cart is empty!', 'error');
      return;
    }
    closeCartDrawer();
    openCheckoutModal();
  });

  DOM.closeCheckoutModal.addEventListener('click', closeCheckoutModal);
  DOM.toStep2Btn.addEventListener('click', goToCheckoutStep2);
  DOM.backToStep1Btn.addEventListener('click', goToCheckoutStep1);
  DOM.checkoutForm.addEventListener('submit', handlePlaceOrder);
  DOM.finishCheckoutBtn.addEventListener('click', closeCheckoutModal);

  // Quick Featured button
  document.getElementById('featuredQuickBtn')?.addEventListener('click', () => {
    state.activeCategory = 'all';
    state.sortBy = 'featured';
    DOM.sortSelect.value = 'featured';
    fetchProducts();
    document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
  });

  // Footer Buttons
  document.getElementById('footerCartBtn')?.addEventListener('click', (e) => { e.preventDefault(); openCartDrawer(); });
  document.getElementById('footerAuthBtn')?.addEventListener('click', (e) => { e.preventDefault(); openAuthModal(); });
}

// ==========================================
// 2. PRODUCT CATALOG & API FETCHING
// ==========================================
async function fetchProducts() {
  try {
    DOM.productsGrid.innerHTML = `
      <div class="loading-spinner">
        <i class="fa-solid fa-circle-notch fa-spin"></i> Loading Products...
      </div>
    `;

    const params = new URLSearchParams();
    if (state.activeCategory !== 'all') params.append('category', state.activeCategory);
    if (state.searchQuery) params.append('search', state.searchQuery);
    if (state.maxPrice) params.append('maxPrice', state.maxPrice);
    if (state.sortBy) params.append('sort', state.sortBy);

    const response = await fetch(`/api/products?${params.toString()}`);
    const data = await response.json();

    if (data.success) {
      state.products = data.products;
      DOM.productsCount.textContent = data.count;
      renderProductsGrid(data.products);
    } else {
      DOM.productsGrid.innerHTML = `<p class="text-danger">Failed to load products.</p>`;
    }
  } catch (err) {
    console.error('Fetch error:', err);
    DOM.productsGrid.innerHTML = `<p class="text-danger">Error connecting to server.</p>`;
  }
}

function renderProductsGrid(products) {
  if (!products || products.length === 0) {
    DOM.productsGrid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-muted);">
        <i class="fa-solid fa-box-open" style="font-size: 3rem; margin-bottom: 1rem;"></i>
        <h3>No products found matching your filter</h3>
        <p>Try adjusting your search query or price slider.</p>
      </div>
    `;
    return;
  }

  DOM.productsGrid.innerHTML = products.map(p => `
    <div class="product-card">
      <div class="product-image-wrap">
        <img src="${p.image_url}" alt="${p.name}" loading="lazy">
        ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
        <div class="quick-view-overlay">
          <button class="btn btn-primary btn-sm" onclick="openProductModal(${p.id})">
            <i class="fa-regular fa-eye"></i> Quick View
          </button>
        </div>
      </div>
      <div class="product-info">
        <span class="product-category-tag">${p.category_name || 'Item'}</span>
        <h3 class="product-title">${p.name}</h3>
        <div class="product-rating">
          ${renderStars(p.rating)}
          <span>(${p.review_count})</span>
        </div>
        <div class="product-price-row">
          <div>
            <span class="price-display">$${p.price.toFixed(2)}</span>
            ${p.original_price ? `<span class="old-price">$${p.original_price.toFixed(2)}</span>` : ''}
          </div>
          <button class="add-to-cart-btn" onclick="addToCart(${p.id})" title="Add to Cart">
            <i class="fa-solid fa-plus"></i>
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

function renderStars(rating) {
  let starsHtml = '';
  for (let i = 1; i <= 5; i++) {
    if (i <= Math.floor(rating)) {
      starsHtml += '<i class="fa-solid fa-star"></i>';
    } else if (i - 0.5 <= rating) {
      starsHtml += '<i class="fa-solid fa-star-half-stroke"></i>';
    } else {
      starsHtml += '<i class="fa-regular fa-star"></i>';
    }
  }
  return starsHtml;
}

// ==========================================
// 3. PRODUCT DETAIL MODAL
// ==========================================
async function openProductModal(productId) {
  try {
    DOM.productModalOverlay.classList.add('active');
    DOM.productModalBody.innerHTML = `
      <div class="loading-spinner text-center" style="padding: 3rem;">
        <i class="fa-solid fa-circle-notch fa-spin" style="font-size: 2rem;"></i>
        <p>Loading Product Details...</p>
      </div>
    `;

    const res = await fetch(`/api/products/${productId}`);
    const data = await res.json();

    if (!data.success) {
      DOM.productModalBody.innerHTML = `<p class="text-danger">Product details could not be loaded.</p>`;
      return;
    }

    const { product, reviews } = data;
    state.currentProductDetail = product;

    const gallery = product.gallery && product.gallery.length > 0 ? product.gallery : [product.image_url];
    const specsHtml = Object.entries(product.specs || {}).map(([key, val]) => `
      <tr><td>${key}</td><td>${val}</td></tr>
    `).join('');

    DOM.productModalBody.innerHTML = `
      <div class="product-modal-grid">
        <div class="modal-gallery">
          <img src="${gallery[0]}" alt="${product.name}" class="detail-main-img" id="detailMainImg">
          <div class="detail-gallery">
            ${gallery.map((img, idx) => `
              <img src="${img}" class="thumb-img ${idx === 0 ? 'active' : ''}" onclick="changeDetailImage('${img}', this)">
            `).join('')}
          </div>
        </div>

        <div class="modal-details">
          <span class="product-category-tag">${product.category_name || 'Category'}</span>
          <h2 class="hero-title" style="font-size: 1.8rem; margin-bottom: 0.5rem;">${product.name}</h2>
          
          <div class="product-rating" style="margin-bottom: 1rem;">
            ${renderStars(product.rating)}
            <span>${product.rating} / 5 (${product.review_count} customer reviews)</span>
          </div>

          <div style="font-size: 1.6rem; font-weight: 800; color: var(--accent-primary); margin-bottom: 1rem;">
            $${product.price.toFixed(2)}
            ${product.original_price ? `<span class="old-price" style="font-size: 1.1rem;">$${product.original_price.toFixed(2)}</span>` : ''}
          </div>

          <p style="color: var(--text-muted); font-size: 0.95rem; margin-bottom: 1.5rem;">${product.description}</p>

          ${specsHtml ? `
            <h4 style="font-size: 0.9rem; margin-bottom: 0.5rem;"><i class="fa-solid fa-sliders"></i> Technical Specifications</h4>
            <table class="detail-specs-table">${specsHtml}</table>
          ` : ''}

          <div style="display: flex; gap: 1rem; align-items: center; margin-top: 1.5rem;">
            <div style="display: flex; align-items: center; gap: 0.5rem; background: var(--bg-dark); padding: 0.4rem 0.8rem; border-radius: var(--radius-full); border: 1px solid var(--border-color);">
              <label>Qty:</label>
              <input type="number" id="detailQtyInput" value="1" min="1" max="${product.stock}" style="width: 50px; background: none; border: none; color: #fff; text-align: center; font-weight: 700;">
            </div>
            <button class="btn btn-primary btn-lg" style="flex: 1;" onclick="addDetailToCart(${product.id})">
              <i class="fa-solid fa-bag-shopping"></i> Add To Shopping Cart
            </button>
          </div>

          <!-- Customer Reviews Section -->
          <div style="margin-top: 2rem; border-top: 1px solid var(--border-color); padding-top: 1.5rem;">
            <h3 style="font-size: 1.1rem; margin-bottom: 1rem;"><i class="fa-regular fa-comments"></i> Customer Reviews (${reviews.length})</h3>
            
            <div style="max-height: 200px; overflow-y: auto; margin-bottom: 1.5rem;">
              ${reviews.length === 0 ? '<p style="color: var(--text-muted); font-size: 0.85rem;">No reviews yet. Be the first to leave a review!</p>' : reviews.map(r => `
                <div style="background: var(--bg-dark); padding: 0.75rem; border-radius: var(--radius-sm); margin-bottom: 0.75rem; border: 1px solid var(--border-color);">
                  <div style="display: flex; justify-content: space-between; margin-bottom: 0.3rem;">
                    <strong style="font-size: 0.85rem;">${r.user_name}</strong>
                    <div class="product-rating" style="font-size: 0.75rem;">${renderStars(r.rating)}</div>
                  </div>
                  <p style="font-size: 0.85rem; color: var(--text-muted);">${r.comment}</p>
                </div>
              `).join('')}
            </div>

            <!-- Submit Review Form -->
            <form onsubmit="handleReviewSubmit(event, ${product.id})" style="background: var(--bg-dark); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
              <h4 style="font-size: 0.9rem; margin-bottom: 0.5rem;">Leave a Review</h4>
              <div style="display: flex; gap: 1rem; margin-bottom: 0.5rem;">
                <input type="text" id="revName" placeholder="Your Name" required style="flex: 1; padding: 0.4rem; background: var(--bg-surface); border: 1px solid var(--border-color); color: #fff; border-radius: 4px;">
                <select id="revRating" required style="padding: 0.4rem; background: var(--bg-surface); border: 1px solid var(--border-color); color: #fff; border-radius: 4px;">
                  <option value="5">⭐⭐⭐⭐⭐ (5 Stars)</option>
                  <option value="4">⭐⭐⭐⭐ (4 Stars)</option>
                  <option value="3">⭐⭐⭐ (3 Stars)</option>
                  <option value="2">⭐⭐ (2 Stars)</option>
                  <option value="1">⭐ (1 Star)</option>
                </select>
              </div>
              <textarea id="revComment" placeholder="Write your feedback..." rows="2" style="width: 100%; padding: 0.5rem; background: var(--bg-surface); border: 1px solid var(--border-color); color: #fff; border-radius: 4px; margin-bottom: 0.5rem;"></textarea>
              <button type="submit" class="btn btn-secondary btn-sm">Post Review</button>
            </form>
          </div>

        </div>
      </div>
    `;
  } catch (err) {
    console.error('Product modal error:', err);
  }
}

function changeDetailImage(src, thumbEl) {
  document.getElementById('detailMainImg').src = src;
  document.querySelectorAll('.thumb-img').forEach(t => t.classList.remove('active'));
  thumbEl.classList.add('active');
}

function closeProductModal() {
  DOM.productModalOverlay.classList.remove('active');
}

async function handleReviewSubmit(e, productId) {
  e.preventDefault();
  const name = document.getElementById('revName').value;
  const rating = parseInt(document.getElementById('revRating').value);
  const comment = document.getElementById('revComment').value;

  try {
    const res = await fetch(`/api/products/${productId}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rating, comment, user_name: name })
    });
    const data = await res.json();
    if (data.success) {
      showToast('Review posted successfully!', 'success');
      openProductModal(productId); // reload modal
      fetchProducts(); // reload list rating
    }
  } catch (err) {
    showToast('Failed to post review.', 'error');
  }
}

// ==========================================
// 4. CART & DRAWER MANAGEMENT
// ==========================================
function addToCart(productId, qty = 1) {
  const product = state.products.find(p => p.id === productId) || state.currentProductDetail;
  if (!product) return;

  const existingIndex = state.cart.findIndex(item => item.id === productId);
  if (existingIndex > -1) {
    state.cart[existingIndex].quantity += qty;
  } else {
    state.cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image_url: product.image_url,
      quantity: qty
    });
  }

  saveCart();
  renderCart();
  showToast(`Added ${product.name} to cart!`, 'success');
}

function addDetailToCart(productId) {
  const qty = parseInt(document.getElementById('detailQtyInput').value) || 1;
  addToCart(productId, qty);
  closeProductModal();
  openCartDrawer();
}

function updateCartQty(productId, delta) {
  const item = state.cart.find(i => i.id === productId);
  if (!item) return;

  item.quantity += delta;
  if (item.quantity <= 0) {
    removeFromCart(productId);
  } else {
    saveCart();
    renderCart();
  }
}

function removeFromCart(productId) {
  state.cart = state.cart.filter(i => i.id !== productId);
  saveCart();
  renderCart();
  showToast('Item removed from cart', 'info');
}

function saveCart() {
  localStorage.setItem('alpha_cart', JSON.stringify(state.cart));
}

function renderCart() {
  const totalCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  DOM.cartBadgeCount.textContent = totalCount;
  DOM.cartDrawerCount.textContent = totalCount;

  // Calculate pricing breakdown
  let subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  let discount = 0;
  if (state.coupon && state.coupon.code === 'ALPHA10') {
    discount = Math.round(subtotal * 0.10 * 100) / 100;
  }

  const tax = Math.round((subtotal - discount) * 0.08 * 100) / 100;
  const shipping = subtotal > 150 || subtotal === 0 ? 0 : 15;
  const grandTotal = Math.max(0, subtotal - discount + tax + shipping);

  DOM.cartNavTotal.textContent = `$${grandTotal.toFixed(2)}`;
  DOM.cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
  DOM.cartTax.textContent = `$${tax.toFixed(2)}`;
  DOM.cartShipping.textContent = shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`;
  DOM.cartGrandTotal.textContent = `$${grandTotal.toFixed(2)}`;
  DOM.checkoutPayableTotal.textContent = `$${grandTotal.toFixed(2)}`;

  if (discount > 0) {
    DOM.discountRow.classList.remove('hidden');
    DOM.cartDiscount.textContent = `-$${discount.toFixed(2)}`;
  } else {
    DOM.discountRow.classList.add('hidden');
  }

  // Render Cart Body
  if (state.cart.length === 0) {
    DOM.cartItemsContainer.innerHTML = `
      <div style="text-align: center; padding: 3rem 1rem; color: var(--text-muted);">
        <i class="fa-solid fa-bag-shopping" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
        <h4>Your Shopping Cart is Empty</h4>
        <p style="font-size: 0.85rem; margin-top: 0.5rem;">Explore our catalog and add gadgets to your cart!</p>
      </div>
    `;
  } else {
    DOM.cartItemsContainer.innerHTML = state.cart.map(item => `
      <div class="cart-item">
        <img src="${item.image_url}" alt="${item.name}" class="cart-item-img">
        <div class="cart-item-info">
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-price">$${item.price.toFixed(2)}</div>
          <div class="cart-item-actions">
            <button class="qty-btn" onclick="updateCartQty(${item.id}, -1)">-</button>
            <span style="font-weight: 700; font-size: 0.9rem;">${item.quantity}</span>
            <button class="qty-btn" onclick="updateCartQty(${item.id}, 1)">+</button>
            <button class="remove-item-btn" onclick="removeFromCart(${item.id})"><i class="fa-solid fa-trash-can"></i></button>
          </div>
        </div>
      </div>
    `).join('');
  }
}

function handleApplyCoupon() {
  const code = DOM.couponInput.value.trim().toUpperCase();
  if (code === 'ALPHA10') {
    state.coupon = { code: 'ALPHA10', discountRate: 0.10 };
    DOM.couponMsg.innerHTML = `<span class="text-success"><i class="fa-solid fa-circle-check"></i> Coupon ALPHA10 applied (10% OFF)!</span>`;
    renderCart();
  } else {
    state.coupon = null;
    DOM.couponMsg.innerHTML = `<span class="text-danger"><i class="fa-solid fa-circle-xmark"></i> Invalid coupon code. Try ALPHA10</span>`;
    renderCart();
  }
}

function openCartDrawer() {
  DOM.cartOverlay.classList.add('active');
  DOM.cartDrawer.classList.add('active');
}
function closeCartDrawer() {
  DOM.cartOverlay.classList.remove('active');
  DOM.cartDrawer.classList.remove('active');
}

// ==========================================
// 5. AUTHENTICATION & USER SESSION
// ==========================================
function initUserSession() {
  if (state.user) {
    DOM.userAuthLabel.textContent = state.user.name;
    DOM.myOrdersBtn.classList.remove('hidden');
    // Fill checkout email
    const shipEmail = document.getElementById('shipEmail');
    const shipName = document.getElementById('shipFullName');
    if (shipEmail) shipEmail.value = state.user.email;
    if (shipName) shipName.value = state.user.name;
  } else {
    DOM.userAuthLabel.textContent = 'Sign In';
    DOM.myOrdersBtn.classList.add('hidden');
  }
}

function openAuthModal() { DOM.authModalOverlay.classList.add('active'); }
function closeAuthModal() { DOM.authModalOverlay.classList.remove('active'); }

async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();

    if (data.success) {
      state.token = data.token;
      state.user = data.user;
      localStorage.setItem('alpha_token', data.token);
      localStorage.setItem('alpha_user', JSON.stringify(data.user));

      initUserSession();
      closeAuthModal();
      showToast(`Welcome back, ${data.user.name}!`, 'success');
    } else {
      DOM.loginAlert.innerHTML = `<span class="text-danger">${data.message}</span>`;
    }
  } catch (err) {
    DOM.loginAlert.innerHTML = `<span class="text-danger">Network error during login.</span>`;
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById('regName').value;
  const email = document.getElementById('regEmail').value;
  const password = document.getElementById('regPassword').value;

  try {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    const data = await res.json();

    if (data.success) {
      state.token = data.token;
      state.user = data.user;
      localStorage.setItem('alpha_token', data.token);
      localStorage.setItem('alpha_user', JSON.stringify(data.user));

      initUserSession();
      closeAuthModal();
      showToast(`Account created! Welcome ${data.user.name}.`, 'success');
    } else {
      DOM.registerAlert.innerHTML = `<span class="text-danger">${data.message}</span>`;
    }
  } catch (err) {
    DOM.registerAlert.innerHTML = `<span class="text-danger">Network error during registration.</span>`;
  }
}

// ==========================================
// 6. MULTI-STEP CHECKOUT & ORDER PROCESSING
// ==========================================
function openCheckoutModal() {
  state.checkoutStep = 1;
  DOM.step1Content.classList.remove('hidden');
  DOM.step2Content.classList.add('hidden');
  DOM.step3Content.classList.add('hidden');

  DOM.step1Indicator.classList.add('active');
  DOM.step2Indicator.classList.remove('active');
  DOM.step3Indicator.classList.remove('active');

  DOM.checkoutModalOverlay.classList.add('active');
}

function closeCheckoutModal() {
  DOM.checkoutModalOverlay.classList.remove('active');
}

function goToCheckoutStep2() {
  const name = document.getElementById('shipFullName').value;
  const email = document.getElementById('shipEmail').value;
  const address = document.getElementById('shipAddress').value;
  const city = document.getElementById('shipCity').value;
  const postal = document.getElementById('shipPostal').value;

  if (!name || !email || !address || !city || !postal) {
    showToast('Please fill in all shipping fields.', 'error');
    return;
  }

  DOM.step1Content.classList.add('hidden');
  DOM.step2Content.classList.remove('hidden');
  DOM.step2Indicator.classList.add('active');
}

function goToCheckoutStep1() {
  DOM.step2Content.classList.add('hidden');
  DOM.step1Content.classList.remove('hidden');
  DOM.step2Indicator.classList.remove('active');
}

async function handlePlaceOrder(e) {
  e.preventDefault();

  const shippingAddress = {
    fullName: document.getElementById('shipFullName').value,
    email: document.getElementById('shipEmail').value,
    addressLine: document.getElementById('shipAddress').value,
    city: document.getElementById('shipCity').value,
    postalCode: document.getElementById('shipPostal').value
  };

  const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;

  DOM.placeOrderBtn.disabled = true;
  DOM.placeOrderBtn.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i> Processing Order...`;

  try {
    const headers = { 'Content-Type': 'application/json' };
    if (state.token) headers['Authorization'] = `Bearer ${state.token}`;

    const res = await fetch('/api/orders', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        items: state.cart,
        shippingAddress,
        paymentMethod,
        couponCode: state.coupon ? state.coupon.code : null
      })
    });

    const data = await res.json();
    DOM.placeOrderBtn.disabled = false;
    DOM.placeOrderBtn.innerHTML = `<i class="fa-solid fa-lock"></i> Place Order Now`;

    if (data.success) {
      // Clear cart
      state.cart = [];
      saveCart();
      renderCart();

      // Show Confirmation Step
      DOM.step2Content.classList.add('hidden');
      DOM.step3Content.classList.remove('hidden');
      DOM.step3Indicator.classList.add('active');

      const o = data.order;
      DOM.orderReceiptCard.innerHTML = `
        <div style="background: var(--bg-dark); padding: 1.25rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); text-align: left; font-size: 0.9rem;">
          <div style="display: flex; justify-content: space-between; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem; margin-bottom: 0.75rem;">
            <span>Order Reference: <strong style="color: var(--accent-primary);">${o.orderNumber}</strong></span>
            <span>Status: <strong class="text-success">${o.status}</strong></span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 0.4rem;">
            <span>Total Items: <strong>${o.itemsCount}</strong></span>
            <span>Total Paid: <strong style="font-size: 1.1rem; color: var(--accent-emerald);">$${o.totalAmount.toFixed(2)}</strong></span>
          </div>
          <p style="color: var(--text-muted); font-size: 0.8rem; margin-top: 0.5rem;">A receipt notification has been dispatched to <strong>${shippingAddress.email}</strong>.</p>
        </div>
      `;

      showToast(`Order ${o.orderNumber} confirmed!`, 'success');
    } else {
      showToast(data.message || 'Order creation failed.', 'error');
    }
  } catch (err) {
    DOM.placeOrderBtn.disabled = false;
    DOM.placeOrderBtn.innerHTML = `<i class="fa-solid fa-lock"></i> Place Order Now`;
    showToast('Server error placing order.', 'error');
  }
}

// ==========================================
// 7. ORDER HISTORY DASHBOARD
// ==========================================
async function openOrdersModal() {
  if (!state.token) {
    openAuthModal();
    return;
  }

  DOM.ordersModalOverlay.classList.add('active');
  DOM.ordersListContainer.innerHTML = `
    <div class="loading-spinner text-center" style="padding: 2rem;">
      <i class="fa-solid fa-circle-notch fa-spin"></i> Fetching your orders...
    </div>
  `;

  try {
    const res = await fetch('/api/orders', {
      headers: { 'Authorization': `Bearer ${state.token}` }
    });
    const data = await res.json();

    if (data.success) {
      if (data.orders.length === 0) {
        DOM.ordersListContainer.innerHTML = `
          <div style="text-align: center; padding: 2.5rem; color: var(--text-muted);">
            <i class="fa-solid fa-box-open" style="font-size: 2.5rem; margin-bottom: 0.8rem;"></i>
            <p>You have not placed any orders yet.</p>
          </div>
        `;
        return;
      }

      DOM.ordersListContainer.innerHTML = data.orders.map(o => `
        <div style="background: var(--bg-dark); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1.25rem; margin-bottom: 1.25rem;">
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem; margin-bottom: 0.75rem;">
            <div>
              <strong style="color: var(--accent-primary); font-size: 1.05rem;">${o.order_number}</strong>
              <div style="font-size: 0.75rem; color: var(--text-muted);">${new Date(o.created_at).toLocaleDateString()} at ${new Date(o.created_at).toLocaleTimeString()}</div>
            </div>
            <div>
              <span class="btn btn-sm btn-glass" style="color: var(--accent-emerald); font-weight: 700;">${o.status}</span>
            </div>
          </div>

          <div style="margin-bottom: 0.75rem;">
            ${o.items.map(item => `
              <div style="display: flex; align-items: center; justify-content: space-between; font-size: 0.85rem; margin-bottom: 0.4rem;">
                <div style="display: flex; align-items: center; gap: 0.6rem;">
                  <img src="${item.image_url}" style="width: 32px; height: 32px; object-fit: cover; border-radius: 4px;">
                  <span>${item.product_name} × ${item.quantity}</span>
                </div>
                <strong>$${(item.price * item.quantity).toFixed(2)}</strong>
              </div>
            `).join('')}
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px dashed var(--border-color); padding-top: 0.6rem; font-size: 0.95rem;">
            <span style="color: var(--text-muted);">Payment via ${o.payment_method}</span>
            <strong>Total: <span style="color: var(--accent-emerald);">$${o.total_amount.toFixed(2)}</span></strong>
          </div>
        </div>
      `).join('');
    } else {
      DOM.ordersListContainer.innerHTML = `<p class="text-danger">Failed to fetch order history.</p>`;
    }
  } catch (err) {
    DOM.ordersListContainer.innerHTML = `<p class="text-danger">Error connecting to server.</p>`;
  }
}

function closeOrdersModal() {
  DOM.ordersModalOverlay.classList.remove('active');
}

// ==========================================
// 8. TOAST NOTIFICATION HELPER
// ==========================================
function showToast(message, type = 'info') {
  const icon = type === 'success' ? 'fa-circle-check text-success' : type === 'error' ? 'fa-circle-xmark text-danger' : 'fa-circle-info';
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
  DOM.toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}
