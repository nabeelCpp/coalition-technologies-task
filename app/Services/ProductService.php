<?php

namespace App\Services;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ProductService
{
    private string $filename = 'products.json';
    /**
     * Create a new class instance.
     */
    public function __construct()
    {
        //
    }

    /**
     * @author M Nabeel Arshad
     * Get all products from the storage.
     *
     * @return array
     */
    public function getAll(): array
    {
        if (!Storage::exists($this->filename)) {
            return [];
        }
        $content = Storage::get($this->filename);
        $products = json_decode($content, true) ?? [];
        if($products) {
            # return records ordered by submission datetime
            usort($products, function($a, $b) {
                return strtotime($b['submitted_at']) <=> strtotime($a['submitted_at']);
            });
            return $products;
        }
        return [];
    }

    /**
     * @author M Nabeel Arshad
     * Save an array of products to the storage.
     *
     * @param array $products
     * @return void
     */
    public function saveAll(array $products): void
    {
        Storage::put($this->filename, json_encode($products, JSON_PRETTY_PRINT));
    }

    /**
     * @author M Nabeel Arshad
     * Create a new product and save to storage.
     *
     * @param array $product
     * @return void
     */
    public function create(array $product): void
    {
        $product['id'] = Str::uuid()->toString();
        $product['submitted_at'] = now()->toDateTimeString();
        $product['total'] = $product['price'] * $product['quantity'];
        $existingProducts = $this->getAll();
        $existingProducts[] = $product;
        $this->saveAll($existingProducts);
    }

    /**
     * @author M Nabeel Arshad
     * Get a single product by its ID.
     *
     * @param string $id
     * @return array|null
     */
    public function find(string $id): ?array
    {
        $products = $this->getAll();
        foreach ($products as $product) {
            if ($product['id'] === $id) {
                return $product;
            }
        }
        return null;
    }

    /**
     * @author M Nabeel Arshad
     * Delete a product by its ID.
     *
     * @param string $id
     * @return void
     */
    public function delete(string $id): void
    {
        $products = $this->getAll();
        $products = array_filter($products, fn($product) => $product['id'] !== $id);
        $this->saveAll(array_values($products));
    }

    /**
     * @author M Nabeel Arshad
     * Update an existing product by its ID.
     *
     * @param string $id
     * @param array $data
     * @return void
     */
    public function update(string $id, array $data): void
    {
        $products = $this->getAll();
        foreach ($products as &$product) {
            if ($product['id'] === $id) {
                $product = array_merge($product, $data);
                $product['total'] = $product['price'] * $product['quantity'];
                $product['submitted_at'] = now()->toDateTimeString();
                break;
            }
        }
        $this->saveAll($products);
    }

    /**
     * @author M Nabeel Arshad
     * Get grand total of all products.
     *
     * @return string
     */
    public function getGrandTotal(): string
    {
        $products = $this->getAll();
        $sum = collect($products)->sum('total');
        return number_format($sum, 2);
    }
}
