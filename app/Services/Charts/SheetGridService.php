<?php

namespace App\Services\Charts;

use App\Models\CBI\Report;
use App\Models\CBI\Sheet;

class SheetGridService
{
    public function getForReport(Report $report): array
    {
        $sheetGrids = [];

        Sheet::query()
            ->where('report_id', $report->id)
            ->with([
                'rows' => fn ($query) => $query->orderBy('row_index'),
                'rows.cells' => fn ($query) => $query->orderBy('column_index'),
                'rows.cells.dictionary',
                'name',
            ])
            ->orderBy('index')
            ->chunk(30, function ($sheets) use (&$sheetGrids): void {
                foreach ($sheets as $sheet) {
                    $totalRows = (int) ($sheet->total_rows ?? 0);
                    $totalColumns = (int) ($sheet->total_columns ?? 0);
                    $grid = [];

                    foreach ($sheet->rows as $row) {
                        $rowIndex = (int) $row->row_index;
                        $totalRows = max($totalRows, $rowIndex);

                        foreach ($row->cells as $cell) {
                            $columnIndex = (int) $cell->column_index;
                            $totalColumns = max(
                                $totalColumns,
                                $columnIndex + (int) ($cell->col_span ?? 1) - 1
                            );
                            $grid[$rowIndex][$columnIndex] = $cell;
                        }
                    }

                    $sheetGrids[$sheet->id] = [
                        'sheet' => $sheet,
                        'grid' => $grid,
                        'totalRows' => $totalRows,
                        'totalCols' => $totalColumns,
                    ];
                }
            });

        return $sheetGrids;
    }
}
