// =====================================
// KAVTECH - ADMIN PANEL JAVASCRIPT
// =====================================

const API_URL = "/api/products";

const token = localStorage.getItem("kavtechToken");

let adminUser = null;

try {
    adminUser = JSON.parse(localStorage.getItem("kavtechUser"));
} catch (error) {
    adminUser = null;
}


// =====================================
// CHECK ADMIN ACCESS
// =====================================

if (!token || !adminUser || adminUser.role !== "admin") {

    alert("Access Denied! Admin login required.");

    window.location.href = "index.html#login";

}


// =====================================
// HTML ELEMENTS
// =====================================

const productForm = document.getElementById("product-form");

const productTableBody = document.getElementById("product-table-body");

const productMessage = document.getElementById("product-message");

const totalProducts = document.getElementById("total-products");

const formTitle = document.getElementById("form-title");

const submitBtn = document.getElementById("submit-btn");

const cancelEditBtn = document.getElementById("cancel-edit-btn");

const logoutBtn = document.getElementById("logout-admin");

const adminName = document.getElementById("admin-name");


// Display Admin Name

if (adminUser) {
    adminName.textContent = adminUser.name || "Admin";
}


// =====================================
// API REQUEST FUNCTION
// =====================================

async function apiRequest(url, options = {}) {

    const response = await fetch(url, {

        ...options,

        headers: {

            "Content-Type": "application/json",

            "Authorization": `Bearer ${token}`,

            ...(options.headers || {})

        }

    });

    const data = await response.json();

    if (!response.ok || data.success === false) {

        throw new Error(data.message || "Something went wrong.");

    }

    return data;

}


// =====================================
// LOAD ALL PRODUCTS
// =====================================

async function loadProducts() {

    try {

        productTableBody.innerHTML = `
            <tr>
                <td colspan="7">Loading products...</td>
            </tr>
        `;

        const data = await apiRequest(API_URL);

        const products = data.products || [];

        totalProducts.textContent = products.length;

        productTableBody.innerHTML = "";

        if (products.length === 0) {

            productTableBody.innerHTML = `
                <tr>
                    <td colspan="7">No products found.</td>
                </tr>
            `;

            return;

        }

        products.forEach(product => {

            const row = document.createElement("tr");

            // Product Image

            const imageCell = document.createElement("td");

            if (product.image) {

                const img = document.createElement("img");

                img.src = product.image;

                img.alt = product.productName;

                img.className = "product-image";

                img.onerror = () => {
                    img.style.display = "none";
                };

                imageCell.appendChild(img);

            } else {

                imageCell.textContent = "No Image";

            }


            // Product Details

            const nameCell = document.createElement("td");
            nameCell.textContent = product.productName;

            const brandCell = document.createElement("td");
            brandCell.textContent = product.brand;

            const priceCell = document.createElement("td");
            priceCell.textContent = `₹${product.price}`;

            const categoryCell = document.createElement("td");
            categoryCell.textContent = product.category;

            const stockCell = document.createElement("td");
            stockCell.textContent = product.stock;


            // Action Buttons

            const actionCell = document.createElement("td");

            const editBtn = document.createElement("button");

            editBtn.textContent = "Edit";

            editBtn.className = "edit-btn";

            editBtn.addEventListener("click", () => {
                editProduct(product);
            });


            const deleteBtn = document.createElement("button");

            deleteBtn.textContent = "Delete";

            deleteBtn.className = "delete-btn";

            deleteBtn.addEventListener("click", () => {
                deleteProduct(product._id);
            });


            actionCell.append(editBtn, deleteBtn);


            // Add All Cells

            row.append(

                imageCell,
                nameCell,
                brandCell,
                priceCell,
                categoryCell,
                stockCell,
                actionCell

            );

            productTableBody.appendChild(row);

        });

    }

    catch (error) {

        console.error("Product Loading Error:", error);

        productTableBody.innerHTML = `
            <tr>
                <td colspan="7">Error: ${error.message}</td>
            </tr>
        `;

    }

}


// =====================================
// ADD / UPDATE PRODUCT
// =====================================

productForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    try {

        const productId = document.getElementById("product-id").value;

        const originalPriceValue =
            document.getElementById("originalPrice").value;

        const productData = {

            productName: document.getElementById("productName").value.trim(),

            description: document.getElementById("description").value.trim(),

            price: Number(document.getElementById("price").value),

            originalPrice: originalPriceValue
                ? Number(originalPriceValue)
                : null,

            category: document.getElementById("category").value,

            brand: document.getElementById("brand").value.trim(),

            image: document.getElementById("image").value.trim(),

            rating: Number(document.getElementById("rating").value),

            reviewCount: Number(document.getElementById("reviewCount").value),

            stock: Number(document.getElementById("stock").value)

        };


        submitBtn.disabled = true;

        submitBtn.textContent = "Saving...";


        let data;

        if (productId) {

            // UPDATE PRODUCT

            data = await apiRequest(`${API_URL}/${productId}`, {

                method: "PUT",

                body: JSON.stringify(productData)

            });

        } else {

            // ADD PRODUCT

            data = await apiRequest(API_URL, {

                method: "POST",

                body: JSON.stringify(productData)

            });

        }


        showMessage(data.message || "Product saved successfully!", "success");

        resetProductForm();

        await loadProducts();

    }

    catch (error) {

        showMessage(error.message, "error");

    }

    finally {

        submitBtn.disabled = false;

        submitBtn.textContent = "Add Product";

    }

});


// =====================================
// EDIT PRODUCT
// =====================================

function editProduct(product) {

    document.getElementById("product-id").value = product._id;

    document.getElementById("productName").value = product.productName;

    document.getElementById("brand").value = product.brand;

    document.getElementById("price").value = product.price;

    document.getElementById("originalPrice").value =
        product.originalPrice ?? "";

    document.getElementById("category").value = product.category;

    document.getElementById("stock").value = product.stock;

    document.getElementById("image").value = product.image || "";

    document.getElementById("rating").value = product.rating ?? 0;

    document.getElementById("reviewCount").value =
        product.reviewCount ?? 0;

    document.getElementById("description").value = product.description;


    formTitle.textContent = "Edit Product";

    submitBtn.textContent = "Update Product";

    cancelEditBtn.style.display = "inline-block";


    window.scrollTo({

        top: 0,

        behavior: "smooth"

    });

}


// =====================================
// DELETE PRODUCT
// =====================================

async function deleteProduct(productId) {

    const confirmation = confirm(
        "Are you sure you want to delete this product?"
    );

    if (!confirmation) return;

    try {

        const data = await apiRequest(`${API_URL}/${productId}`, {

            method: "DELETE"

        });

        showMessage(data.message || "Product deleted successfully!", "success");

        await loadProducts();

    }

    catch (error) {

        showMessage(error.message, "error");

    }

}


// =====================================
// RESET PRODUCT FORM
// =====================================

function resetProductForm() {

    productForm.reset();

    document.getElementById("product-id").value = "";

    formTitle.textContent = "Add New Product";

    submitBtn.textContent = "Add Product";

    cancelEditBtn.style.display = "none";

}


// =====================================
// CANCEL EDIT
// =====================================

cancelEditBtn.addEventListener("click", () => {

    resetProductForm();

    productMessage.textContent = "";

});


// =====================================
// SHOW MESSAGE
// =====================================

function showMessage(message, type) {

    productMessage.textContent = message;

    productMessage.style.color =
        type === "success" ? "#8cff00" : "#ff5555";

}


// =====================================
// ADMIN LOGOUT
// =====================================

logoutBtn.addEventListener("click", () => {

    localStorage.removeItem("kavtechToken");

    localStorage.removeItem("kavtechUser");

    window.location.href = "index.html#login";

});


// =====================================
// INITIALIZE ADMIN PANEL
// =====================================

loadProducts();
// =====================================
// KAVTECH - LOAD CUSTOMER ORDERS
// =====================================

