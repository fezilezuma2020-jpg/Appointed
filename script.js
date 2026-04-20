/* ============================================
   APPOINTED - JavaScript
   ============================================ */

// ─── Scroll Reveal Animation ──────────────────
function initScrollReveal() {
  const elements = document.querySelectorAll('.scroll-reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, index * 100);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '-50px' });

  elements.forEach(el => observer.observe(el));
}

// ─── Mobile Navigation ────────────────────────
function initMobileNav() {
  const toggle = document.querySelector('.nav-mobile-toggle');
  const links = document.querySelector('.navbar-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      links.classList.toggle('active');
      toggle.textContent = links.classList.contains('active') ? '✕' : '☰';
    });
    links.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        links.classList.remove('active');
        toggle.textContent = '☰';
      });
    });
  }
}

// ─── Waitlist Form ────────────────────────────
function initWaitlist() {
  const form = document.getElementById('waitlist-form');
  const success = document.getElementById('waitlist-success');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      form.style.display = 'none';
      if (success) success.classList.add('show');
    });
  }
}

// ─── Shopping Cart ────────────────────────────
let cart = [];

function openCart() {
  document.getElementById('cart-overlay')?.classList.add('open');
  document.getElementById('cart-drawer')?.classList.add('open');
  document.body.style.overflow = 'hidden';
  showCartView();
}

function closeCart() {
  document.getElementById('cart-overlay')?.classList.remove('open');
  document.getElementById('cart-drawer')?.classList.remove('open');
  document.body.style.overflow = '';
}

function addToCart(id, name, price, size) {
  const existing = cart.find(item => item.id === id && item.size === size);
  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ id, name, price: parseFloat(price), size, quantity: 1 });
  }
  updateCartBadge();
  openCart();
}

function updateQuantity(id, size, delta) {
  const item = cart.find(i => i.id === id && i.size === size);
  if (item) {
    item.quantity += delta;
    if (item.quantity <= 0) {
      cart = cart.filter(i => !(i.id === id && i.size === size));
    }
  }
  renderCart();
  updateCartBadge();
}

function removeFromCart(id, size) {
  cart = cart.filter(i => !(i.id === id && i.size === size));
  renderCart();
  updateCartBadge();
}

function getCartTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function getCartCount() {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

function updateCartBadge() {
  const badges = document.querySelectorAll('.cart-count-badge');
  const count = getCartCount();
  badges.forEach(badge => {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  });
}

function showCartView() {
  const cartView = document.getElementById('cart-view');
  const checkoutView = document.getElementById('checkout-view');
  const successView = document.getElementById('success-view');
  if (cartView) cartView.style.display = 'block';
  if (checkoutView) checkoutView.style.display = 'none';
  if (successView) successView.style.display = 'none';
  document.querySelector('.cart-header h2').textContent = '🛒 Your Cart';
  renderCart();
}

function showCheckoutView() {
  document.getElementById('cart-view').style.display = 'none';
  document.getElementById('checkout-view').style.display = 'block';
  document.getElementById('success-view').style.display = 'none';
  document.querySelector('.cart-header h2').textContent = '💳 Checkout';
  document.getElementById('checkout-total').textContent = '$' + getCartTotal().toFixed(2);
  document.getElementById('checkout-btn-total').textContent = 'Place Order - $' + getCartTotal().toFixed(2);
}

function showSuccessView() {
  document.getElementById('cart-view').style.display = 'none';
  document.getElementById('checkout-view').style.display = 'none';
  document.getElementById('success-view').style.display = 'block';
  document.querySelector('.cart-header h2').textContent = 'Order Placed!';
  cart = [];
  updateCartBadge();
}

function renderCart() {
  const body = document.getElementById('cart-items');
  const footer = document.getElementById('cart-footer');
  if (!body) return;

  if (cart.length === 0) {
    body.innerHTML = '<div class="cart-empty"><div class="emoji">🛒</div><p>Your cart is empty</p><button class="btn btn-outline btn-sm" style="margin-top:16px" onclick="closeCart()">Continue Shopping</button></div>';
    if (footer) footer.style.display = 'none';
    return;
  }

  if (footer) footer.style.display = 'block';

  let html = '';
  cart.forEach(item => {
    html += `<div class="cart-item">
      <div class="cart-item-img">👕</div>
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        ${item.size ? `<p class="size">Size: ${item.size}</p>` : ''}
        <p class="price">$${item.price.toFixed(2)}</p>
        <div class="cart-item-qty">
          <button class="qty-btn" onclick="updateQuantity('${item.id}','${item.size}',-1)">−</button>
          <span>${item.quantity}</span>
          <button class="qty-btn" onclick="updateQuantity('${item.id}','${item.size}',1)">+</button>
          <button class="cart-item-remove" onclick="removeFromCart('${item.id}','${item.size}')">🗑</button>
        </div>
      </div>
    </div>`;
  });
  body.innerHTML = html;

  document.getElementById('cart-subtotal').textContent = '$' + getCartTotal().toFixed(2);
  document.getElementById('cart-total').textContent = '$' + getCartTotal().toFixed(2);
}

// ─── Shop Filter ──────────────────────────────
function filterProducts(category) {
  document.querySelectorAll('.filter-tab').forEach(tab => tab.classList.remove('active'));
  event.target.classList.add('active');

  document.querySelectorAll('.shop-product-card').forEach(card => {
    if (category === 'all' || card.dataset.category === category) {
      card.style.display = 'block';
    } else {
      card.style.display = 'none';
    }
  });
}

// ─── Size Selector ────────────────────────────
function selectSize(btn, productId) {
  btn.closest('.size-selector').querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const addBtn = btn.closest('.product-info').querySelector('.add-to-cart-btn');
  if (addBtn) addBtn.dataset.size = btn.textContent;
}

// ─── Checkout Form ────────────────────────────
function initCheckout() {
  const form = document.getElementById('checkout-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      showSuccessView();
    });
  }
}

// ─── Initialize ───────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initScrollReveal();
  initMobileNav();
  initWaitlist();
  initCheckout();
  updateCartBadge();
});
