
let products = [];
let cart = [];

const productList = document.getElementById("productList");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const categoryFilter = document.getElementById("categoryFilter");

const cartSidebar = document.getElementById("cartSidebar");
const overlay = document.getElementById("overlay");

// Load products from JSON file
async function loadProducts() {
    try {
        const response = await fetch("products.json");

        if (!response.ok) {
            throw new Error("Unable to load products");
        }

        products = await response.json();

        displayProducts(products);
        loadCategories();

    } catch (error) {
        productList.innerHTML = "<p>Products could not be loaded. Please use Live Server.</p>";
        console.error(error);
    }
}

// Display products
function displayProducts(items) {
    if (items.length === 0) {
        productList.innerHTML = "<p>No products found.</p>";
        return;
    }

    productList.innerHTML = items.map(product => `
        <div class="product-card">
            <img src="${product.image}" alt="${product.name}"
                 onerror="this.src='https://placehold.co/600x400?text=Product'">

            <div class="product-info">
                <span class="category">${product.category}</span>
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <div class="price">₹${product.price.toLocaleString("en-IN")}</div>

                <button class="add-btn" onclick="addToCart(${product.id})">
                    Add to Cart +
                </button>
            </div>
        </div>
    `).join("");
}

// Load categories dynamically
function loadCategories() {
    const categories = [...new Set(products.map(p => p.category))];

    categoryFilter.innerHTML = `
        <option value="all">All Categories</option>
        ${categories.map(category =>
            `<option value="${category}">${category}</option>`
        ).join("")}
    `;
}

// Filter products
categoryFilter.addEventListener("change", function() {
    const selectedCategory = this.value;

    const filteredProducts = selectedCategory === "all"
        ? products
        : products.filter(product =>
            product.category === selectedCategory
        );

    displayProducts(filteredProducts);
});

// Add product to cart
function addToCart(id) {
    const product = products.find(p => p.id === id);

    if (!product) return;

    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    updateCart();
}

// Change quantity
function changeQuantity(id, change) {
    const item = cart.find(p => p.id === id);

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        removeFromCart(id);
    } else {
        updateCart();
    }
}

// Remove product
function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCart();
}

// Update cart display
function updateCart() {
    cartCount.textContent = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <p class="empty-cart">Your cart is empty!</p>
        `;
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}">

                <div class="cart-item-info">
                    <h4>${item.name}</h4>

                    <p>₹${(item.price * item.quantity).toLocaleString("en-IN")}</p>

                    <div class="quantity">
                        <button onclick="changeQuantity(${item.id}, -1)">−</button>

                        <span>${item.quantity}</span>

                        <button onclick="changeQuantity(${item.id}, 1)">+</button>
                    </div>

                    <button class="remove-btn"
                        onclick="removeFromCart(${item.id})">
                        Remove
                    </button>
                </div>
            </div>
        `).join("");
    }

    // Calculate total price
    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    cartTotal.textContent = "₹" + total.toLocaleString("en-IN");
}

// Open cart
function openCart() {
    cartSidebar.classList.add("active");
    overlay.classList.add("active");
}

// Close cart
function closeCart() {
    cartSidebar.classList.remove("active");
    overlay.classList.remove("active");
}

document.getElementById("cartToggle").addEventListener("click", openCart);

document.getElementById("closeCart").addEventListener("click", closeCart);

overlay.addEventListener("click", closeCart);

// Checkout demonstration
document.getElementById("checkoutBtn").addEventListener("click", function() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    alert("Order placed successfully!\nTotal Amount: ₹" + total.toLocaleString("en-IN"));

    cart = [];
    updateCart();
    closeCart();
});

// Start application
loadProducts();
updateCart();

