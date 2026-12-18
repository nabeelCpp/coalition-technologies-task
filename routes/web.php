<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('products');
});

# ajax Product routes
Route::prefix('ajax/products')->name('ajax.products.')->group(function () {
    Route::get('/', [\App\Http\Controllers\ProductController::class, 'getProducts'])->name('get');
    Route::post('/', [\App\Http\Controllers\ProductController::class, 'store'])->name('store');
    Route::put('/{id}', [\App\Http\Controllers\ProductController::class, 'update'])->name('update');
    Route::delete('/{id}', [\App\Http\Controllers\ProductController::class, 'destroy'])->name('destroy');
});
