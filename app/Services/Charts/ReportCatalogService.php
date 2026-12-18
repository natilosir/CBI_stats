<?php

namespace App\Services\Charts;

use App\Models\CBI\Report;

class ReportCatalogService
{
    private const MONTH_NUMBERS = [
        'فروردین' => '01', 'اردیبهشت' => '02', 'خرداد' => '03',
        'تیر' => '04', 'مرداد' => '05', 'شهریور' => '06',
        'مهر' => '07', 'آبان' => '08', 'آذر' => '09',
        'دی' => '10', 'بهمن' => '11', 'اسفند' => '12',
    ];

    public function findLatestStoredReport(): ?Report
    {
        return Report::query()
            ->whereNull('error')
            ->whereHas('sheets')
            ->latest('id')
            ->first();
    }

    public function getCatalog(): array
    {
        $reports = Report::query()
            ->whereNull('error')
            ->with(['sheets.name'])
            ->orderByDesc('id')
            ->get()
            ->map(fn (Report $report) => $this->mapReport($report))
            ->filter(fn (array $report) => $report['year'] && $report['month_number'])
            ->values();

        return [
            'years' => $reports->pluck('year')->unique()->sortDesc()->values(),
            'reports' => $reports,
        ];
    }

    private function mapReport(Report $report): array
    {
        $fileKey = preg_replace(
            '/\D+/',
            '',
            pathinfo((string) $report->file_name, PATHINFO_FILENAME)
        );

        $year = strlen($fileKey) >= 6 ? substr($fileKey, 0, 4) : null;
        $monthNumber = strlen($fileKey) >= 6 ? substr($fileKey, 4, 2) : null;
        $monthNumber = self::MONTH_NUMBERS[$report->period] ?? $monthNumber;

        if (!$year && preg_match('/(13|14)\d{2}/u', (string) $report->title, $match)) {
            $year = $match[0];
        }

        $sheets = $report->sheets
            ->sortBy('index')
            ->map(fn ($sheet) => [
                'id' => (int) $sheet->id,
                'index' => (int) $sheet->index,
                'name' => $sheet->name?->value ?? ('شیت ' . ((int) $sheet->index + 1)),
                'rows' => (int) $sheet->total_rows,
                'columns' => (int) $sheet->total_columns,
            ])
            ->values();

        return [
            'id' => (int) $report->id,
            'title' => (string) ($report->title ?: 'گزارش مالی'),
            'period' => (string) $report->period,
            'year' => $year,
            'month_number' => $monthNumber,
            'month_label' => (string) $report->period,
            'period_key' => ($year && $monthNumber)
                ? $year . str_pad($monthNumber, 2, '0', STR_PAD_LEFT)
                : null,
            'sheets' => $sheets,
        ];
    }
}
