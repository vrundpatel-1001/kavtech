// =====================================
// KAVTECH - ORDER CONFIRMATION
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    const orderData = sessionStorage.getItem("kavtechLastOrder");

    const orderNumber = document.getElementById(
        "confirmation-order-number"
    );

    const orderId = document.getElementById(
        "confirmation-order-id"
    );

    const orderStatus = document.getElementById(
        "confirmation-order-status"
    );

    const totalAmount = document.getElementById(
        "confirmation-total"
    );

    const heading = document.querySelector(
        ".confirmation-card h1"
    );

    const message = document.querySelector(
        ".confirmation-message"
    );

    // Check Order Information

    if (!orderData) {

        heading.textContent = "No Recent Order Found";

        message.textContent =
            "We could not find a recent order confirmation. Please check your order history.";

        document.querySelector(".order-details").style.display = "none";

        return;

    }

    try {

        const order = JSON.parse(orderData);

        if (
            !order.orderId ||
            !order.orderNumber ||
            !Number.isFinite(Number(order.totalAmount))
        ) {
            throw new Error("Invalid order information.");
        }

        // Display Order Number

        orderNumber.textContent = order.orderNumber;

        // Display MongoDB Order ID

        orderId.textContent = order.orderId;

        // Display Order Status

        orderStatus.textContent = order.orderStatus;

        // Format Total Amount

        totalAmount.textContent =
            new Intl.NumberFormat("en-IN", {
                style: "currency",
                currency: "INR",
                maximumFractionDigits: 0
            }).format(order.totalAmount);

        console.log(
            "KAVTECH Order Confirmation Loaded:",
            order.orderNumber
        );

    }

    catch (error) {

        console.error("Order Confirmation Error:", error);

        heading.textContent = "Order Details Unavailable";

        message.textContent =
            "We could not display your order details. Please contact support.";

        document.querySelector(".order-details").style.display = "none";

    }

});