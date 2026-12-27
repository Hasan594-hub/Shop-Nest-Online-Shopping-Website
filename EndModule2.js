const searchInput = document.getElementById("searchInput");
const productsContainer = document.getElementById("productsContainer");
const categoryButtons = document.getElementById("categoryButtons");
const noProductsMessage = document.getElementById("noProductsMessage");

const cartCount = document.getElementById("cartCount");
const cartToggle = document.getElementById("cartToggle");
const cartSidebar = document.getElementById("cartSidebar");
const closeCart = document.getElementById("closeCart");
const overlay = document.getElementById("overlay");

const cartItemsContainer = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const checkoutBtn = document.getElementById("checkoutBtn");

let products = [];
let cart = JSON.parse(localStorage.getItem("shopnestCart")) || [];

let selectedCategory = "All";
let searchTerm = "";

async function fetchProducts() {
  try {
    const response = await fetch("products.json");
    if (!response.ok) {
      throw new Error("Failed to load products");
    }
    products = await response.json();
    renderProducts();
    renderCart();
  } catch (error) {
    productsContainer.textContent =
      "Unable to load products. Please try again.";
    console.error("Product loading error:", error);
  }
}

function renderProducts() {
  productsContainer.innerHTML = "";

  const filteredProducts = products.filter(function (product) {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (filteredProducts.length === 0) {
    noProductsMessage.classList.remove("hide");
    return;
  } else {
    noProductsMessage.classList.add("hide");
  }

  filteredProducts.forEach(function (product) {
    const card = document.createElement("div");
    card.classList.add("product-card");
    const image = document.createElement("img");
    image.src = product.imageUrl;
    image.alt = product.name;
    image.classList.add("product-image");
    const info = document.createElement("div");
    info.classList.add("product-info");
    const category = document.createElement("p");
    category.classList.add("product-category");
    category.textContent = product.category;
    const name = document.createElement("h3");
    name.classList.add("product-name");
    name.textContent = product.name;
    const rating = document.createElement("p");
    rating.classList.add("product-rating");
    rating.textContent = "★ " + product.rating;
    const priceContainer = document.createElement("div");
    priceContainer.classList.add("price-container");
    const price = document.createElement("span");
    price.classList.add("product-price");
    price.textContent = "₹" + product.price.toFixed(2);
    const originalPrice = document.createElement("span");
    originalPrice.classList.add("original-price");
    originalPrice.textContent = "₹" + product.originalPrice.toFixed(2);
    const addButton = document.createElement("button");
    addButton.classList.add("add-to-cart-btn");
    addButton.textContent = "Add to Cart";
    addButton.addEventListener("click", function () {
      addToCart(product.id);
    });

    priceContainer.append(price, originalPrice);
    info.append(category, name, rating, priceContainer, addButton);
    card.append(image, info);
    productsContainer.appendChild(card);
  });
}

searchInput.addEventListener("input", function (event) {
  searchTerm = event.target.value.trim();
  renderProducts();
});

categoryButtons.addEventListener("click", function (event) {
  if (!event.target.classList.contains("filter-btn")) {
    return;
  }
  selectedCategory = event.target.dataset.category;

  const allFilterButtons = categoryButtons.querySelectorAll(".filter-btn");
  allFilterButtons.forEach(function (button) {
    button.classList.remove("active");
  });
  event.target.classList.add("active");
  renderProducts();
});

function addToCart(productId) {
  const existingItem = cart.find(function (item) {
    return item.id === productId;
  });
  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({
      id: productId,
      quantity: 1,
    });
  }
  saveCart();
  renderCart();
}

function increaseQuantity(productId) {
  const item = cart.find(function (item) {
    return item.id === productId;
  });
  if (item) {
    item.quantity++;
  }
  saveCart();
  renderCart();
}

function decreaseQuantity(productId) {
  const item = cart.find(function (item) {
    return item.id === productId;
  });
  if (item) {
    item.quantity--;
    if (item.quantity <= 0) {
      removeFromCart(productId);
      return;
    }
  }
  saveCart();
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter(function (item) {
    return item.id !== productId;
  });
  saveCart();
  renderCart();
}

function saveCart() {
  localStorage.setItem("shopnestCart", JSON.stringify(cart));
}

function renderCart() {
  cartItemsContainer.innerHTML = "";
  let total = 0;
  let totalItems = 0;
  cart.forEach(function (item) {
    const product = products.find(function (product) {
      return product.id === item.id;
    });

    if (!product) {
      return;
    }
    const itemTotal = product.price * item.quantity;
    total += itemTotal;
    totalItems += item.quantity;
    const cartItem = document.createElement("div");
    cartItem.classList.add("cart-item");
    const image = document.createElement("img");
    image.src = product.imageUrl;
    image.alt = product.name;
    image.classList.add("cart-item-image");
    const details = document.createElement("div");
    details.classList.add("cart-item-details");
    const name = document.createElement("h4");
    name.textContent = product.name;
    const price = document.createElement("p");
    price.classList.add("cart-item-price");
    price.textContent = "₹" + product.price.toFixed(2) + " × " + item.quantity;
    const quantityControls = document.createElement("div");
    quantityControls.classList.add("quantity-controls");
    const minusButton = document.createElement("button");
    minusButton.classList.add("quantity-btn");
    minusButton.textContent = "−";
    minusButton.addEventListener("click", function () {
      decreaseQuantity(product.id);
    });
    const quantity = document.createElement("span");
    quantity.textContent = item.quantity;
    const plusButton = document.createElement("button");
    plusButton.classList.add("quantity-btn");
    plusButton.textContent = "+";
    plusButton.addEventListener("click", function () {
      increaseQuantity(product.id);
    });
    const removeButton = document.createElement("button");
    removeButton.classList.add("remove-btn");
    removeButton.textContent = "Remove";
    removeButton.addEventListener("click", function () {
      removeFromCart(product.id);
    });
    quantityControls.append(minusButton, quantity, plusButton, removeButton);
    details.append(name, price, quantityControls);
    cartItem.append(image, details);
    cartItemsContainer.appendChild(cartItem);
  });

  cartTotal.textContent = total.toFixed(2);
  cartCount.textContent = totalItems;

  if (cart.length === 0) {
    cartItemsContainer.textContent = "Your cart is empty.";
  }
}

cartToggle.addEventListener("click", function () {
  cartSidebar.classList.add("open");
  overlay.classList.add("show");
});

function closeCartPanel() {
  cartSidebar.classList.remove("open");
  overlay.classList.remove("show");
}
closeCart.addEventListener("click", closeCartPanel);
overlay.addEventListener("click", closeCartPanel);

checkoutBtn.addEventListener("click", function () {
  if (cart.length === 0) {
    alert("Your cart is empty!");
  } else {
    alert("Checkout successful! Total: ₹" + cartTotal.textContent);
    cart = [];
    saveCart();
    renderCart();
    closeCartPanel();
  }
});

fetchProducts();
