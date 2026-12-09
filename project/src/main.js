
// INVENTORY MANAGEMENT SYSTEM

// 1. SELECT HTML ELEMENTS

const productForm = document.querySelector("#products form");
const productTable = document.querySelector("#products tbody");

const productName = document.querySelector("#productName");
const productPrice = document.querySelector("#productPrice");
const productQuantity = document.querySelector("#productQuantity");
const productCategory = document.querySelector("#productCategory");

const dashboardCards = document.querySelectorAll("#dashboard div");

// 2. PRODUCT DATA

let products = [];

let editingProductId = null;

const storageKey = "inventoryProducts";

// Load saved products from localStorage
const savedProducts = localStorage.getItem(storageKey);

if (savedProducts) {
    try {
        products = JSON.parse(savedProducts);
    } catch (error) {
        products = [];
    }
} else {
    // Use the example products already in the HTML
    const existingRows = productTable.querySelectorAll("tr");

    existingRows.forEach(row => {
        const cells = row.querySelectorAll("td");

        products.push({
            id: cells[0].textContent,
            name: cells[1].textContent,
            price: Number(cells[2].textContent.replace("€", "")),
            quantity: Number(cells[3].textContent),
            category: cells[4].textContent
        });
    });
}

// 3. SAVE PRODUCTS

function saveProducts() {
    localStorage.setItem(storageKey, JSON.stringify(products));
}

// 4. DISPLAY PRODUCTS

function displayProducts() {

    productTable.innerHTML = "";

    products.forEach(product => {

        const row = document.createElement("tr");

        const values = [
            product.id,
            product.name,
            "€" + Number(product.price).toFixed(2),
            product.quantity,
            product.category
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        // Edit button
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.type = "button";
        editButton.dataset.action = "edit";
        editButton.dataset.id = product.id;

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = product.id;

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);

        productTable.appendChild(row);
    });

    updateDashboard();
}

// 5. ADD AND EDIT PRODUCTS

productForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const name = productName.value.trim();
    const price = Number(productPrice.value);
    const quantity = Number(productQuantity.value);
    const category = productCategory.options[
        productCategory.selectedIndex
    ].textContent;

    if (!name || !productCategory.value || price < 0 ||
        !Number.isFinite(price) || !Number.isInteger(quantity) ||
        quantity < 0) {
        alert("Please enter valid product information.");
        return;
    }

    if (editingProductId !== null) {

        // Update existing product
        const product = products.find(
            item => item.id === editingProductId
        );

        if (product) {
            product.name = name;
            product.price = price;
            product.quantity = quantity;
            product.category = category;
        }

        editingProductId = null;

        productForm.querySelector("button[type='submit']").textContent =
            "Add Product";

    } else {

        // Create new product
        const newProduct = {
            id: Date.now().toString(),
            name: name,
            price: price,
            quantity: quantity,
            category: category
        };

        products.push(newProduct);
    }

    saveProducts();
    displayProducts();

    productForm.reset();
});

// 6. EDIT AND DELETE PRODUCTS

productTable.addEventListener("click", function (event) {

    const button = event.target.closest("button");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === "delete") {

        products = products.filter(
            product => product.id !== id
        );

        if (editingProductId === id) {
            editingProductId = null;
            productForm.reset();

            productForm.querySelector("button[type='submit']")
                .textContent = "Add Product";
        }

        saveProducts();
        displayProducts();

    }

    if (action === "edit") {

        const product = products.find(
            item => item.id === id
        );

        if (!product) return;

        productName.value = product.name;
        productPrice.value = product.price;
        productQuantity.value = product.quantity;

        productCategory.value = product.category.toLowerCase();

        editingProductId = id;

        productForm.querySelector("button[type='submit']").textContent =
            "Update Product";

        productForm.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }
});

// 7. UPDATE DASHBOARD STATISTICS

function updateDashboard() {

    const totalProducts = products.length;

    const totalStock = products.reduce(
        (total, product) => total + Number(product.quantity), 0
    );

    const lowStock = products.filter(
        product => Number(product.quantity) <= 5
    ).length;

    const totalValue = products.reduce(
        (total, product) =>
            total + Number(product.price) * Number(product.quantity), 0
    );

    dashboardCards[0].querySelector("p").textContent =
        totalProducts;

    dashboardCards[1].querySelector("p").textContent =
        totalStock + " items";

    dashboardCards[2].querySelector("p").textContent =
        lowStock;

    dashboardCards[3].querySelector("p").textContent =
        "€" + totalValue.toFixed(2);
}

// 9. STOCK MOVEMENTS

const movementForm = document.querySelector("#movementForm");
const movementProduct = document.querySelector("#movementProduct");
const movementType = document.querySelector("#movementType");
const movementQuantity = document.querySelector("#movementQuantity");
const movementHistory = document.querySelector("#movementHistory");

// Load previous movement history
let movements = [];

const savedMovements = localStorage.getItem("inventoryMovements");

if (savedMovements) {
    try {
        movements = JSON.parse(savedMovements);
    } catch (error) {
        movements = [];
    }
}

// Fill product dropdown
function updateProductDropdown() {

    const selectedValue = movementProduct.value;

    movementProduct.innerHTML =
        '<option value="">Select Product</option>';

    products.forEach(product => {

        const option = document.createElement("option");

        option.value = product.id;
        option.textContent = product.name +
            " (Stock: " + product.quantity + ")";

        movementProduct.appendChild(option);
    });

    movementProduct.value = selectedValue;
}

// Display movement history
function displayMovementHistory() {

    movementHistory.innerHTML = "";

    movements.forEach(movement => {

        const row = document.createElement("tr");

        const values = [
            movement.date,
            movement.product,
            movement.type === "in" ? "Stock In" : "Stock Out",
            movement.quantity
        ];

        values.forEach(value => {

            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);

        });

        movementHistory.appendChild(row);
    });
}

// Record a stock movement
movementForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const selectedId = movementProduct.value;
    const type = movementType.value;
    const quantity = Number(movementQuantity.value);

    const product = products.find(
        item => item.id === selectedId
    );

    if (!product) {
        alert("Please select a valid product.");
        return;
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
        alert("Please enter a valid quantity.");
        return;
    }

    // Stock In
    if (type === "in") {

        product.quantity += quantity;

    }

    // Stock Out
    else if (type === "out") {

        if (quantity > product.quantity) {

            alert("Not enough stock available!");

            return;
        }

        product.quantity -= quantity;
    }

    // Save movement information
    const newMovement = {

        date: new Date().toLocaleString(),

        product: product.name,

        type: type,

        quantity: quantity

    };

    movements.unshift(newMovement);

    // Save everything
    localStorage.setItem(
        "inventoryMovements",
        JSON.stringify(movements)
    );

    saveProducts();

    // Update the website
    displayProducts();
    updateProductDropdown();
    displayMovementHistory();

    movementForm.reset();

    alert("Stock movement recorded successfully!");

});

// Initialize stock movement section
updateProductDropdown();
displayMovementHistory();

// 8. START APPLICATION
displayProducts();
