<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>{{ config('app.name') }}</title>
    <link href="{{ asset('assets/bootstrap-5.0.2-dist/css/bootstrap.min.css') }}" rel="stylesheet">
</head>
{{-- User Whole Page for Product Inventory Management by copying code snippets from bootstrap docs --}}
<body class="bg-light">
    <div class="container py-5">
        <div class="mb-4">
            <h1 class="h2 fw-bold">Product Inventory</h1>
            <p class="text-muted mb-0">Manage your product inventory.</p>
        </div>
        <hr class="mb-4">
        <div id="alertContainer"></div>
        <div class="card shadow-sm mb-4">
            <div class="card-body p-4">
                <h2 class="h5 fw-bold mb-4" id="formTitle">Add Product</h2>
                <form id="productForm" data-url="{{ route('ajax.products.store') }}">
                    @csrf
                    <input type="hidden" name="product_id" id="product_id">
                    <div class="row g-3">
                        <!-- Product Name -->
                        <div class="col-md-4">
                            <label for="product_name" class="form-label">Product name</label>
                            <input type="text" class="form-control" name="product_name" id="product_name" placeholder="Product name" maxlength="255" required>
                        </div>

                        <!-- Quantity -->
                        <div class="col-md-4">
                            <label for="quantity" class="form-label">Quantity in stock</label>
                            <input type="number" class="form-control" name="quantity" id="quantity" placeholder="Quantity" min="0" step="1" required>
                        </div>

                        <!-- Price -->
                        <div class="col-md-4">
                            <label for="price" class="form-label">Price per item</label>

                            <input type="number" class="form-control" name="price" id="price" placeholder="0.00" min="0" step="0.01" required>
                        </div>
                        <div class="col-12">
                            <button type="submit" class="btn btn-primary" id="submitBtn">Add Product</button>
                            <button type="button" class="btn btn-secondary d-none" id="cancelEditBtn">Cancel</button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
        <!-- Records -->
        <div class="card shadow-sm">
            <div class="card-body p-4">
                <h2 class="h5 fw-bold mb-4">Inventory Records</h2>
                <div class="table-responsive">
                    <table class="table table-hover align-middle mb-0">
                        <thead class="table-light">
                            <tr>
                                <th scope="col">Product name</th>
                                <th scope="col">Quantity in stock</th>
                                <th scope="col">Price per item</th>
                                <th scope="col">Datetime submitted</th>
                                <th scope="col">Total value number</th>
                                <th scope="col">Action</th>
                            </tr>
                        </thead>
                        <tbody id="productTableBody">
                            <tr>
                                <td colspan="6" class="text-center text-muted py-4">No products added yet.</td>
                            </tr>
                        </tbody>
                        <tfoot class="table-light fw-bold">
                            <tr>
                                <td colspan="4">Grand total</td>
                                <td id="grandTotal">0.00</td>
                                <td></td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    </div>
    <script src="{{ asset('assets/bootstrap-5.0.2-dist/js/bootstrap.bundle.min.js') }}"></script>
    <script src="{{ asset('assets/js/products.js') }}"></script>
</body>
</html>
