/**
 * Stratos Theme - Application JS
 * Vanilla JS implementation for theme interactions
 */

document.addEventListener('DOMContentLoaded', () => {
  console.log('Stratos Theme initialized');

  initAnimations();
  initCartDrawer();
  initProductForms();
});

// Helper for selecting elements
const select = (selector, scope = document) => scope.querySelector(selector);
const selectAll = (selector, scope = document) => [...scope.querySelectorAll(selector)];

// Animation Observer
const observerOptions = {
  root: null,
  rootMargin: '0px',
  threshold: 0.1
};

const observer = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      // observer.unobserve(entry.target); // Optional: keep observing or not
    }
  });
}, observerOptions);

function initAnimations() {
  const animatedElements = selectAll('[data-animate]');
  animatedElements.forEach(el => observer.observe(el));
}

// --- Cart Drawer Logic ---

function openCart() {
  const drawer = document.getElementById('CartDrawer');
  if (drawer) {
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
  }
}

function closeCart() {
  const drawer = document.getElementById('CartDrawer');
  if (drawer) {
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
}

// Expose to global scope for inline onclick handlers
window.openCart = openCart;
window.closeCart = closeCart;

async function updateCartDrawer() {
  try {
    const res = await fetch('/?section_id=cart-drawer');
    const text = await res.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(text, 'text/html');

    // Replace the drawer content
    const newDrawer = doc.querySelector('#CartDrawer');
    const oldDrawer = document.querySelector('#CartDrawer');

    if (newDrawer && oldDrawer) {
      oldDrawer.innerHTML = newDrawer.innerHTML;
    }
  } catch (e) {
    console.error('Error updating cart drawer:', e);
  }
}

function initCartDrawer() {
  // Bind Header Cart Icon
  const cartIcon = select('a[href="/cart"]');
  if (cartIcon) {
    cartIcon.addEventListener('click', (e) => {
      e.preventDefault();
      openCart();
    });
  }
}

// Add to Cart Hijack
function initProductForms() {
  document.addEventListener('submit', async (e) => {
    if (e.target.matches('form[action*="/cart/add"]')) {
      e.preventDefault();

      const submitBtn = e.target.querySelector('[type="submit"]');
      const originalText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Adding...';
      }

      const formData = new FormData(e.target);

      try {
        await fetch(window.Shopify.routes.root + 'cart/add.js', {
          method: 'POST',
          body: formData
        });

        await updateCartDrawer();
        openCart();

      } catch (err) {
        console.error(err);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }
      }
    }
  });
}

// Update Quantity
async function updateQuantity(line, quantity) {
  if (quantity < 0) return;

  try {
    const body = JSON.stringify({
      line: line,
      quantity: quantity
    });

    await fetch(window.Shopify.routes.root + 'cart/change.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body
    });

    await updateCartDrawer();

  } catch (err) {
    console.error(err);
  }
}
window.updateQuantity = updateQuantity;
