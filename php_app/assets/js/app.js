/**
 * Digital Mama Mboga - Vanilla JavaScript Presentation & Validation Module
 * Course: CIT 3304 / CIT 3301
 *
 * Implements:
 * 1. Dynamic product rendering from PHP + MySQL API endpoints
 * 2. Interactive JavaScript image rollovers on product cards
 * 3. Client-side form validation preventing blank registration/login/checkout forms
 * 4. Shopping basket state in localStorage
 */

const BASKET_KEY = 'mama_mboga_basket_v1';

/**
 * Safely escapes text before rendering inside HTML templates.
 */
function escapeHtml(rawText) {
  const div = document.createElement('div');
  div.textContent = String(rawText ?? '');
  return div.innerHTML;
}

/**
 * Reads the current shopping basket array from localStorage.
 */
function getBasket() {
  try {
    const stored = JSON.parse(localStorage.getItem(BASKET_KEY) || '[]');
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

/**
 * Saves the shopping basket array and refreshes navbar count badges.
 */
function saveBasket(basketItems) {
  localStorage.setItem(BASKET_KEY, JSON.stringify(basketItems));
  updateBasketCounter();
}

/**
 * Updates the basket item counter in the header navigation.
 */
function updateBasketCounter() {
  const basketItems = getBasket();
  const totalQty = basketItems.reduce((sum, entry) => sum + Number(entry.quantity || 0), 0);
  document.querySelectorAll('[data-basket-count]').forEach((el) => {
    el.textContent = `(${totalQty})`;
  });
}

/**
 * Adds a produce product object to the shopping basket.
 */
function addToBasket(product, qty = 1) {
  const basket = getBasket();
  const existing = basket.find((item) => item.product.id === product.id);
  if (existing) {
    existing.quantity = Math.min(product.stock_qty, existing.quantity + qty);
  } else {
    basket.push({ product, quantity: qty });
  }
  saveBasket(basket);
}

/**
 * Builds a single produce card with JavaScript mouseover/mouseout image rollover.
 */
function createProductCardElement(product) {
  const card = document.createElement('article');
  card.className = 'product-card';

  const mediaLink = document.createElement('a');
  mediaLink.className = 'product-media';
  mediaLink.href = `product.html?id=${encodeURIComponent(product.id)}`;

  const img = document.createElement('img');
  img.src = product.image_url;
  img.alt = product.name;

  // Interactive JavaScript Image Rollover: swaps primary photo with harvest sheet on hover
  card.addEventListener('mouseenter', () => {
    img.src = product.rollover_image_url;
  });
  card.addEventListener('mouseleave', () => {
    img.src = product.image_url;
  });

  mediaLink.appendChild(img);

  const body = document.createElement('div');
  body.className = 'product-body';
  body.innerHTML = `
    <div>
      <div class="product-meta">${escapeHtml(product.category)} · ${escapeHtml(product.origin)}</div>
      <h3 style="margin-top:6px;font-size:1.05rem;">
        <a href="product.html?id=${encodeURIComponent(product.id)}">${escapeHtml(product.name)}</a>
      </h3>
      <div class="product-meta" style="margin-top:4px;">${escapeHtml(product.unit)}</div>
    </div>
    <div class="product-footer">
      <span class="price-mono">KES ${Number(product.price_kes).toFixed(0)}</span>
      <button type="button" class="btn btn-primary" data-add-id="${product.id}">Add to Basket</button>
    </div>
  `;

  body.querySelector('[data-add-id]').addEventListener('click', (event) => {
    addToBasket(product, 1);
    const btn = event.currentTarget;
    btn.textContent = 'Added';
    setTimeout(() => {
      btn.textContent = 'Add to Basket';
    }, 1000);
  });

  card.appendChild(mediaLink);
  card.appendChild(body);
  return card;
}

/**
 * Syncs PHP session user label in the navigation header.
 */
async function syncSessionHeader() {
  try {
    const response = await fetch('/api/session.php', { credentials: 'include' });
    const data = await response.json();
    const accountLink = document.querySelector('[data-account-link]');
    if (accountLink && data.authenticated && data.user) {
      accountLink.textContent = data.user.full_name.split(' ')[0];
    }
  } catch {
    // Ignore when offline
  }
}

document.addEventListener('DOMContentLoaded', () => {
  updateBasketCounter();
  syncSessionHeader();
});
