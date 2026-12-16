// =====================================
// KAVTECH - AUTHENTICATION UI
// =====================================

// =====================================
// KAVTECH - REAL LOGIN SYSTEM
// =====================================

const loginForm = document.getElementById("login-form");

if (loginForm) {

    loginForm.addEventListener("submit", async function(e) {

        e.preventDefault();

        const email = document.getElementById("login-email").value.trim();

        const password = document.getElementById("login-password").value;

        const button = loginForm.querySelector('button[type="submit"]');

        button.disabled = true;
        button.textContent = "Logging In...";

        try {

            const response = await fetch("/api/auth/login", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email,
                    password
                })

            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message);
            }

            localStorage.setItem("kavtechToken", data.token);

            localStorage.setItem(
                "kavtechUser",
                JSON.stringify(data.user)
            );

            localStorage.setItem("isLoggedIn", "true");

            alert("Login Successful!");

            window.location.href = "index.html";

        }

        catch (error) {

            alert(error.message || "Login failed.");

        }

        finally {

            button.disabled = false;
            button.textContent = "Login";

        }

    });

}

// =====================================
// KAVTECH - REAL SIGNUP SYSTEM
// =====================================

const signupForm = document.getElementById("signup-form");

if (signupForm) {

    signupForm.addEventListener("submit", async function(e) {

        e.preventDefault();

        const name = document.getElementById("signup-name").value.trim();

        const email = document.getElementById("signup-email").value.trim();

        const password = document.getElementById("signup-password").value;

        const confirmPassword = document.getElementById("signup-confirm-password").value;

        const button = signupForm.querySelector('button[type="submit"]');


        // Check Password Match

        if (password !== confirmPassword) {

            alert("Passwords do not match!");

            return;

        }


        button.disabled = true;
        button.textContent = "Creating Account...";


        try {

            const response = await fetch("/api/auth/register", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name,
                    email,
                    password
                })

            });


            const data = await response.json();

            if (!response.ok || !data.success) {

                throw new Error(
                    data.message || "Registration failed."
                );

            }


            alert("Account Created Successfully! Please Login.");

            signupForm.reset();


            // Open Login View

           window.location.hash = "login";


        }

        catch (error) {

            console.error("Signup Error:", error);

            alert(error.message || "Signup failed.");

        }

        finally {

            button.disabled = false;
            button.textContent = "Sign Up";

        }

    });

}
// LOGIN BUTTON STATUS

const loginBtn = document.querySelector(".login-btn");

if (
    loginBtn &&
    localStorage.getItem("kavtechToken") &&
    localStorage.getItem("isLoggedIn") === "true"
) {

    loginBtn.innerHTML = "My Account";
    loginBtn.href = "#";

}
// =====================================
// KAVTECH - LOAD USER PROFILE
// =====================================

