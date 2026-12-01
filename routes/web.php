<?php

use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

Route::middleware(['auth'])->group(function () {
    // OFFICES
    Route::middleware(['permission:offices.view'])->get('offices', [\App\Http\Controllers\OfficeController::class, 'index'])->name('offices.index');
    Route::middleware(['permission:offices.create'])->post('offices', [\App\Http\Controllers\OfficeController::class, 'store'])->name('offices.store');
    Route::middleware(['permission:offices.edit'])->put('offices/{office}', [\App\Http\Controllers\OfficeController::class, 'update'])->name('offices.update');
    Route::middleware(['permission:offices.delete'])->delete('offices/{office}', [\App\Http\Controllers\OfficeController::class, 'destroy'])->name('offices.destroy');

    // POSITIONS
    Route::middleware(['permission:positions.view'])->get('positions', [\App\Http\Controllers\PositionController::class, 'index'])->name('positions.index');
    Route::middleware(['permission:positions.create'])->post('positions', [\App\Http\Controllers\PositionController::class, 'store'])->name('positions.store');
    Route::middleware(['permission:positions.edit'])->put('positions/{position}', [\App\Http\Controllers\PositionController::class, 'update'])->name('positions.update');
    Route::middleware(['permission:positions.delete'])->delete('positions/{position}', [\App\Http\Controllers\PositionController::class, 'destroy'])->name('positions.destroy');

    // MODELS
    Route::middleware(['permission:models.view'])->get('models', [\App\Http\Controllers\ModelController::class, 'index'])->name('models.index');
    Route::middleware(['permission:models.create'])->post('models', [\App\Http\Controllers\ModelController::class, 'store'])->name('models.store');
    Route::middleware(['permission:models.edit'])->put('models/{model}', [\App\Http\Controllers\ModelController::class, 'update'])->name('models.update');
    Route::middleware(['permission:models.delete'])->delete('models/{model}', [\App\Http\Controllers\ModelController::class, 'destroy'])->name('models.destroy');

    // BRANDS
    Route::middleware(['permission:brands.view'])->get('brands', [\App\Http\Controllers\BrandController::class, 'index'])->name('brands.index');
    Route::middleware(['permission:brands.create'])->post('brands', [\App\Http\Controllers\BrandController::class, 'store'])->name('brands.store');
    Route::middleware(['permission:brands.edit'])->put('brands/{brand}', [\App\Http\Controllers\BrandController::class, 'update'])->name('brands.update');
    Route::middleware(['permission:brands.delete'])->delete('brands/{brand}', [\App\Http\Controllers\BrandController::class, 'destroy'])->name('brands.destroy');

    // TYPES
    Route::middleware(['permission:types.view'])->get('types', [\App\Http\Controllers\TypeController::class, 'index'])->name('types.index');
    Route::middleware(['permission:types.create'])->post('types', [\App\Http\Controllers\TypeController::class, 'store'])->name('types.store');
    Route::middleware(['permission:types.edit'])->put('types/{type}', [\App\Http\Controllers\TypeController::class, 'update'])->name('types.update');
    Route::middleware(['permission:types.delete'])->delete('types/{type}', [\App\Http\Controllers\TypeController::class, 'destroy'])->name('types.destroy');

    // OEMS
    Route::middleware(['permission:oems.view'])->get('oems', [\App\Http\Controllers\OemController::class, 'index'])->name('oems.index');
    Route::middleware(['permission:oems.create'])->post('oems', [\App\Http\Controllers\OemController::class, 'store'])->name('oems.store');
    Route::middleware(['permission:oems.edit'])->put('oems/{oem}', [\App\Http\Controllers\OemController::class, 'update'])->name('oems.update');
    Route::middleware(['permission:oems.delete'])->delete('oems/{oem}', [\App\Http\Controllers\OemController::class, 'destroy'])->name('oems.destroy');

    // PROPERTIES (Property Registration)
    Route::middleware(['permission:properties.view'])->get('properties', [\App\Http\Controllers\PropertyController::class, 'index'])->name('properties.index');
    Route::middleware(['permission:properties.view'])->get('properties/item-options', [\App\Http\Controllers\PropertyController::class, 'itemOptions'])->name('properties.item-options');
    Route::middleware(['permission:properties.create'])->get('properties/create', [\App\Http\Controllers\PropertyController::class, 'create'])->name('properties.create');
    Route::middleware(['permission:properties.create'])->post('properties', [\App\Http\Controllers\PropertyController::class, 'store'])->name('properties.store');
    Route::middleware(['permission:properties.edit'])->get('properties/{property}/edit', [\App\Http\Controllers\PropertyController::class, 'edit'])->name('properties.edit');
    Route::middleware(['permission:properties.edit'])->put('properties/{property}', [\App\Http\Controllers\PropertyController::class, 'update'])->name('properties.update');
    Route::middleware(['permission:properties.delete'])->delete('properties/{property}', [\App\Http\Controllers\PropertyController::class, 'destroy'])->name('properties.destroy');

    // ITEMS
    Route::middleware(['permission:items.view'])->get('items', [\App\Http\Controllers\ItemController::class, 'index'])->name('items.index');
    Route::middleware(['permission:items.view'])->get('items/check-name', [\App\Http\Controllers\ItemController::class, 'checkName'])->name('items.check-name');
    Route::middleware(['permission:items.view'])->get('items/component-options', [\App\Http\Controllers\ItemController::class, 'componentOptions'])->name('items.component-options');
    Route::middleware(['permission:items.create'])->get('items/create', [\App\Http\Controllers\ItemController::class, 'create'])->name('items.create');
    Route::middleware(['permission:items.create'])->get('items/import', [\App\Http\Controllers\ItemController::class, 'importPage'])->name('items.import-page');
    Route::middleware(['permission:items.create'])->post('items/import', [\App\Http\Controllers\ItemController::class, 'import'])->name('items.import');
    Route::middleware(['permission:items.create'])->post('items', [\App\Http\Controllers\ItemController::class, 'store'])->name('items.store');
    Route::middleware(['permission:items.edit'])->get('items/{item}/edit', [\App\Http\Controllers\ItemController::class, 'edit'])->name('items.edit');
    Route::middleware(['permission:items.edit'])->put('items/{item}', [\App\Http\Controllers\ItemController::class, 'update'])->name('items.update');
    Route::middleware(['permission:items.delete'])->delete('items/{item}', [\App\Http\Controllers\ItemController::class, 'destroy'])->name('items.destroy');
    Route::middleware(['permission:items.edit'])->delete('items/{item}/images/{image}', [\App\Http\Controllers\ItemController::class, 'destroyImage'])->name('items.images.destroy');
    Route::middleware(['permission:items.edit'])->delete('items/{item}/attachments/{attachment}', [\App\Http\Controllers\ItemController::class, 'destroyAttachment'])->name('items.attachments.destroy');
    Route::middleware(['permission:items.edit'])->post('items/{item}/restore', [\App\Http\Controllers\ItemController::class, 'restore'])->name('items.restore');
    Route::middleware(['permission:items.view'])->get('items/{item}', [\App\Http\Controllers\ItemController::class, 'show'])->name('items.show');

    // ISSUANCES (PAR/ICS)
    Route::middleware(['permission:issuances.view'])->get('issuances', [\App\Http\Controllers\PropertyIssuanceController::class, 'index'])->name('issuances.index');
    Route::middleware(['permission:issuances.view'])->get('issuances/property-options', [\App\Http\Controllers\PropertyIssuanceController::class, 'propertyOptions'])->name('issuances.property-options');
    Route::middleware(['permission:issuances.view'])->get('issuances/{issuance}/print', [\App\Http\Controllers\PropertyIssuanceController::class, 'print'])->name('issuances.print');
    Route::middleware(['permission:issuances.create'])->get('issuances/create', [\App\Http\Controllers\PropertyIssuanceController::class, 'create'])->name('issuances.create');
    Route::middleware(['permission:issuances.create'])->post('issuances', [\App\Http\Controllers\PropertyIssuanceController::class, 'store'])->name('issuances.store');
    Route::middleware(['permission:issuances.edit'])->get('issuances/{issuance}/edit', [\App\Http\Controllers\PropertyIssuanceController::class, 'edit'])->name('issuances.edit');
    Route::middleware(['permission:issuances.edit'])->put('issuances/{issuance}', [\App\Http\Controllers\PropertyIssuanceController::class, 'update'])->name('issuances.update');
    Route::middleware(['permission:issuances.delete'])->delete('issuances/{issuance}', [\App\Http\Controllers\PropertyIssuanceController::class, 'destroy'])->name('issuances.destroy');
    Route::middleware(['permission:issuances.delete'])->post('issuances/{issuance}/cancel', [\App\Http\Controllers\PropertyIssuanceController::class, 'cancel'])->name('issuances.cancel');
    Route::middleware(['permission:classifications.view'])->get('classifications', [\App\Http\Controllers\ClassificationController::class, 'index'])->name('classifications.index');
    Route::middleware(['permission:classifications.create'])->post('classifications', [\App\Http\Controllers\ClassificationController::class, 'store'])->name('classifications.store');
    Route::middleware(['permission:classifications.edit'])->put('classifications/{classification}', [\App\Http\Controllers\ClassificationController::class, 'update'])->name('classifications.update');
    Route::middleware(['permission:classifications.delete'])->delete('classifications/{classification}', [\App\Http\Controllers\ClassificationController::class, 'destroy'])->name('classifications.destroy');

    // CATEGORIES
    Route::middleware(['permission:categories.view'])->get('categories', [\App\Http\Controllers\CategoryController::class, 'index'])->name('categories.index');
    Route::middleware(['permission:categories.create'])->post('categories', [\App\Http\Controllers\CategoryController::class, 'store'])->name('categories.store');
    Route::middleware(['permission:categories.edit'])->put('categories/{category}', [\App\Http\Controllers\CategoryController::class, 'update'])->name('categories.update');
    Route::middleware(['permission:categories.delete'])->delete('categories/{category}', [\App\Http\Controllers\CategoryController::class, 'destroy'])->name('categories.destroy');

    // UNITS
    Route::middleware(['permission:units.view'])->get('units', [\App\Http\Controllers\UnitController::class, 'index'])->name('units.index');
    Route::middleware(['permission:units.create'])->post('units', [\App\Http\Controllers\UnitController::class, 'store'])->name('units.store');
    Route::middleware(['permission:units.edit'])->put('units/{unit}', [\App\Http\Controllers\UnitController::class, 'update'])->name('units.update');
    Route::middleware(['permission:units.delete'])->delete('units/{unit}', [\App\Http\Controllers\UnitController::class, 'destroy'])->name('units.destroy');
});

require __DIR__.'/settings.php';
