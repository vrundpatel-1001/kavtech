// =====================================
// KAVTECH - CHECKOUT PAGE
// =====================================

const CHECKOUT_CART_KEY = "kavtechCart";


// Format Price
function formatCheckoutPrice(price) {

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(price);

}


// Get Cart Data
function getCheckoutCart() {

    try {

        const cart = JSON.parse(
            localStorage.getItem(CHECKOUT_CART_KEY)
        );

        return Array.isArray(cart) ? cart : [];

    } catch (error) {

        console.error("Checkout Cart Error:", error);

        return [];

    }

}


// =====================================
// DISPLAY CHECKOUT PRODUCTS
// =====================================

function displayCheckoutProducts() {

    const container = document.getElementById("checkout-items");

    if (!container) return;

    const cart = getCheckoutCart();

    container.innerHTML = "";


    // Cart Counter
    const counter = document.getElementById("cart-count");

    const totalItems = cart.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
    );

    if (counter) {
        counter.textContent = totalItems;
    }


    // Empty Cart
    if (cart.length === 0) {

        container.innerHTML = `
            <p>Your cart is empty.</p>
            <a href="index.html">Start Shopping</a>
        `;

        updateCheckoutSummary(0);

        const button = document.getElementById("place-order-btn");

        if (button) button.disabled = true;

        return;

    }


    // Display Each Product
    cart.forEach(item => {

        const quantity = Number(item.quantity);
        const price = Number(item.price);

        if (
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            !Number.isFinite(price) ||
            price < 0
        ) {
            return;
        }

        const productBox = document.createElement("div");

        productBox.className = "checkout-item";


        // Product Image
        const image = document.createElement("img");

        image.src = item.image || "";

        image.alt = item.name || "Product";

        image.loading = "lazy";

        image.className = "checkout-item-image";


        // Product Information
        const details = document.createElement("div");

        details.className = "checkout-item-details";

        const name = document.createElement("h3");

        name.textContent = item.name;

        const quantityText = document.createElement("p");

        quantityText.textContent = `Quantity: ${quantity}`;

        const priceText = document.createElement("p");

        priceText.textContent = formatCheckoutPrice(price);

        details.appendChild(name);

        details.appendChild(quantityText);

        details.appendChild(priceText);


        // Product Total
        const itemTotal = document.createElement("strong");

        itemTotal.textContent = formatCheckoutPrice(
            price * quantity
        );


        productBox.appendChild(image);

        productBox.appendChild(details);

        productBox.appendChild(itemTotal);

        container.appendChild(productBox);

    });


    // Calculate Subtotal
    const subtotal = cart.reduce(

        (total, item) => {

            const price = Number(item.price);

            const quantity = Number(item.quantity);

            if (
                !Number.isFinite(price) ||
                !Number.isInteger(quantity) ||
                price < 0 ||
                quantity < 1
            ) {
                return total;
            }

            return total + (price * quantity);

        },

        0

    );


    updateCheckoutSummary(subtotal);

}


// =====================================
// UPDATE ORDER SUMMARY
// =====================================

function updateCheckoutSummary(subtotal) {

    const subtotalElement =
        document.getElementById("checkout-subtotal");

    const deliveryElement =
        document.getElementById("checkout-delivery");

    const totalElement =
        document.getElementById("checkout-total");


    if (subtotalElement) {

        subtotalElement.textContent =
            formatCheckoutPrice(subtotal);

    }

    if (deliveryElement) {

        deliveryElement.textContent = "FREE";

    }

    if (totalElement) {

        totalElement.textContent =
            formatCheckoutPrice(subtotal);

    }

}


// =====================================
// CHECKOUT FORM VALIDATION
// =====================================
// =====================================
// KAVTECH - PLACE ORDER
// =====================================

const checkoutForm = document.getElementById("checkout-form");

if (checkoutForm) {

    checkoutForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        if (!checkoutForm.reportValidity()) return;

        const cart = getCheckoutCart();

        if (cart.length === 0) {
            alert("Your shopping cart is empty!");
            return;
        }

        const button = document.getElementById("place-order-btn");

        button.disabled = true;
        button.textContent = "Placing Order...";

        try {

            // Customer Information

            const customer = {
                fullName: document.getElementById("customer-name").value.trim(),
                email: document.getElementById("customer-email").value.trim(),
                phone: document.getElementById("customer-phone").value.trim()
            };


            // Delivery Address

            const shippingAddress = {
                address: document.getElementById("customer-address").value.trim(),
                city: document.getElementById("customer-city").value.trim(),
                state: document.getElementById("customer-state").value.trim(),
                pincode: document.getElementById("customer-pincode").value.trim()
            };


            // Cart Products

            const items = cart.map(item => ({
                productId: item.id,
                quantity: Number(item.quantity)
            }));


            // Payment Method

            const paymentMethod =
                document.getElementById("payment-method").value;


            // Send Order to Backend

            const response = await fetch("/api/orders", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    customer,
                    shippingAddress,
                    items,
                    paymentMethod
                })

            });


            const data = await response.json();


            if (!response.ok || !data.success) {

                throw new Error(
                    data.message || "Unable to place order."
                );

            }


            // Save Last Order Information

            sessionStorage.setItem(
                "kavtechLastOrder",
                JSON.stringify(data.order)
            );


            // Clear Cart After Successful Order

            localStorage.removeItem(CHECKOUT_CART_KEY);


            alert("Your order has been placed successfully!");


            // Redirect to Confirmation Page

            window.location.href = "order-confirmation.html";


        }

        catch (error) {

            console.error("Order Placement Error:", error);

            alert(error.message || "Something went wrong.");

            button.disabled = false;
            button.textContent = "Place Order";

        }

    });

}



// =====================================
// INITIALIZE CHECKOUT
// =====================================

function initializeCheckout() {

    displayCheckoutProducts();

}

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeCheckout,
        { once: true }
    );

} else {

    initializeCheckout();

}