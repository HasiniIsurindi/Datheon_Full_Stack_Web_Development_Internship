
/* ========================================
   1. API CONFIGURATION
======================================== */

const API_URL = "https://fakestoreapi.com/products";


/* ========================================
   2. APPLICATION STATE
======================================== */

let allProducts = [];
let selectedCategory = "all";
let searchQuery = "";


/* ========================================
   3. DOM ELEMENTS
======================================== */

const productGrid = document.getElementById("productGrid");
const productCount = document.getElementById("productCount");
const searchInput = document.getElementById("searchInput");
const categoryFilters = document.getElementById("categoryFilters");


/* ========================================
   4. FETCH PRODUCTS FROM API
======================================== */

async function fetchProducts() {

    productGrid.innerHTML = `
        <p class="loading-message">Loading products...</p>
    `;

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to fetch products.");
        }

        allProducts = await response.json();

        console.log("Products loaded successfully:", allProducts);

        displayProducts(allProducts);

    } catch (error) {

        console.error("API Error:", error);

        productGrid.innerHTML = `
            <p class="error-message">
                Unable to load products. Please try again later.
            </p>
        `;

        productCount.textContent = "Products unavailable.";

    }
}


/* ========================================
   5. FORMAT PRODUCT CATEGORY
======================================== */

function formatCategory(category) {

    return category
        .replace("men's clothing", "Men's Clothing")
        .replace("women's clothing", "Women's Clothing")
        .replace("jewelery", "Jewelry")
        .replace("electronics", "Electronics");

}


/* ========================================
   6. DISPLAY PRODUCTS
======================================== */

function displayProducts(products) {

    productGrid.innerHTML = "";

    if (products.length === 0) {

        productGrid.innerHTML = `
            <p class="empty-message">
                No products found. Try another search.
            </p>
        `;

        productCount.textContent = "0 products found";

        return;
    }

    productCount.textContent =
        `Showing ${products.length} products`;

    products.forEach(product => {

        const productCard = document.createElement("article");

        productCard.className = "product-card";

        productCard.innerHTML = `
            <div class="product-image">
                <img
                    src="${escapeHTML(product.image)}"
                    alt="${escapeHTML(product.title)}"
                    loading="lazy"
                >
            </div>

            <div class="product-details">

                <span class="product-category">
                    ${formatCategory(product.category)}
                </span>

                <h3 class="product-title">
                    ${escapeHTML(product.title)}
                </h3>

                <div class="product-rating">
                    ★ ${Number(product.rating.rate).toFixed(1)}
                    <span>(${product.rating.count} reviews)</span>
                </div>

                <div class="product-bottom">

                    <span class="product-price">
                        $${Number(product.price).toFixed(2)}
                    </span>

                    <button
                        class="add-cart-btn"
                        data-product-id="${product.id}"
                    >
                        Add to Cart
                    </button>

                </div>

            </div>
        `;

        productGrid.appendChild(productCard);

    });

}


/* ========================================
   7. HTML ESCAPE HELPER
======================================== */

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });

}


/* ========================================
   8. CATEGORY FILTERING
======================================== */

categoryFilters.addEventListener("click", event => {

    const button = event.target.closest(".category-btn");

    if (!button) return;

    selectedCategory = button.dataset.category;

    document.querySelectorAll(".category-btn").forEach(btn => {
        btn.classList.remove("active");
    });

    button.classList.add("active");

    filterProducts();

});


/* ========================================
   9. PRODUCT SEARCH
======================================== */

searchInput.addEventListener("input", event => {

    searchQuery = event.target.value.toLowerCase().trim();

    filterProducts();

});


/* ========================================
   10. FILTER PRODUCTS
======================================== */

function filterProducts() {

    let filteredProducts = allProducts;

    // Filter by category
    if (selectedCategory !== "all") {

        filteredProducts = filteredProducts.filter(product =>
            product.category === selectedCategory
        );

    }

    // Filter by search query
    if (searchQuery !== "") {

        filteredProducts = filteredProducts.filter(product =>
            product.title.toLowerCase().includes(searchQuery) ||
            product.category.toLowerCase().includes(searchQuery) ||
            product.description.toLowerCase().includes(searchQuery)
        );

    }

    displayProducts(filteredProducts);

}


/* ========================================
   11. INITIALIZE APPLICATION
======================================== */

fetchProducts();


/* ========================================
   12. SHOPPING CART STATE
======================================== */

let cart = JSON.parse(localStorage.getItem("shoppingCart")) || [];


/* ========================================
   13. CART DOM ELEMENTS
======================================== */

const cartButton = document.getElementById("cartButton");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const closeCart = document.getElementById("closeCart");

const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartSubtotal = document.getElementById("cartSubtotal");


/* ========================================
   14. ADD PRODUCTS TO CART
======================================== */

productGrid.addEventListener("click", event => {

    const button = event.target.closest(".add-cart-btn");

    if (!button) return;

    const productId = Number(button.dataset.productId);

    const product = allProducts.find(item => item.id === productId);

    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }

    updateCart();

    // Show confirmation
    const originalText = button.textContent;

    button.textContent = "Added ✓";

    setTimeout(() => {
        button.textContent = originalText;
    }, 1000);

});


/* ========================================
   15. UPDATE CART
======================================== */

function updateCart() {

    localStorage.setItem("shoppingCart", JSON.stringify(cart));

    const totalItems = cart.reduce(
        (total, item) => total + item.quantity, 0
    );

    cartCount.textContent = totalItems;

    renderCart();

}


/* ========================================
   16. DISPLAY CART ITEMS
======================================== */


