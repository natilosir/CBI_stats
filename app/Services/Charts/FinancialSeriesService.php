<?php

namespace App\Services\Charts;

use App\Models\Financial;
use Hekmatinasser\Verta\Verta;

class FinancialSeriesService
{
    private const DATASET_KEYS = [
        'value',
        'growth',
        'growth_yoy',
        'growth_end',
        'share_current',
        'share_previous',
        'share_growth_end',
    ];

    public function getForTitle(string $title): ?array
    {
        $items = Financial::query()->setEagerLoads([])
            ->where('title', $title)
            ->orderBy('month')
            ->orderByDesc('report_id')
            ->orderByDesc('id')
            ->get()
            ->unique(fn ($item) => $item->title . '|' . $item->month)
            ->values();

        if ($items->isEmpty()) {
            return null;
        }

        $labels = [];
        $periods = [];
        $datasets = array_fill_keys(self::DATASET_KEYS, []);

        foreach ($items as $item) {
            $jalali = Verta::parse($item->month);
            $labels[] = $jalali->format('F Y');
            $periods[] = (string) $item->month;

            foreach (self::DATASET_KEYS as $key) {
                $rawValue = $item->{$key};
                $datasets[$key][] = is_numeric($rawValue) ? (float) $rawValue : null;
            }
        }

        return [
            'title' => $title,
            'labels' => $labels,
            'periods' => $periods,
            'datasets' => $datasets,
            'period_count' => count($labels),
        ];
    }
}