async function loadOrders() {

    const ordersTableBody =
        document.getElementById("orders-table-body");

    if (!ordersTableBody) return;

    try {

        ordersTableBody.innerHTML = `
            <tr>
                <td colspan="9">Loading orders...</td>
            </tr>
        `;

        const data = await apiRequest("/api/orders");

        const orders = data.orders || [];
        // =====================================
// UPDATE ORDER STATISTICS
// =====================================

const totalOrdersElement =
    document.getElementById("total-orders");

const pendingOrdersElement =
    document.getElementById("pending-orders");

const deliveredOrdersElement =
    document.getElementById("delivered-orders");


// Total Orders

if (totalOrdersElement) {
    totalOrdersElement.textContent = orders.length;
}


// Pending / In-Progress Orders

const pendingCount = orders.filter(order =>
    ["Placed", "Processing", "Shipped"].includes(order.orderStatus)
).length;

if (pendingOrdersElement) {
    pendingOrdersElement.textContent = pendingCount;
}


// Delivered Orders

const deliveredCount = orders.filter(
    order => order.orderStatus === "Delivered"
).length;

if (deliveredOrdersElement) {
    deliveredOrdersElement.textContent = deliveredCount;
}

        ordersTableBody.innerHTML = "";

        if (orders.length === 0) {

            ordersTableBody.innerHTML = `
                <tr>
                    <td colspan="9">No customer orders found.</td>
                </tr>
            `;

            return;
        }

        orders.forEach(order => {

            const row = document.createElement("tr");

            // Order Number
            const orderNumber = document.createElement("td");
            orderNumber.textContent = order.orderNumber || "N/A";

            // Customer
            const customerCell = document.createElement("td");
            customerCell.textContent =
                order.customer?.fullName || "N/A";

            // Phone
            const phoneCell = document.createElement("td");
            phoneCell.textContent =
                order.customer?.phone || "N/A";

            // Delivery Address
            const addressCell = document.createElement("td");

            const address = order.shippingAddress || {};

            addressCell.textContent = [
                address.address,
                address.city,
                address.state,
                address.pincode
            ].filter(Boolean).join(", ");

            // Products
            const productsCell = document.createElement("td");

            productsCell.textContent = (order.items || [])
                .map(item =>
                    `${item.productName} × ${item.quantity}`
                )
                .join(", ");

            // Total Amount
            const amountCell = document.createElement("td");

            amountCell.textContent =
                new Intl.NumberFormat("en-IN", {
                    style: "currency",
                    currency: "INR",
                    maximumFractionDigits: 0
                }).format(order.totalAmount || 0);

            // Payment
            const paymentCell = document.createElement("td");

            paymentCell.textContent =
                `${order.paymentMethod} (${order.paymentStatus})`;

            // Order Status Dropdown
            const statusCell = document.createElement("td");

            const statusSelect = document.createElement("select");

            const statuses = [
                "Placed",
                "Processing",
                "Shipped",
                "Delivered"
            ];

            statuses.forEach(status => {

                const option = document.createElement("option");

                option.value = status;
                option.textContent = status;

                statusSelect.appendChild(option);

            });

            statusSelect.value =
                statuses.includes(order.orderStatus)
                    ? order.orderStatus
                    : "Placed";

            // Update Button
            const actionCell = document.createElement("td");

            const updateButton = document.createElement("button");

            updateButton.textContent = "Update";

            updateButton.className = "edit-btn";

            updateButton.addEventListener("click", async () => {

                try {

                    updateButton.disabled = true;
                    updateButton.textContent = "Updating...";

                    const result = await apiRequest(
                        `/api/orders/${order._id}/status`,
                        {
                            method: "PATCH",
                            body: JSON.stringify({
                                status: statusSelect.value
                            })
                        }
                    );

                    alert(
                        result.message ||
                        "Order status updated successfully!"
                    );

                    await loadOrders();

                }

                catch (error) {

                    alert(error.message);

                }

                finally {

                    updateButton.disabled = false;
                    updateButton.textContent = "Update";

                }

            });

            actionCell.appendChild(updateButton);

            // Add all cells
            row.append(
                orderNumber,
                customerCell,
                phoneCell,
                addressCell,
                productsCell,
                amountCell,
                paymentCell,
                statusCell,
                actionCell
            );

            statusCell.appendChild(statusSelect);

            ordersTableBody.appendChild(row);

        });

    }

    catch (error) {

        console.error("Order Loading Error:", error);

        ordersTableBody.innerHTML = `
            <tr>
                <td colspan="9">
                    Unable to load orders: ${error.message}
                </td>
            </tr>
        `;

    }

}


// =====================================
// INITIALIZE ORDER MANAGEMENT
// =====================================

loadOrders();