async function loadAccountProfile() {

    const token = localStorage.getItem("kavtechToken");
    // =====================================
// SHOW ADMIN DASHBOARD FOR ADMIN ONLY
// =====================================

const adminDashboardLink =
    document.getElementById("admin-dashboard-link");

let savedUser = null;

try {

    savedUser = JSON.parse(
        localStorage.getItem("kavtechUser")
    );

} catch (error) {

    savedUser = null;

}

if (adminDashboardLink) {

    adminDashboardLink.style.display =
        savedUser?.role === "admin"
            ? "inline-flex"
            : "none";

}

    if (!token) {
        window.location.hash = "login";
        return;
    }

    try {

        const response = await fetch("/api/auth/profile", {

            method: "GET",

            headers: {
                "Authorization": `Bearer ${token}`
            }

        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load profile.");
        }

        document.getElementById("account-name").textContent =
            data.user.name;

        document.getElementById("account-email").textContent =
            data.user.email;

        console.log("KAVTECH Profile Loaded Successfully!");

    }

    catch (error) {

        console.error("Profile Error:", error);

        alert(error.message || "Unable to load account.");

    }

}


// Load Profile When Account Opens

window.addEventListener("hashchange", function() {

    if (window.location.hash === "#account") {
        loadAccountProfile();
    }

});
// =====================================
// KAVTECH - LOGOUT SYSTEM
// =====================================

const logoutBtn = document.getElementById("logout-btn");

if (logoutBtn) {

    logoutBtn.addEventListener("click", function() {

        localStorage.removeItem("kavtechToken");
        localStorage.removeItem("kavtechUser");
        localStorage.removeItem("isLoggedIn");

        const loginBtn = document.querySelector(".login-btn");

        if (loginBtn) {
            loginBtn.textContent = "Login";
            loginBtn.href = "#login";
        }

        alert("You have been logged out successfully!");

        window.location.hash = "login";

    });

}
// =====================================
// KAVTECH - SHOPPING CART
// =====================================

const CART_KEY = "kavtechCart";


// Get Cart
function getCart() {

    try {
        const cart = JSON.parse(localStorage.getItem(CART_KEY));

        return Array.isArray(cart) ? cart : [];

    } catch (error) {
        console.error("Cart Error:", error);
        return [];
    }
}


// Save Cart
function saveCart(cart) {

    localStorage.setItem(
        CART_KEY,
        JSON.stringify(cart)
    );

}


// Update Cart Counter
function updateCartCount() {

    const cart = getCart();

    const totalItems = cart.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
    );

    const counter = document.getElementById("cart-count");

    if (counter) {
        counter.textContent = totalItems;
    }

}

// =====================================
// ADD PRODUCT TO CART - STOCK CHECK
// =====================================

function addToCart(product, button) {

    const cart = getCart();

    const existingProduct = cart.find(
        item => item.id === String(product._id)
    );

    const availableStock = Number(product.stock ?? 0);
    console.log("PRODUCT STOCK:", product.stock, product);

    const currentQuantity = existingProduct
        ? Number(existingProduct.quantity || 0)
        : 0;

    // Check Available Stock
    if (
        !Number.isFinite(availableStock) ||
        availableStock <= currentQuantity
    ) {

        alert(
            availableStock <= 0
                ? "This product is currently out of stock."
                : `Only ${availableStock} unit(s) available.`
        );

        return;
    }

    // Add Quantity
if (existingProduct) {

    existingProduct.stock = Number(product.stock);

    existingProduct.quantity += 1;

} else {

        cart.push({

            id: String(product._id),

            name: product.productName,

            price: Number(product.price),

            image: product.image || "",

stock: Number(product.stock),

quantity: 1

        });

    }

    saveCart(cart);

    updateCartCount();

    const previousText = button.textContent;

    button.textContent = "Added ✓";

    button.disabled = true;

    setTimeout(() => {

        button.textContent = previousText;

        button.disabled = false;

    }, 1000);

    console.log("Product added to cart:", product.productName);

}

// =====================================
// KAVTECH - DYNAMIC PRODUCTS
// =====================================

