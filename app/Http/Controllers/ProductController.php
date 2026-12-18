<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\ProductService;


class ProductController extends Controller
{
    public function __construct(private ProductService $productService) {

    }

    public function getProducts() {
        try {
            $data = ['success' => true, 'message' => 'Products retrieved successfully', 'products' => $this->productService->getAll(), 'grand_total' => $this->productService->getGrandTotal()];
        } catch (\Throwable $th) {
            $data = ['success' => false, 'message' => $th->getMessage()];
        }
        return response()->json($data);
    }

    public function store(Request $request) {
        $validated = $request->validate([
            'product_name' => 'required|string|max:255',
            'quantity' => 'required|integer|min:0',
            'price' => 'required|numeric|min:0|decimal:0,2',
        ]);
        try {
            $this->productService->create($validated);
            $data = ['success' => true, 'message' => 'Product created successfully', 'products' => $this->productService->getAll(), 'grand_total' => $this->productService->getGrandTotal()];
        } catch (\Throwable $th) {
            $data = ['success' => false, 'message' => $th->getMessage()];
        }
        return response()->json($data);
    }

    public function update(Request $request, string $id) {
        $validated = $request->validate([
            'product_name' => 'required|string|max:255',
            'quantity' => 'required|integer|min:0',
            'price' => 'required|numeric|min:0|decimal:0,2',
        ]);
        try {
            $this->productService->update($id, $validated);
            $data = ['success' => true, 'message' => 'Product updated successfully', 'products' => $this->productService->getAll(), 'grand_total' => $this->productService->getGrandTotal()];
        } catch (\Throwable $th) {
            $data = ['success' => false, 'message' => $th->getMessage()];
        }
        return response()->json($data);
    }

    public function destroy(string $id) {
        try {
            $this->productService->delete($id);
            $data = ['success' => true, 'message' => 'Product deleted successfully', 'products' => $this->productService->getAll(), 'grand_total' => $this->productService->getGrandTotal()];
        } catch (\Throwable $th) {
            $data = ['success' => false, 'message' => $th->getMessage()];
        }
        return response()->json($data);
    }
}
