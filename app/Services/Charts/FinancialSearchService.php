<?php

namespace App\Services\Charts;

use App\Models\Financial;

class FinancialSearchService
{
    public function findBestMatch(string $rawQuery): ?array
    {
        $query = $this->normalize($rawQuery);
        if ($query === '') {
            return null;
        }

        $tokens = array_values(array_unique(array_filter(preg_split('/\s+/u', $query) ?: [])));

        $candidates = Financial::query()->setEagerLoads([])
            ->select(['id', 'report_id', 'title', 'month', 'level'])
            ->where(function ($builder) use ($query, $tokens): void {
                $builder->where('title', 'LIKE', '%' . $query . '%');
                foreach ($tokens as $token) {
                    $builder->orWhere('title', 'LIKE', '%' . $token . '%');
                }
            })
            ->orderByRaw('CASE WHEN title = ? THEN 0 ELSE 1 END', [$rawQuery])
            ->limit(750)
            ->get()
            ->unique('title')
            ->values();

        if ($candidates->isEmpty()) {
            return null;
        }

        $ranked = $candidates
            ->map(fn (Financial $item) => $this->scoreCandidate($item, $query, $tokens))
            ->sort(function (array $left, array $right): int {
                return ($right['score'] <=> $left['score'])
                    ?: (mb_strlen($left['normalized_title']) <=> mb_strlen($right['normalized_title']))
                    ?: ((int) $left['item']->level <=> (int) $right['item']->level);
            })
            ->values();

        $best = $ranked->first();
        if (!$best || $best['score'] < 1) {
            return null;
        }

        return [
            'title' => $best['item']->title,
            'score' => $best['score'],
            'query' => $query,
            'alternatives' => $ranked->take(6)->map(fn (array $entry) => [
                'title' => $entry['item']->title,
                'score' => $entry['score'],
            ])->all(),
        ];
    }

    private function scoreCandidate(Financial $item, string $query, array $tokens): array
    {
        $normalizedTitle = $this->normalize($item->title);
        $titleTokens = array_values(array_unique(array_filter(
            preg_split('/\s+/u', $normalizedTitle) ?: []
        )));

        if ($normalizedTitle === $query) {
            $score = 10000;
        } elseif (in_array($query, $titleTokens, true)) {
            $score = 9000;
        } elseif (str_starts_with($normalizedTitle, $query . ' ')) {
            $score = 8500;
        } elseif (str_contains($normalizedTitle, ' ' . $query . ' ')) {
            $score = 8200;
        } elseif (str_contains($normalizedTitle, $query)) {
            $score = 7600;
        } else {
            $matchedTokens = 0;
            foreach ($tokens as $token) {
                if (in_array($token, $titleTokens, true)) {
                    $matchedTokens++;
                } elseif (str_contains($normalizedTitle, $token)) {
                    $matchedTokens += 0.65;
                }
            }

            $coverage = count($tokens) ? $matchedTokens / count($tokens) : 0;
            $score = (int) round(5000 * $coverage);
            if ($coverage === 1.0) {
                $score += 500;
            }
        }

        $score -= min(100, max(0, count($titleTokens) - count($tokens)) * 5);

        return [
            'item' => $item,
            'score' => $score,
            'normalized_title' => $normalizedTitle,
        ];
    }

    public function normalize(string $value): string
    {
        $value = mb_strtolower($value, 'UTF-8');
        $value = strtr($value, [
            'ي' => 'ی', 'ى' => 'ی', 'ئ' => 'ی', 'ك' => 'ک',
            'ؤ' => 'و', 'أ' => 'ا', 'إ' => 'ا',
            '٠' => '۰', '١' => '۱', '٢' => '۲', '٣' => '۳',
            '٤' => '۴', '٥' => '۵', '٦' => '۶', '٧' => '۷',
            '٨' => '۸', '٩' => '۹',
        ]);

        $value = preg_replace('/[\x{064B}-\x{065F}\x{0670}\x{0640}]/u', '', $value);
        $value = preg_replace('/[\x{200B}-\x{200D}\x{FEFF}]/u', '', $value);
        $value = preg_replace('/[\x{00A0}\x{2000}-\x{200A}\x{202F}]/u', ' ', $value);
        $value = preg_replace('/[^\p{L}\p{N}\s]+/u', ' ', $value);
        $value = preg_replace('/\s+/u', ' ', $value);

        return trim($value);
    }
}
