<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CBI\Report;
use App\Services\Charts\FinancialSearchService;
use App\Services\Charts\FinancialSeriesService;
use App\Services\Charts\ReportCatalogService;
use App\Services\Charts\SheetGridService;
use Illuminate\Http\JsonResponse;

class ChartDataController extends Controller
{
    public function __construct(
        private readonly ReportCatalogService $reportCatalog,
        private readonly SheetGridService $sheetGrid,
        private readonly FinancialSearchService $financialSearch,
        private readonly FinancialSeriesService $financialSeries,
    ) {
    }

    public function catalog(): JsonResponse
    {
        return response()->json($this->reportCatalog->getCatalog());
    }

    public function latest(): JsonResponse
    {
        $report = $this->reportCatalog->findLatestStoredReport();

        if (!$report) {
            return response()->json(['error' => 'هنوز گزارشی ثبت نشده است.'], 404);
        }

        return response()->json($this->sheetGrid->getForReport($report));
    }

    public function reportSheets(int $id): JsonResponse
    {
        $report = Report::query()->find($id);

        if (!$report) {
            return response()->json(['error' => 'گزارش موردنظر پیدا نشد.'], 404);
        }

        return response()->json($this->sheetGrid->getForReport($report));
    }

    public function search(string $title): JsonResponse
    {
        $query = trim($title);
        if ($query === '') {
            return response()->json(['error' => 'عبارت جستجو خالی است.'], 422);
        }

        $match = $this->financialSearch->findBestMatch($query);
        if (!$match) {
            return response()->json([
                'error' => 'مورد مرتبطی برای عبارت جستجو پیدا نشد.',
                'query' => $this->financialSearch->normalize($query),
            ], 404);
        }

        $series = $this->financialSeries->getForTitle($match['title']);
        if (!$series) {
            return response()->json(['error' => 'داده‌ای برای این عنوان یافت نشد.'], 404);
        }

        $series['search'] = [
            'query' => $match['query'],
            'matched_title' => $match['title'],
            'score' => $match['score'],
            'alternatives' => $match['alternatives'],
        ];

        return response()->json($series);
    }
}
