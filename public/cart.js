// =====================================
// KAVTECH - SHOPPING CART PAGE
// =====================================

const CART_PAGE_KEY = "kavtechCart";


// Get Cart Data
function getCart() {

    try {

        const cart = JSON.parse(localStorage.getItem(CART_PAGE_KEY));

        return Array.isArray(cart) ? cart : [];

    } catch (error) {

        console.error("Cart Loading Error:", error);

        return [];

    }

}


// Save Cart Data
function saveCart(cart) {

    localStorage.setItem(
        CART_PAGE_KEY,
        JSON.stringify(cart)
    );

}


// Format Price
function formatPrice(price) {

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(price);

}


// Update Cart Counter
function updateCartCounter() {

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
// DISPLAY CART PRODUCTS
// =====================================

function displayCart() {

    const cartItems = document.getElementById("cart-items");

    if (!cartItems) return;

    const cart = getCart();

    cartItems.innerHTML = "";


    // Empty Cart
    if (cart.length === 0) {

        cartItems.innerHTML = `
            <div class="empty-cart">
                <h2>Your Cart is Empty!</h2>

                <p>
                    Looks like you haven't added any products yet.
                </p>

                <a href="index.html" class="continue-shopping">
                    Start Shopping
                </a>
            </div>
        `;

        updateCartSummary(0);
        updateCartCounter();

        return;

    }


    // Display Each Product
    cart.forEach(item => {

        const itemElement = document.createElement("div");

        itemElement.className = "cart-item";

        itemElement.dataset.id = item.id;


        // Product Image
        const imageBox = document.createElement("div");

        imageBox.className = "cart-item-image";

        if (item.image) {

            const img = document.createElement("img");

            img.src = item.image;

            img.alt = item.name;

            img.onerror = function () {
                this.style.display = "none";
            };

            imageBox.appendChild(img);

        }


        // Product Details
        const details = document.createElement("div");

        details.className = "cart-item-details";

        const name = document.createElement("h3");

        name.textContent = item.name;

        const price = document.createElement("p");

        price.className = "cart-item-price";

        price.textContent = formatPrice(item.price);

        details.appendChild(name);

        details.appendChild(price);


        // Quantity Controls
        const quantityControls = document.createElement("div");

        quantityControls.className = "quantity-controls";

        quantityControls.innerHTML = `
            <button type="button" data-action="decrease"
                aria-label="Decrease quantity">−</button>

            <span>${Number(item.quantity)}</span>

            <button type="button" data-action="increase"
                aria-label="Increase quantity">+</button>
        `;


        // Remove Button
        const removeButton = document.createElement("button");

        removeButton.type = "button";

        removeButton.className = "remove-cart-item";

        removeButton.dataset.action = "remove";

        removeButton.textContent = "Remove";


        // Item Total
        const itemTotal = document.createElement("p");

        itemTotal.className = "cart-item-total";

        itemTotal.textContent = formatPrice(
            item.price * item.quantity
        );


        // Build Cart Item
        itemElement.appendChild(imageBox);

        itemElement.appendChild(details);

        itemElement.appendChild(quantityControls);

        itemElement.appendChild(itemTotal);

        itemElement.appendChild(removeButton);

        cartItems.appendChild(itemElement);

    });


    // Calculate Subtotal
    const subtotal = cart.reduce(

        (total, item) => {

            return total + (
                Number(item.price) * Number(item.quantity)
            );

        },

        0

    );


    updateCartSummary(subtotal);

    updateCartCounter();

}


// =====================================
// UPDATE ORDER SUMMARY
// =====================================

function updateCartSummary(subtotal) {

    const subtotalElement =
        document.getElementById("cart-subtotal");

    const totalElement =
        document.getElementById("cart-total");

    const deliveryElement =
        document.getElementById("cart-delivery");


    if (subtotalElement) {

        subtotalElement.textContent =
            formatPrice(subtotal);

    }

    if (totalElement) {

        totalElement.textContent =
            formatPrice(subtotal);

    }

    if (deliveryElement) {

        deliveryElement.textContent =
            "FREE";

    }

}


// =====================================
// QUANTITY AND REMOVE ACTIONS
// =====================================

document.addEventListener("click", function(event) {

    const button = event.target.closest("[data-action]");

    if (!button) return;

    const cartItem = button.closest(".cart-item");

    if (!cartItem) return;

    const productId = cartItem.dataset.id;

    const action = button.dataset.action;

    const cart = getCart();

    const product = cart.find(
        item => String(item.id) === String(productId)
    );

    if (!product) return;


    // Increase Quantity
    // Increase Quantity with Stock Validation
// Increase Quantity with Stock Validation
if (action === "increase") {

    const currentQuantity = Number(product.quantity);
    const availableStock = Number(product.stock);

    if (!Number.isFinite(availableStock)) {
        alert("Stock information missing!");
        return;
    }

    if (currentQuantity >= availableStock) {
        alert(`Only ${availableStock} units are available in stock!`);
        return;
    }

    product.quantity = currentQuantity + 1;
}

    // Decrease Quantity
    else if (action === "decrease") {

        product.quantity = Math.max(
            1,
            product.quantity - 1
        );

    }


    // Remove Product
    else if (action === "remove") {

        const updatedCart = cart.filter(
            item => String(item.id) !== String(productId)
        );

        saveCart(updatedCart);

        displayCart();

        return;

    }


    saveCart(cart);

    displayCart();

});


// =====================================
// CLEAR ENTIRE CART
// =====================================

const clearCartButton = document.getElementById("clear-cart");

if (clearCartButton) {

    clearCartButton.addEventListener("click", function() {

        if (getCart().length === 0) return;

        const confirmClear = confirm(
            "Are you sure you want to clear your cart?"
        );

        if (confirmClear) {

            saveCart([]);

            displayCart();

        }

    });

}


// =====================================
// CHECKOUT BUTTON
// =====================================

// =====================================
// CHECKOUT BUTTON
// =====================================

const checkoutButton = document.getElementById("checkout-btn");

if (checkoutButton) {

    checkoutButton.addEventListener("click", function() {

        const cart = getCart();

        if (cart.length === 0) {

            alert("Your cart is empty!");

            return;

        }

        window.location.href = "checkout.html";

    });

}


// =====================================
// INITIALIZE CART PAGE
// =====================================

document.addEventListener("DOMContentLoaded", function() {

    displayCart();

});