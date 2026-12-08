<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\Export;
use Maatwebsite\Excel\Concerns\WithMultipleSheets;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithTitle;

class AnalyticsReportExport implements Export, WithMultipleSheets
{
    protected $report;

    public function __construct(array $report)
    {
        $this->report = $report;
    }

    public function sheets(): array
    {
        return [
            new AnalyticsReportSheet(
                'Summary',
                [
                    ['Start Date', $this->report['filters']['start_date']],
                    ['End Date', $this->report['filters']['end_date']],
                    ['Total Tickets', $this->report['summary']['total']],
                    ['Open', $this->report['summary']['open']],
                    ['Pending', $this->report['summary']['pending']],
                    ['In Progress', $this->report['summary']['in_progress']],
                    ['Resolved', $this->report['summary']['resolved']],
                    ['Closed', $this->report['summary']['closed']],
                    [
                        'Average Resolution Hours',
                        $this->report['average_resolution_hours'] ?? 'N/A'
                    ],
                ]
            ),

            new AnalyticsReportSheet(
                'Monthly Trends',
                collect($this->report['monthly_trend'])
                    ->map(fn ($item) => [
                        $item->month,
                        $item->label,
                        $item->total,
                    ])
                    ->toArray(),
                ['Month', 'Label', 'Total Tickets']
            ),

            new AnalyticsReportSheet(
                'Facilities',
                collect($this->report['facilities'])
                    ->map(fn ($item) => [
                        $item->name,
                        $item->total,
                    ])
                    ->toArray(),
                ['Facility', 'Total Tickets']
            ),

            new AnalyticsReportSheet(
                'Staff Performance',
                collect($this->report['staff_performance'])
                    ->map(fn ($item) => [
                        $item->staff_name,
                        $item->total_assigned,
                        $item->total_resolved,
                    ])
                    ->toArray(),
                ['Staff Name', 'Total Assigned', 'Total Resolved']
            ),
        ];
    }
}

class AnalyticsReportSheet implements FromArray, WithHeadings, WithTitle
{
    protected $title;
    protected $rows;
    protected $headings;

    public function __construct(
        string $title,
        array $rows,
        array $headings = ['Metric', 'Value']
    ) {
        $this->title = $title;
        $this->rows = $rows;
        $this->headings = $headings;
    }

    public function array(): array
    {
        return $this->rows;
    }

    public function headings(): array
    {
        return $this->headings;
    }

    public function title(): string
    {
        return $this->title;
    }
}
