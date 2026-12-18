const productForm = document.getElementById('productForm');
const submitBtn = document.getElementById('submitBtn');
const productTableBody = document.getElementById('productTableBody');
const grandTotal = document.getElementById('grandTotal');
const alertContainer = document.getElementById('alertContainer');
const productUrl = productForm.dataset.url;
const csrfToken = document.querySelector('meta[name="csrf-token"]').getAttribute('content');

let editingRow = null;
let originalRowContent = null;

async function getProducts() {
    try {
        const response = await fetch(productUrl, {
            headers: {
                'Accept': 'application/json',
                'X-CSRF-TOKEN': csrfToken
            }
        });

        if (!response.ok) {
            throw new Error('Unable to retrieve products.');
        }
        const data = await response.json();
        renderProducts(data);
        console.log(data);

    } catch (error) {
        console.error(error);
    }
}


function renderProducts(data) {
    const products = data.products;
    const grandTotalValue = data.grand_total;
    if(!products || products.length === 0) {
        productTableBody.innerHTML = '<tr><td colspan="6" class="text-center">No products found.</td></tr>';
        grandTotal.textContent = '';
        return;
    }
    productTableBody.innerHTML = '';
    products.forEach(product => {
        const row = document.createElement('tr');
        row.dataset.id = product.id;
        row.innerHTML = `
            <td>${product.product_name}</td>
            <td>${product.quantity}</td>
            <td>${product.price}</td>
            <td>${ product.submitted_at }</td>
            <td>${product.total}</td>
            <td>
            <button type="button" class="btn btn-primary btn-sm edit-product" data-id="${product.id}">Edit</button>
            <button type="button" class="btn btn-danger btn-sm delete-product" data-id="${product.id}" onclick="if(!confirm('Are you sure you want to delete this product?')){return false;}else{deleteProduct('${product.id}');}">Delete</button>
            </td>
        `;
        productTableBody.appendChild(row);
    });
    grandTotal.textContent = grandTotalValue;
}

document.addEventListener('DOMContentLoaded', getProducts);

productForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const formData = new FormData(productForm);
    submitBtn.disabled = true;
    try {
        const response = await fetch(productUrl, {
            method: 'POST',
            headers: {
                'X-CSRF-TOKEN': csrfToken
            },
            body: formData
        });

        if (!response.ok) {
            const errorData = await response.json();
            showAlert(errorData.message, 'danger');
            throw new Error('Unable to submit product.');
        }

        const data = await response.json();
        showAlert(data.message);
        // reset the form
        productForm.reset();
        renderProducts(data)
        console.log(data);

    } catch (error) {
        console.error(error);
    } finally {
        submitBtn.disabled = false;
    }
});

function showAlert(message, type = 'success') {
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} alert-dismissible fade show`;
    alert.role = 'alert';
    alert.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;
    alertContainer.appendChild(alert);
    setTimeout(() => {
        alert.remove();
    }, 5000); // Remove the alert after 5 seconds
}


function deleteProduct(productId) {
    const deleteButton = document.querySelector(`.delete-product[data-id="${productId}"]`);
    if (deleteButton) {
        deleteButton.disabled = true;
    }
    fetch(`${productUrl}/${productId}`, {
        method: 'DELETE',
        headers: {
            'X-CSRF-TOKEN': csrfToken
        }
    })
    .then(response => response.json())
    .then(data => {
        showAlert(data.message);
        renderProducts(data);
    })
    .catch(error => {
        console.error(error);
    })
    .finally(() => {
        if (deleteButton) {
            deleteButton.disabled = false;
        }
    });
}

productTableBody.addEventListener('click', function (event) {
    const editButton = event.target.closest('.edit-product');
    const updateButton = event.target.closest('.update-product');
    const cancelButton = event.target.closest('.cancel-product');
    if (editButton) {
        editProduct(editButton.closest('tr'));
    }
    if (updateButton) {
        updateProduct(updateButton.closest('tr'));
    }
    if (cancelButton) {
        cancelEdit();
    }
});

function editProduct(row) {
    if (editingRow === row) {
        return;
    }
    cancelEdit();
    editingRow = row;
    originalRowContent = row.innerHTML;
    const cells = row.cells;
    const productName = cells[0].textContent;
    const quantity = cells[1].textContent;
    const price = cells[2].textContent;
    cells[0].replaceChildren(
        createInput('text', productName, 'product_name')
    );
    cells[1].replaceChildren(
        createInput('number', quantity, 'quantity')
    );
    cells[2].replaceChildren(
        createInput('number', price, 'price')
    );

    cells[5].innerHTML = `
        <button type="button"
            class="btn btn-success btn-sm update-product">
            Update
        </button>
        <button type="button"
            class="btn btn-secondary btn-sm cancel-product">
            Cancel
        </button>
    `;
}

function cancelEdit() {
    if (editingRow) {
        editingRow.innerHTML = originalRowContent;

        editingRow = null;
        originalRowContent = null;
    }
}


function createInput(type, value, name) {
    const input = document.createElement('input');

    input.type = type;
    input.name = name;
    input.value = value;
    input.className = 'form-control form-control-sm';
    input.required = true;

    if (type === 'number') {
        input.min = '0';
        input.step = name === 'price' ? '0.01' : '1';
    }

    return input;
}

function updateProduct(row) {
    const cells = row.cells;
    const productName = cells[0].querySelector('input').value;
    const quantity = cells[1].querySelector('input').value;
    const price = cells[2].querySelector('input').value;
    fetch(`${productUrl}/${row.dataset.id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': csrfToken
        },
        body: JSON.stringify({
            product_name: productName,
            quantity: quantity,
            price: price
        })
    })
    .then(response => response.json())
    .then(data => {
        showAlert(data.message);
        renderProducts(data);
    })
    .catch(error => {
        console.error(error);
    });
}