async function loadProducts() {

    const productsGrid = document.getElementById("products-grid");

    if (!productsGrid) return;

    productsGrid.innerHTML = "<p>Loading products...</p>";

    try {

        const response = await fetch("/api/products");

        if (!response.ok) {
            throw new Error("Product API failed: " + response.status);
        }

        const data = await response.json();

        if (!data.success) {
            throw new Error("Unable to fetch products.");
        }

        productsGrid.innerHTML = "";

        if (!data.products || data.products.length === 0) {

            productsGrid.innerHTML =
                "<p>No products available right now.</p>";

            return;
        }


        // Format Price
        function formatPrice(price) {

            return new Intl.NumberFormat("en-IN", {
                style: "currency",
                currency: "INR",
                maximumFractionDigits: 0
            }).format(price);

        }


        // Display Products
        data.products.forEach(product => {

            const card = document.createElement("div");

            card.className = "product-card";
             card.dataset.category = product.category || "";
            
            const discount =
                product.originalPrice > product.price
                    ? Math.round(
                        ((product.originalPrice - product.price)
                        / product.originalPrice) * 100
                    )
                    : 0;

            const rating = Number(product.rating || 0);

            const reviewCount = Number(product.reviewCount || 0);

            const safeImage = product.image || "";


            card.innerHTML = `

                ${discount > 0 ? `
                    <span class="discount-badge">
                        ${discount}% OFF
                    </span>
                ` : ""}

                <div class="product-img-box">

                    ${safeImage ? `
                        <img
                            src="${safeImage.replace(/"/g, "&quot;")}"
                            alt="${product.productName}"
                            loading="lazy"
                        />
                    ` : `
                        <div class="image-placeholder">
                            Image coming soon
                        </div>
                    `}

                </div>

                <div class="product-details">

                    <div class="rating">

                        ${rating > 0
                            ? `★ ${rating.toFixed(1)} <span>(${reviewCount})</span>`
                            : `<span>No ratings yet</span>`
                        }

                    </div>

                    <h3 class="product-title">
                        ${product.productName}
                    </h3>

                    <div class="price-row">

                        <span class="current-price">
                            ${formatPrice(product.price)}
                        </span>

                        ${discount > 0 ? `
                            <span class="old-price">
                                ${formatPrice(product.originalPrice)}
                            </span>
                        ` : ""}

                    </div>

                    ${Number(product.stock) > 0 ? `

    <button class="add-to-cart-btn" type="button">
        Add to Cart
    </button>

` : `

    <button
        class="add-to-cart-btn"
        type="button"
        disabled
    >
        Out of Stock
    </button>

`}

                </div>

            `;


            // Direct Click Event for Each Product

            const addButton =
                card.querySelector(".add-to-cart-btn");

            addButton.addEventListener("click", function() {

                addToCart(product, addButton);

            });


            productsGrid.appendChild(card);

        });


        console.log(
            "KAVTECH Products Loaded:",
            data.count
        );

    }

    catch (error) {

        console.error("Product Loading Error:", error);

        productsGrid.innerHTML =
            "<p>Unable to load products. Please try again.</p>";

    }

}
// =====================================
// KAVTECH - PRODUCT SEARCH SYSTEM
// =====================================

function initializeProductSearch() {

    const searchInput =
        document.getElementById("product-search");

    const searchButton =
        document.getElementById("product-search-btn");

    const productsGrid =
        document.getElementById("products-grid");

    if (!searchInput || !searchButton || !productsGrid) {
        console.error("Search elements not found.");
        return;
    }

    function searchProducts() {

        const query =
            searchInput.value.trim().toLowerCase();

        const productCards =
            productsGrid.querySelectorAll(".product-card");

        let visibleProducts = 0;

        productCards.forEach(card => {

            const productName =
                card.querySelector(".product-title")?.textContent || "";

            const productText =
                card.textContent.toLowerCase();

            const match =
                productName.toLowerCase().includes(query) ||
                productText.includes(query);

            card.style.display = match ? "" : "none";

            if (match) {
                visibleProducts++;
            }

        });

        let message =
            document.getElementById("search-empty-message");

        if (!message) {

            message = document.createElement("p");

            message.id = "search-empty-message";

            message.style.textAlign = "center";

            productsGrid.insertAdjacentElement(
                "afterend",
                message
            );

        }

        if (query && visibleProducts === 0) {

            message.textContent =
                "No matching products found.";

            message.style.display = "block";

        } else {

            message.style.display = "none";

        }

    }

   searchButton.addEventListener("click", function() {

    searchProducts();

    const productsGrid =
        document.getElementById("products-grid");

    if (productsGrid) {

        productsGrid.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    }

});

    searchInput.addEventListener("input", searchProducts);

    searchInput.addEventListener("keydown", function(event) {

        if (event.key === "Enter") {

            event.preventDefault();

            searchProducts();

        }

    });

}


