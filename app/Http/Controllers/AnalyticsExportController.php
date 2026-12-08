<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use App\Models\Ticket;
use Carbon\Carbon;
use Barryvdh\DomPDF\Facade\Pdf;
use Maatwebsite\Excel\Facades\Excel;
use App\Exports\AnalyticsReportExport;

class AnalyticsExportController extends Controller
{
    /**
     * Build analytics data using the selected date range.
     */
    private function getReportData(Request $request)
    {
        $validated = $request->validate([
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
        ]);

        $startDate = $validated['start_date']
            ?? Carbon::today()->subMonths(11)->startOfMonth()->toDateString();

        $endDate = $validated['end_date']
            ?? Carbon::today()->toDateString();

        $start = Carbon::parse($startDate)->startOfDay();
        $end = Carbon::parse($endDate)->endOfDay();

        $baseQuery = Ticket::query()
            ->whereBetween('tickets.created_at', [$start, $end]);

        // SUMMARY
        $summary = [
            'total' => (clone $baseQuery)->count(),

            'open' => (clone $baseQuery)
                ->where('tickets.status', 'open')->count(),

            'pending' => (clone $baseQuery)
                ->where('tickets.status', 'pending')->count(),

            'in_progress' => (clone $baseQuery)
                ->where('tickets.status', 'in_progress')->count(),

            'resolved' => (clone $baseQuery)
                ->where('tickets.status', 'resolved')->count(),

            'closed' => (clone $baseQuery)
                ->where('tickets.status', 'closed')->count(),
        ];

        // MONTHLY TRENDS
        $monthlyTrend = (clone $baseQuery)
            ->selectRaw("
                DATE_FORMAT(tickets.created_at, '%Y-%m') as month,
                DATE_FORMAT(tickets.created_at, '%b %Y') as label,
                COUNT(*) as total
            ")
            ->groupBy('month', 'label')
            ->orderBy('month')
            ->get();

        // FACILITIES
        $facilities = (clone $baseQuery)
            ->leftJoin(
                'facilities',
                'tickets.facility_id',
                '=',
                'facilities.id'
            )
            ->selectRaw("
                COALESCE(facilities.name, 'Unknown Facility') as name,
                COUNT(tickets.id) as total
            ")
            ->groupBy('facilities.id', 'facilities.name')
            ->orderByDesc('total')
            ->get();

        // STAFF PERFORMANCE
        $staffPerformance = (clone $baseQuery)
            ->whereNotNull('tickets.assigned_to')
            ->join(
                'users',
                'tickets.assigned_to',
                '=',
                'users.id'
            )
            ->selectRaw("
                users.id as user_id,
                users.name as staff_name,
                COUNT(tickets.id) as total_assigned,
                SUM(
                    CASE
                        WHEN tickets.status = 'resolved'
                        THEN 1 ELSE 0
                    END
                ) as total_resolved
            ")
            ->groupBy('users.id', 'users.name')
            ->orderByDesc('total_resolved')
            ->get();

        // AVERAGE RESOLUTION TIME
        $resolutionEvents = DB::table('ticket_histories')
            ->select(
                'ticket_id',
                DB::raw('MIN(created_at) as resolved_at')
            )
            ->where('action', 'status_changed')
            ->where('description', 'LIKE', '% to resolved.%')
            ->groupBy('ticket_id');

        $averageSeconds = DB::table('tickets')
            ->joinSub(
                $resolutionEvents,
                'resolution_events',
                function ($join) {
                    $join->on(
                        'tickets.id',
                        '=',
                        'resolution_events.ticket_id'
                    );
                }
            )
            ->whereBetween('tickets.created_at', [$start, $end])
            ->whereRaw(
                'resolution_events.resolved_at >= tickets.created_at'
            )
            ->avg(
                DB::raw(
                    'TIMESTAMPDIFF(
                        SECOND,
                        tickets.created_at,
                        resolution_events.resolved_at
                    )'
                )
            );

        $averageResolutionHours = $averageSeconds !== null
            ? round($averageSeconds / 3600, 2)
            : null;

        return [
            'filters' => [
                'start_date' => $startDate,
                'end_date' => $endDate,
            ],
            'summary' => $summary,
            'monthly_trend' => $monthlyTrend,
            'facilities' => $facilities,
            'staff_performance' => $staffPerformance,
            'average_resolution_hours' => $averageResolutionHours,
        ];
    }

    /**
     * Check admin access.
     */
    private function authorizeAdmin()
    {
        $user = Auth::user();

        abort_unless($user, 401, 'Unauthenticated.');
        abort_unless($user->role === 'admin', 403, 'Admin access only.');
    }

    /**
     * Export analytics as PDF.
     */
    public function pdf(Request $request)
    {
        $this->authorizeAdmin();

        $data = $this->getReportData($request);

        $pdf = Pdf::loadView(
            'reports.analytics-pdf',
            ['report' => $data]
        )->setPaper('a4', 'portrait');

        return $pdf->download(
            'ticket-analytics-' .
            $data['filters']['start_date'] . '-to-' .
            $data['filters']['end_date'] . '.pdf'
        );
    }

    /**
     * Export analytics as Excel.
     */
    public function excel(Request $request)
    {
        $this->authorizeAdmin();

        $data = $this->getReportData($request);

        return Excel::download(
            new AnalyticsReportExport($data),
            'ticket-analytics-' .
            $data['filters']['start_date'] . '-to-' .
            $data['filters']['end_date'] . '.xlsx'
        );
    }
}