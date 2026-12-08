
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">

    <title>Ticket Analytics Report</title>

    <style>
        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 10px;
            color: #1e293b;
        }

        h1 {
            color: #1d4ed8;
            font-size: 22px;
            margin-bottom: 5px;
        }

        h2 {
            font-size: 14px;
            margin-top: 25px;
            border-bottom: 2px solid #2563eb;
            padding-bottom: 6px;
        }

        p {
            color: #64748b;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
        }

        th {
            background: #1e3a8a;
            color: white;
            text-align: left;
        }

        th, td {
            border: 1px solid #cbd5e1;
            padding: 8px;
        }

        tr:nth-child(even) {
            background: #f1f5f9;
        }

        .summary-table {
            width: 70%;
        }

        .footer {
            margin-top: 30px;
            font-size: 9px;
            color: #64748b;
        }
    </style>
</head>

<body>

    <h1>Ticketing System</h1>
    <h2>Advanced Analytics Report</h2>

    <p>
        Reporting Period:
        {{ $report['filters']['start_date'] }}
        to
        {{ $report['filters']['end_date'] }}
    </p>

    <h2>Ticket Summary</h2>

    <table class="summary-table">
        <tr>
            <th>Metric</th>
            <th>Total</th>
        </tr>

        <tr>
            <td>Total Tickets</td>
            <td>{{ $report['summary']['total'] }}</td>
        </tr>

        <tr>
            <td>Open</td>
            <td>{{ $report['summary']['open'] }}</td>
        </tr>

        <tr>
            <td>Pending</td>
            <td>{{ $report['summary']['pending'] }}</td>
        </tr>

        <tr>
            <td>In Progress</td>
            <td>{{ $report['summary']['in_progress'] }}</td>
        </tr>

        <tr>
            <td>Resolved</td>
            <td>{{ $report['summary']['resolved'] }}</td>
        </tr>

        <tr>
            <td>Closed</td>
            <td>{{ $report['summary']['closed'] }}</td>
        </tr>

        <tr>
            <td>Average Resolution Time</td>
            <td>
                {{ $report['average_resolution_hours'] !== null
                    ? $report['average_resolution_hours'] . ' hours'
                    : 'N/A' }}
            </td>
        </tr>
    </table>

    <h2>Monthly Ticket Trends</h2>

    <table>
        <tr>
            <th>Month</th>
            <th>Total Tickets</th>
        </tr>

        @forelse($report['monthly_trend'] as $item)
            <tr>
                <td>{{ $item->label }}</td>
                <td>{{ $item->total }}</td>
            </tr>
        @empty
            <tr>
                <td colspan="2">No data available.</td>
            </tr>
        @endforelse
    </table>

    <h2>Tickets by Facility</h2>

    <table>
        <tr>
            <th>Facility</th>
            <th>Total Tickets</th>
        </tr>

        @forelse($report['facilities'] as $item)
            <tr>
                <td>{{ $item->name }}</td>
                <td>{{ $item->total }}</td>
            </tr>
        @empty
            <tr>
                <td colspan="2">No data available.</td>
            </tr>
        @endforelse
    </table>

    <h2>Staff Performance</h2>

    <table>
        <tr>
            <th>Staff Name</th>
            <th>Total Assigned</th>
            <th>Total Resolved</th>
        </tr>

        @forelse($report['staff_performance'] as $item)
            <tr>
                <td>{{ $item->staff_name }}</td>
                <td>{{ $item->total_assigned }}</td>
                <td>{{ $item->total_resolved }}</td>
            </tr>
        @empty
            <tr>
                <td colspan="3">No data available.</td>
            </tr>
        @endforelse
    </table>

    <div class="footer">
        Generated on {{ now()->format('F d, Y h:i A') }}
    </div>

</body>
</html>