function renderCart() {

    cartItems.innerHTML = "";

    const subtotal = cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    const tax = subtotal * 0.10;

    const shipping = subtotal === 0
        ? 0
        : subtotal >= 100 ? 0 : 5;

    const total = subtotal + tax + shipping;

    if (cart.length === 0) {

        cartItems.innerHTML = `
            <p class="empty-cart">
                Your cart is empty. Start shopping!
            </p>
        `;

    } else {

        cart.forEach(item => {

            const cartItem = document.createElement("div");

            cartItem.className = "cart-item";

            cartItem.innerHTML = `
                <img
                    src="${escapeHTML(item.image)}"
                    alt="${escapeHTML(item.title)}"
                >

                <div class="cart-item-details">

                    <h3>${escapeHTML(item.title)}</h3>

                    <p>$${(item.price * item.quantity).toFixed(2)}</p>

                    <div class="quantity-controls">

                        <button data-action="decrease"
                            data-id="${item.id}">−</button>

                        <span>${item.quantity}</span>

                        <button data-action="increase"
                            data-id="${item.id}">+</button>

                    </div>

                    <button class="remove-item"
                        data-action="remove"
                        data-id="${item.id}">
                        Remove
                    </button>

                </div>
            `;

            cartItems.appendChild(cartItem);

        });

    }

    document.getElementById("cartSubtotal").textContent =
        `$${subtotal.toFixed(2)}`;

    document.getElementById("cartTax").textContent =
        `$${tax.toFixed(2)}`;

    document.getElementById("cartShipping").textContent =
        shipping === 0 && subtotal > 0
            ? "FREE"
            : `$${shipping.toFixed(2)}`;

    document.getElementById("cartTotal").textContent =
        `$${total.toFixed(2)}`;

}

/* ========================================
   17. CART QUANTITY AND REMOVE ACTIONS
======================================== */

cartItems.addEventListener("click", event => {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const productId = Number(button.dataset.id);

    const action = button.dataset.action;

    const item = cart.find(item => item.id === productId);

    if (!item) return;

    if (action === "increase") {

        item.quantity++;

    } else if (action === "decrease") {

        item.quantity--;

        if (item.quantity <= 0) {
            cart = cart.filter(item => item.id !== productId);
        }

    } else if (action === "remove") {

        cart = cart.filter(item => item.id !== productId);

    }

    updateCart();

});


/* ========================================
   18. OPEN AND CLOSE CART
======================================== */

function openCart() {

    cartDrawer.classList.add("active");
    cartOverlay.classList.add("active");

    document.body.style.overflow = "hidden";

}

function hideCart() {

    cartDrawer.classList.remove("active");
    cartOverlay.classList.remove("active");

    document.body.style.overflow = "";

}

cartButton.addEventListener("click", openCart);

closeCart.addEventListener("click", hideCart);

cartOverlay.addEventListener("click", hideCart);


/* ========================================
   19. INITIALIZE CART
======================================== */

updateCart();


/* ========================================
   20. CHECKOUT ELEMENTS
======================================== */

const checkoutButton = document.getElementById("checkoutButton");

const checkoutOverlay = document.getElementById("checkoutOverlay");

const closeCheckout = document.getElementById("closeCheckout");

const checkoutForm = document.getElementById("checkoutForm");

const successOverlay = document.getElementById("successOverlay");


/* ========================================
   21. OPEN CHECKOUT
======================================== */

checkoutButton.addEventListener("click", () => {

    if (cart.length === 0) {
        alert("Your shopping cart is empty!");
        return;
    }

    const subtotal = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    const tax = subtotal * 0.10;

    const shipping = subtotal >= 100 ? 0 : 5;

    const total = subtotal + tax + shipping;

    document.getElementById("checkoutTotal").textContent =
        `$${total.toFixed(2)}`;

    hideCart();

    checkoutOverlay.classList.add("active");

});


/* ========================================
   22. CLOSE CHECKOUT
======================================== */

closeCheckout.addEventListener("click", () => {

    checkoutOverlay.classList.remove("active");

});


/* ========================================
   23. PLACE ORDER
======================================== */

checkoutForm.addEventListener("submit", event => {

    event.preventDefault();

    if (cart.length === 0) return;

    const orderId = "SE" + Date.now().toString().slice(-8);

    const customerName =
        document.getElementById("customerName").value.trim();

    const customerEmail =
        document.getElementById("customerEmail").value.trim();

    const subtotal = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    const tax = subtotal * 0.10;

    const shipping = subtotal >= 100 ? 0 : 5;

    const total = subtotal + tax + shipping;

    const order = {
        orderId,
        customerName,
        customerEmail,
        items: [...cart],
        subtotal,
        tax,
        shipping,
        total,
        date: new Date().toISOString()
    };

    // Save completed order
    const previousOrders = JSON.parse(
        localStorage.getItem("shopOrders") || "[]"
    );

    previousOrders.push(order);

    localStorage.setItem(
        "shopOrders",
        JSON.stringify(previousOrders)
    );

    // Display confirmation
    document.getElementById("orderNumber").textContent =
        `Order Reference: ${orderId}`;

    checkoutOverlay.classList.remove("active");

    successOverlay.classList.add("active");

    // Clear shopping cart
    cart = [];

    updateCart();

    checkoutForm.reset();

});


/* ========================================
   24. CONTINUE SHOPPING
======================================== */

document.getElementById("continueShopping")
    .addEventListener("click", () => {

        successOverlay.classList.remove("active");

        window.scrollTo({
            top: document.getElementById("products").offsetTop - 80,
            behavior: "smooth"
        });

    });
