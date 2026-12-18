<?php

use App\Http\Controllers\Api\ChartDataController;
use App\Http\Controllers\Excel\ExcelController;
use App\Http\Controllers\Web\ChartPageController;
use Illuminate\Support\Facades\Route;

Route::prefix('excel')->name('excel.')->group(function (): void {
    Route::get('upload/{id}', [ExcelController::class, 'upload']);
    Route::get('sheets/{id}', [ExcelController::class, 'showSheets']);
    Route::get('json/{id}', [ExcelController::class, 'extractId']);
});

Route::get('/', ChartPageController::class);
Route::prefix('api/chart')->name('api.chart.')->group(function (): void {
    Route::get('reports', [ChartDataController::class, 'catalog'])->name('reports');
    Route::get('latest', [ChartDataController::class, 'latest'])->name('latest');
    Route::get('data-by-id/{id}', [ChartDataController::class, 'reportSheets'])->whereNumber('id')->name('report-sheets');
    Route::get('data/{title}', [ChartDataController::class, 'search'])->name('search');
});

Route::get('/test', function () {});
