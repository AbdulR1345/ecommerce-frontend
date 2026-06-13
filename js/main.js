(function () {
  'use strict';

  /* ---- Theme Toggle ---- */
  const themeToggle = document.querySelector('.theme-toggle');
  const html = document.documentElement;

  function setTheme(theme) {
    if (theme === 'dark') {
      html.setAttribute('data-theme', 'dark');
    } else {
      html.removeAttribute('data-theme');
    }
    localStorage.setItem('ekart-theme', theme);
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      const isDark = html.getAttribute('data-theme') === 'dark';
      setTheme(isDark ? 'light' : 'dark');
    });
  }

  /* ---- Mobile Menu ---- */
  const menuBtn = document.querySelector('.mobile-menu-btn');
  const nav = document.querySelector('.nav');

  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      nav.classList.toggle('nav--open');
      menuBtn.classList.toggle('is-active');
    });

    nav.querySelectorAll('.nav__link').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('nav--open');
        menuBtn.classList.remove('is-active');
      });
    });
  }

  /* ---- Toast ---- */
  function showToast(message) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast toast--success';
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(function () {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(40px)';
      setTimeout(function () {
        toast.remove();
      }, 300);
    }, 3000);
  }

  /* ---- Scroll to Top ---- */
  const scrollTopBtn = document.querySelector('.scroll-top');

  if (scrollTopBtn) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 400) {
        scrollTopBtn.classList.add('scroll-top--visible');
      } else {
        scrollTopBtn.classList.remove('scroll-top--visible');
      }
    });

    scrollTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---- Wishlist ---- */
  document.querySelectorAll('.wishlist-btn').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      btn.classList.toggle('wishlist-btn--active');
      btn.textContent = btn.classList.contains('wishlist-btn--active') ? '♥' : '♡';
      showToast(btn.classList.contains('wishlist-btn--active') ? 'Added to wishlist!' : 'Removed from wishlist');
    });
  });

  /* ---- Product Filter & Search & Sort ---- */
  const productGrid = document.querySelector('.product-grid');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const searchInput = document.querySelector('.search-input');
  const sortSelect = document.querySelector('.sort-select');
  const emptyState = document.querySelector('.empty-state');
  const productCount = document.querySelector('.section-header__subtitle');

  let activeCategory = 'all';

  function getProductCards() {
    return productGrid ? Array.from(productGrid.querySelectorAll('.product-card')) : [];
  }

  function updateProductVisibility() {
    if (!productGrid) return;

    const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
    let visibleCount = 0;

    getProductCards().forEach(function (card) {
      const category = (card.dataset.category || '').toLowerCase();
      const name = (card.dataset.name || card.textContent).toLowerCase();
      const matchCategory = activeCategory === 'all' || category === activeCategory;
      const matchSearch = !query || name.includes(query);

      if (matchCategory && matchSearch) {
        card.classList.remove('product-card--hidden');
        visibleCount++;
      } else {
        card.classList.add('product-card--hidden');
      }
    });

    if (emptyState) {
      emptyState.hidden = visibleCount > 0;
    }

    if (productCount) {
      productCount.textContent = 'Showing ' + visibleCount + ' premium item' + (visibleCount !== 1 ? 's' : '');
    }
  }

  if (filterBtns.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterBtns.forEach(function (b) {
          b.classList.remove('filter-btn--active');
        });
        btn.classList.add('filter-btn--active');
        activeCategory = btn.textContent.trim().toLowerCase();
        updateProductVisibility();
      });
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', updateProductVisibility);
  }

  if (sortSelect && productGrid) {
    sortSelect.addEventListener('change', function () {
      const cards = getProductCards();
      const value = sortSelect.value;

      cards.sort(function (a, b) {
        const priceA = parseFloat(a.dataset.price) || 0;
        const priceB = parseFloat(b.dataset.price) || 0;
        const nameA = (a.dataset.name || '').toLowerCase();
        const nameB = (b.dataset.name || '').toLowerCase();

        if (value === 'price-asc') return priceA - priceB;
        if (value === 'price-desc') return priceB - priceA;
        if (value === 'name') return nameA.localeCompare(nameB);
        return 0;
      });

      cards.forEach(function (card) {
        productGrid.appendChild(card);
      });
    });
  }

  /* ---- Quick Add / Add to Cart ---- */
  document.querySelectorAll('[data-add-to-cart]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      if (btn.tagName === 'A') e.preventDefault();
      showToast('Product added to cart!');
      updateCartBadge(1);
    });
  });

  function updateCartBadge(increment) {
    const badge = document.querySelector('[data-cart-count]');
    if (badge) {
      let count = parseInt(badge.textContent, 10) || 0;
      count += increment;
      badge.textContent = Math.max(0, count);
    }
  }

  /* ---- Quantity Selectors ---- */
  document.querySelectorAll('.quantity-selector').forEach(function (selector) {
    const minus = selector.querySelector('.quantity-selector__btn:first-child');
    const plus = selector.querySelector('.quantity-selector__btn:last-child');
    const input = selector.querySelector('.quantity-selector__input');

    if (!minus || !plus || !input) return;

    minus.addEventListener('click', function () {
      let val = parseInt(input.value, 10) || 1;
      if (val > 1) {
        input.value = val - 1;
        selector.dispatchEvent(new Event('quantity-change'));
      }
    });

    plus.addEventListener('click', function () {
      let val = parseInt(input.value, 10) || 1;
      if (val < 99) {
        input.value = val + 1;
        selector.dispatchEvent(new Event('quantity-change'));
      }
    });
  });

  /* ---- Option Buttons (Size, etc.) ---- */
  document.querySelectorAll('.option-group__choices').forEach(function (group) {
    group.querySelectorAll('.option-btn, .color-swatch').forEach(function (option) {
      option.addEventListener('click', function () {
        group.querySelectorAll('.option-btn, .color-swatch').forEach(function (o) {
          o.classList.remove('option-btn--active', 'color-swatch--active');
        });
        option.classList.add(option.classList.contains('color-swatch') ? 'color-swatch--active' : 'option-btn--active');
      });
    });
  });

  /* ---- Product Gallery Thumbs ---- */
  const mainImage = document.querySelector('.product-detail__main-image');
  const thumbs = document.querySelectorAll('.product-detail__thumb');

  if (mainImage && thumbs.length) {
    thumbs.forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        mainImage.src = thumb.src.replace('w=150', 'w=600').replace('h=150', 'h=600');
        thumbs.forEach(function (t) {
          t.classList.remove('product-detail__thumb--active');
        });
        thumb.classList.add('product-detail__thumb--active');
      });
    });
  }

  /* ---- Cart: Remove Items & Update Totals ---- */
  const cartItems = document.querySelector('.cart-items');
  const subtotalEl = document.querySelector('[data-subtotal]');
  const taxEl = document.querySelector('[data-tax]');
  const totalEl = document.querySelector('[data-total]');
  const itemCountEl = document.querySelector('[data-item-count]');
  let discountPercent = 0;

  function parsePrice(text) {
    return parseFloat(String(text).replace(/[^\d.]/g, '')) || 0;
  }

  function formatPrice(num) {
    return '₹' + num.toFixed(2);
  }

  function recalculateCart() {
    if (!cartItems) return;

    const items = cartItems.querySelectorAll('.cart-item');
    let subtotal = 0;
    let count = 0;

    items.forEach(function (item) {
      const price = parsePrice(item.querySelector('.cart-item__price')?.textContent);
      const qty = parseInt(item.querySelector('.quantity-selector__input')?.value, 10) || 1;
      const lineTotal = price * qty;
      subtotal += lineTotal;
      count += qty;

      const totalCell = item.querySelector('.cart-item__total');
      if (totalCell) totalCell.textContent = formatPrice(lineTotal);
    });

    const discount = subtotal * (discountPercent / 100);
    const afterDiscount = subtotal - discount;
    const tax = afterDiscount * 0.08;
    const total = afterDiscount + tax;

    if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal);
    if (taxEl) taxEl.textContent = formatPrice(tax);
    if (totalEl) totalEl.textContent = formatPrice(total);
    if (itemCountEl) itemCountEl.textContent = count + ' item' + (count !== 1 ? 's' : '');

    const badge = document.querySelector('[data-cart-count]');
    if (badge) badge.textContent = count;
  }

  if (cartItems) {
    cartItems.querySelectorAll('.cart-item').forEach(function (item) {
      const qtySelector = item.querySelector('.quantity-selector');
      if (qtySelector) {
        qtySelector.addEventListener('quantity-change', recalculateCart);
      }

      const removeBtn = item.querySelector('.cart-item__remove');
      if (removeBtn) {
        removeBtn.addEventListener('click', function () {
          item.classList.add('cart-item--removing');
          setTimeout(function () {
            item.remove();
            recalculateCart();
            showToast('Item removed from cart');
          }, 300);
        });
      }
    });

    recalculateCart();
  }

  /* ---- Promo Code ---- */
  const promoBtn = document.querySelector('[data-apply-promo]');
  const promoInput = document.querySelector('.promo-code__input');

  if (promoBtn && promoInput) {
    promoBtn.addEventListener('click', function () {
      const code = promoInput.value.trim().toUpperCase();
      if (code === 'SAVE10') {
        discountPercent = 10;
        recalculateCart();
        showToast('Promo applied! 10% discount');
        promoInput.disabled = true;
        promoBtn.disabled = true;
        promoBtn.textContent = 'Applied';
      } else if (code) {
        showToast('Invalid promo code. Try SAVE10');
      }
    });
  }

  /* ---- Payment Option Selection ---- */
  document.querySelectorAll('.payment-option').forEach(function (option) {
    option.addEventListener('click', function () {
      document.querySelectorAll('.payment-option').forEach(function (o) {
        o.classList.remove('payment-option--selected');
      });
      option.classList.add('payment-option--selected');
      option.querySelector('input[type="radio"]').checked = true;
    });
  });

  /* ---- Place Order Modal ---- */
  const placeOrderBtn = document.querySelector('[data-place-order]');
  const modalOverlay = document.querySelector('.modal-overlay');
  const modalClose = document.querySelector('[data-modal-close]');

  if (placeOrderBtn && modalOverlay) {
    placeOrderBtn.addEventListener('click', function () {
      modalOverlay.classList.add('modal-overlay--open');
    });
  }

  if (modalClose && modalOverlay) {
    modalClose.addEventListener('click', function () {
      modalOverlay.classList.remove('modal-overlay--open');
    });

    modalOverlay.addEventListener('click', function (e) {
      if (e.target === modalOverlay) {
        modalOverlay.classList.remove('modal-overlay--open');
      }
    });
  }

  /* ---- Newsletter ---- */
  const newsletterForm = document.querySelector('.newsletter__form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', function (e) {
      e.preventDefault();
      showToast('Thanks for subscribing!');
      newsletterForm.reset();
    });
  }
})();
