$(document).ready(function () {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  const updateCartCount = () => {
    $('#cart-count').text(cart.length);
  };

  const saveCart = () => {
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
  };

  const fetchProducts = (callback) => {
    $.getJSON("products.json", callback);
  };

  const renderProducts = (products) => {
    const container = $('#product-container');
    if (!container.length) return;

    container.empty();
    products.forEach(product => {
      container.append(`
        <div class="col-md-6 col-lg-4 mb-4 product-card" data-id="${product.id}">
          <div class="card h-100">
            <img src="${product.image}" alt="${product.name}" class="card-img-top product-image" style="cursor:pointer;">
            <div class="card-body d-flex flex-column">
              <h5 class="card-title">${product.name}</h5>
              <p class="card-text text-secondary fw-bold">₹${product.price.toFixed(2)}</p>
              <div class="mt-auto">
                <button class="btn btn-primary btn-add">Add to Cart</button>
                <button class="btn btn-outline-danger btn-remove">Remove</button>
              </div>
            </div>
          </div>
        </div>
      `);
    });

    // Events
    $('.btn-add').click(function () {
      const id = $(this).closest('.product-card').data('id');
      const product = products.find(p => p.id === id);
      cart.push(product);
      saveCart();
    });

    $('.btn-remove').click(function () {
      $(this).closest('.product-card').fadeOut(400, function () {
        $(this).remove();
      });
    });

    $('.product-image').click(function () {
      const card = $(this).closest('.product-card');
      const id = card.data('id');
      const product = products.find(p => p.id === id);

      $('#modalProductTitle').text(product.name);
      $('#modalProductPrice').text(`₹${product.price.toFixed(2)}`);
      $('#modalProductImage').attr({ src: product.image, alt: product.name });
      $('#modalProductDescription').text(product.description);

      new bootstrap.Modal('#productModal').show();
    });

    $('#search-bar').on('input', function () {
      const query = $(this).val().toLowerCase();
      $('.product-card').each(function () {
        const name = $(this).find('.card-title').text().toLowerCase();
        $(this).toggle(name.includes(query));
      });
    });
  };

  const renderCart = () => {
    const container = $('#cart-items');
    const summary = $('#cart-summary');
    if (!container.length) return;

    container.empty();
    if (cart.length === 0) {
      container.html("<p>Your cart is empty.</p>");
      summary.hide();
      return;
    }

    let total = 0;
    cart.forEach((item, i) => {
      total += item.price;
      container.append(`
        <div class="col-md-6 col-lg-4 mb-4">
          <div class="card h-100">
            <img src="${item.image}" class="card-img-top" alt="${item.name}">
            <div class="card-body">
              <h5 class="card-title">${item.name}</h5>
              <p class="card-text text-secondary fw-bold">₹${item.price.toFixed(2)}</p>
              <button class="btn btn-danger btn-remove-from-cart" data-index="${i}">Remove</button>
            </div>
          </div>
        </div>
      `);
    });

    $('#cart-total').text(total.toFixed(2));

    $('.btn-remove-from-cart').click(function () {
      const index = $(this).data('index');
      cart.splice(index, 1);
      saveCart();
      renderCart();
    });
  };

  const renderCheckoutCart = () => {
    const container = $('#checkout-cart');
    if (!container.length) return;

    if (cart.length === 0) {
      container.html("<p>Your cart is empty. <a href='../index.html'>Go shopping</a>.</p>");
      $('#checkout-form').hide();
      return;
    }

    let total = 0;
    let html = '<h5>Order Summary:</h5><ul class="list-group mb-3">';
    cart.forEach(item => {
      html += `<li class="list-group-item d-flex justify-content-between align-items-center">
        ${item.name} <span>₹${item.price.toFixed(2)}</span>
      </li>`;
      total += item.price;
    });
    html += `</ul><p><strong>Total:</strong> ₹${total.toFixed(2)}</p>`;
    container.html(html);
  };

  // Page-specific logic
  updateCartCount();

  if ($('#product-container').length) {
    fetchProducts(renderProducts);
  }

  if ($('#cart-items').length) {
    renderCart();
  }

  if ($('#checkout-form').length) {
    renderCheckoutCart();

    $('#checkout-form').submit(function (e) {
      e.preventDefault();
      $('#confirmation').removeClass('d-none');
      localStorage.removeItem('cart');
      cart = [];
      updateCartCount();
      $(this).hide();
    });
  }
});
