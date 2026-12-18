const productForm = document.getElementById('productForm');
const submitBtn = document.getElementById('submitBtn');
const productTableBody = document.getElementById('productTableBody');
const grandTotal = document.getElementById('grandTotal');
const alertContainer = document.getElementById('alertContainer');
const productUrl = productForm.dataset.url;
const csrfToken = document.querySelector('meta[name="csrf-token"]').getAttribute('content');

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
    productTableBody.innerHTML = '';
    products.forEach(product => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${product.product_name}</td>
            <td>${product.quantity}</td>
            <td>${product.price}</td>
            <td>${ product.created_at }</td>
            <td>${product.total}</td>
            <td><a href="#" class="btn btn-danger btn-sm delete-product" data-id="${product.id}" onclick="if(!confirm('Are you sure you want to delete this product?')){return false;}else{deleteProduct('${product.id}');}">Delete</a></td>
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
