
import React, { useEffect, useState } from 'react';

export default function Analytics({ user, onLogout }) {

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [startDate, setStartDate] = useState(() => {
        const date = new Date();
        date.setMonth(date.getMonth() - 11);
        date.setDate(1);
        return date.toISOString().split('T')[0];
    });

    const [endDate, setEndDate] = useState(
        new Date().toISOString().split('T')[0]
    );

    const loadAnalytics = async () => {

        try {

            setLoading(true);
            setError('');

            const response = await fetch(
                `/analytics/data?start_date=${startDate}&end_date=${endDate}`,
                {
                    method: 'GET',
                    headers: {
                        Accept: 'application/json',
                    },
                    credentials: 'same-origin',
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Unable to load analytics.'
                );
            }

            setData(result);

        } catch (err) {

            console.error('Analytics error:', err);
            setError(err.message);

        } finally {

            setLoading(false);

        }
    };

    useEffect(() => {
        loadAnalytics();
    }, []);

    const formatNumber = (number) => {
        return Number(number || 0).toLocaleString();
    };

    const maxMonthly = Math.max(
        1,
        ...(data?.monthly_trend || []).map(item =>
            Number(item.total)
        )
    );

    const maxFacility = Math.max(
        1,
        ...(data?.facilities || []).map(item =>
            Number(item.total)
        )
    );

    const summaryCards = [
        { label: 'Total Tickets', value: data?.summary?.total, color: '#2563eb' },
        { label: 'Open', value: data?.summary?.open, color: '#0ea5e9' },
        { label: 'Pending', value: data?.summary?.pending, color: '#f59e0b' },
        { label: 'In Progress', value: data?.summary?.in_progress, color: '#8b5cf6' },
        { label: 'Resolved', value: data?.summary?.resolved, color: '#16a34a' },
        { label: 'Closed', value: data?.summary?.closed, color: '#64748b' },
    ];

    if (user?.role !== 'admin') {
        return (
            <div className="analytics-page">
                <div className="analytics-error">
                    Admin access only.
                </div>
                <a href="/">Back to Dashboard</a>
            </div>
        );
    }

    return (

        <div className="analytics-layout">

            {/* SIDEBAR */}

            <aside className="analytics-sidebar">

                <h2>Ticket System</h2>

                <nav>
                    <a href="/">Dashboard</a>
                    <a href="/tickets">All Tickets</a>
                    <a href="/tickets/create">Create Ticket</a>
                    <a href="/my-tickets">My Tickets</a>
                    <a href="/categories/manage">Categories</a>
                    <a href="/departments/manage">Departments</a>
                    <a href="/users/manage">Users</a>
                    <a href="/admin/pending-users">Pending User Accounts</a>
                    <a href="/analytics" className="active">
                        Analytics & Reports
                    </a>
                </nav>

            </aside>

            {/* MAIN CONTENT */}

            <main className="analytics-main">

                <header className="analytics-topbar">

                    <h2>Analytics & Reports</h2>

                    <div>
                        <span>Welcome, {user?.name}</span>

                        <button
                            onClick={onLogout}
                            className="analytics-logout"
                        >
                            Logout
                        </button>
                    </div>

                </header>

                <section className="analytics-heading">

                    <h1>Advanced Analytics</h1>

                    <p>
                        Monitor ticket performance and system activity.
                    </p>

                </section>

                {/* DATE FILTER */}

                <section className="analytics-filter">

                    <div>
                        <label>Start Date</label>

                        <input
                            type="date"
                            value={startDate}
                            max={endDate}
                            onChange={e => setStartDate(e.target.value)}
                        />
                    </div>

                    <div>
                        <label>End Date</label>

                        <input
                            type="date"
                            value={endDate}
                            min={startDate}
                            onChange={e => setEndDate(e.target.value)}
                        />
                    </div>

                    <button
                        onClick={loadAnalytics}
                        disabled={loading}
                    >
                        {loading ? 'Loading...' : 'Apply Filter'}
                    </button>

                    <button
    type="button"
    className="analytics-export-pdf"
    onClick={() => {
        const params = new URLSearchParams({
            start_date: startDate,
            end_date: endDate,
        });

        window.location.href =
            `/analytics/export/pdf?${params.toString()}`;
    }}
>
    Export PDF
</button>

<button
    type="button"
    className="analytics-export-excel"
    onClick={() => {
        const params = new URLSearchParams({
            start_date: startDate,
            end_date: endDate,
        });

        window.location.href =
            `/analytics/export/excel?${params.toString()}`;
    }}
>
    Export Excel
</button>

                </section>

                {error && (
                    <div className="analytics-error">
                        {error}
                    </div>
                )}

                {loading && (
                    <div className="analytics-loading">
                        Loading analytics data...
                    </div>
                )}

                {!loading && data && (

                    <>

                        {/* SUMMARY CARDS */}

                        <section className="analytics-summary">

                            {summaryCards.map(card => (

                                <div
                                    className="analytics-stat-card"
                                    key={card.label}
                                    style={{
                                        borderLeftColor: card.color
                                    }}
                                >

                                    <span>{card.label}</span>

                                    <strong>
                                        {formatNumber(card.value)}
                                    </strong>

                                </div>

                            ))}

                        </section>

                        {/* MONTHLY TREND */}

                        <section className="analytics-panel">

                            <h2>Monthly Ticket Trends</h2>

                            <p>Number of tickets created per month</p>

                            {data.monthly_trend.length === 0 ? (

                                <div className="analytics-empty">
                                    No monthly data available.
                                </div>

                            ) : (

                                <div className="analytics-bars">

                                    {data.monthly_trend.map(item => (

                                        <div
                                            className="analytics-bar-row"
                                            key={item.month}
                                        >

                                            <span className="analytics-bar-label">
                                                {item.label}
                                            </span>

                                            <div className="analytics-bar-track">

                                                <div
                                                    className="analytics-bar-fill"
                                                    style={{
                                                        width: `${(Number(item.total) / maxMonthly) * 100}%`
                                                    }}
                                                />

                                            </div>

                                            <strong>{item.total}</strong>

                                        </div>

                                    ))}

                                </div>

                            )}

                        </section>

                        {/* FACILITY REPORT */}

                        <section className="analytics-panel">

                            <h2>Tickets by Facility</h2>

                            <p>Ticket distribution per facility</p>

                            {data.facilities.length === 0 ? (

                                <div className="analytics-empty">
                                    No facility data available.
                                </div>

                            ) : (

                                <div className="analytics-bars">

                                    {data.facilities.map((item, index) => (

                                        <div
                                            className="analytics-bar-row"
                                            key={`${item.name}-${index}`}
                                        >

                                            <span className="analytics-bar-label">
                                                {item.name}
                                            </span>

                                            <div className="analytics-bar-track">

                                                <div
                                                    className="analytics-bar-fill facility-fill"
                                                    style={{
                                                        width: `${(Number(item.total) / maxFacility) * 100}%`
                                                    }}
                                                />

                                            </div>

                                            <strong>{item.total}</strong>

                                        </div>

                                    ))}

                                </div>

                            )}

                        </section>

                        {/* STAFF PERFORMANCE */}

                        <section className="analytics-panel">

                            <h2>Staff Performance</h2>

                            <p>
                                Tickets assigned and resolved per staff member
                            </p>

                            <div className="analytics-table-wrapper">

                                <table className="analytics-table">

                                    <thead>
                                        <tr>
                                            <th>Staff Name</th>
                                            <th>Total Assigned</th>
                                            <th>Total Resolved</th>
                                        </tr>
                                    </thead>

                                    <tbody>

                                        {data.staff_performance.length === 0 ? (

                                            <tr>
                                                <td colSpan="3" className="analytics-empty">
                                                    No staff performance data available.
                                                </td>
                                            </tr>

                                        ) : (

                                            data.staff_performance.map(staff => (

                                                <tr key={staff.user_id}>
                                                    <td>{staff.staff_name}</td>
                                                    <td>{staff.total_assigned}</td>
                                                    <td>{staff.total_resolved}</td>
                                                </tr>

                                            ))

                                        )}

                                    </tbody>

                                </table>

                            </div>

                        </section>

                        {/* RESOLUTION TIME */}

                        <section className="analytics-resolution">

                            <div>
                                <span>Average Resolution Time</span>

                                <h2>
                                    {data.average_resolution_hours === null
                                        ? 'N/A'
                                        : `${data.average_resolution_hours} hours`}
                                </h2>

                                <p>
                                    Based on tickets with recorded resolution history.
                                </p>
                            </div>

                        </section>

                    </>

                )}

            </main>

        </div>

    );

}