// Initialize Search

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeProductSearch,
        { once: true }
    );

} else {

    initializeProductSearch();

}
// =====================================
// INITIALIZE KAVTECH
// =====================================

function initializeKavtech() {

    updateCartCount();

    loadProducts();

}


if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeKavtech,
        { once: true }
    );

} else {

    initializeKavtech();

}
// =====================================
// KAVTECH - CATEGORY FILTER SYSTEM
// =====================================

document.addEventListener("click", function(event) {

    const homeLink = event.target.closest(".home-link");

    const productsGrid =
        document.getElementById("products-grid");

    if (homeLink && productsGrid) {

        productsGrid.querySelectorAll(".product-card")
            .forEach(card => {
                card.style.display = "";
            });

        ["category-empty-message", "search-empty-message"]
            .forEach(id => {
                const message = document.getElementById(id);
                if (message) message.style.display = "none";
            });

        const searchInput =
            document.getElementById("product-search");

        if (searchInput) searchInput.value = "";

        return;
    }

    const categoryLink =
        event.target.closest(".category-filter-link");

    if (!categoryLink || !productsGrid) return;

    event.preventDefault();

    const selectedCategory =
        categoryLink.dataset.category.trim().toLowerCase();

    const productCards =
        productsGrid.querySelectorAll(".product-card");

    let visibleCount = 0;

    productCards.forEach(card => {

        const cardCategory =
            (card.dataset.category || "").trim().toLowerCase();

        const match =
    selectedCategory === "gaming gear"
        ? cardCategory === "pc peripherals" &&
          /gaming|rgb/i.test(card.textContent)
        : cardCategory === selectedCategory;

        card.style.display = match ? "" : "none";

        if (match) visibleCount++;

    });

    let message =
        document.getElementById("category-empty-message");

    if (!message) {

        message = document.createElement("p");

        message.id = "category-empty-message";
        message.style.gridColumn = "1 / -1";
        message.style.textAlign = "center";

        productsGrid.appendChild(message);

    }

    message.style.display = visibleCount === 0 ? "block" : "none";

    if (visibleCount === 0) {
        message.textContent =
            `No products available in ${categoryLink.dataset.category} yet.`;
    }

    const searchMessage =
        document.getElementById("search-empty-message");

    if (searchMessage) searchMessage.style.display = "none";

    const searchInput =
        document.getElementById("product-search");

    if (searchInput) searchInput.value = "";

    productsGrid.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

});
// =====================================
// KAVTECH - CONTACT FORM SYSTEM
// =====================================

function initializeContactForm() {

    const contactForm =
        document.getElementById("contact-form");

    const feedback =
        document.getElementById("contact-feedback");

    const submitButton =
        document.getElementById("contact-submit-btn");

    if (!contactForm || !feedback || !submitButton) {
        return;
    }

    contactForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const formData = new FormData(contactForm);

        const contactData = {
            name: formData.get("name").trim(),
            email: formData.get("email").trim(),
            subject: formData.get("subject").trim(),
            message: formData.get("message").trim()
        };

        submitButton.disabled = true;
        submitButton.textContent = "Sending...";

        feedback.textContent = "Sending your message...";

        try {

            const response = await fetch("/api/contact", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(contactData)

            });

            const result = await response.json();

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message || "Message could not be sent."
                );

            }

            feedback.textContent =
                "Your message has been sent successfully!";

            contactForm.reset();

        }

        catch (error) {

            console.error("Contact Form Error:", error);

            feedback.textContent =
                error.message || "Something went wrong. Please try again.";

        }

        finally {

            submitButton.disabled = false;
            submitButton.textContent = "Send Message";

        }

    });

}


// Initialize Contact Form

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeContactForm,
        { once: true }
    );

} else {

    initializeContactForm();

}