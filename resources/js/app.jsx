import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';

import './app.css';

import Login from './pages/Login';
import CreateTicket from './pages/CreateTicket';
import Tickets from './pages/Tickets';
import TicketDetails from './pages/TicketDetails';
import CreateUser from './pages/CreateUser';
import Departments from './pages/Departments';
import Categories from './pages/Categories';
import Users from './pages/Users';
import EditUser from './pages/EditUser';
import EditTicket from './pages/EditTicket';
import Register from './pages/Register';
import PendingUsers from './pages/PendingUsers';
import Analytics from './pages/Analytics';

// ======================================================
// DASHBOARD
// ======================================================

function Dashboard({ user, onLogout }) {

    const [stats, setStats] = useState({
        total: 0,
        open: 0,
        pending: 0,
        in_progress: 0,
        resolved: 0,
        closed: 0,
    });

    const [recentTickets, setRecentTickets] = useState([]);
    const [loadingTickets, setLoadingTickets] = useState(true);
    
const loadPendingUsersCount = async () => {
    try {
        const response = await fetch(
            '/admin/pending-users/data',
            {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                },
                credentials: 'same-origin',
            }
        );

        if (!response.ok) {
            return;
        }

        const data = await response.json();

        setPendingUsersCount(
            Array.isArray(data)
                ? data.length
                : 0
        );

    } catch (error) {
        console.error(
            'Failed to load pending users count:',
            error
        );
    }
};

    const [analytics, setAnalytics] = useState({
    status: {},
    priority: {},
    categories: [],
    departments: [],
    trend: [],
    });

    useEffect(() => {

    if (user?.role !== 'admin') {
        return;
    }

    loadPendingUsersCount();

    const interval = setInterval(() => {
        loadPendingUsersCount();
    }, 30000);

    return () => {
        clearInterval(interval);
    };

}, [user]);

    const [analyticsLoading, setAnalyticsLoading] = useState(true);

    // ==================================================
    // NOTIFICATIONS
    // ==================================================

    const [unreadNotifications, setUnreadNotifications] = useState(0);
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);

    const [pendingUsersCount, setPendingUsersCount] = useState(0);

    // ==================================================
    // LOAD DASHBOARD STATISTICS
    // ==================================================

    useEffect(() => {

        fetch('/dashboard/stats', {
            method: 'GET',
            headers: {
                Accept: 'application/json',
            },
            credentials: 'same-origin',
        })

        
            .then(async (response) => {

                if (!response.ok) {
                    throw new Error(
                        `Dashboard statistics request failed: ${response.status}`
                    );
                }

                return response.json();
            })

            .then((data) => {

                setStats({
                    total: data.total ?? 0,
                    open: data.open ?? 0,
                    pending: data.pending ?? 0,
                    in_progress: data.in_progress ?? 0,
                    resolved: data.resolved ?? 0,
                    closed: data.closed ?? 0,
                });

            })

            .catch((error) => {

                console.error(
                    'Failed to load dashboard statistics:',
                    error
                );

            });
            if (user?.role === 'admin') {
    loadPendingUsersCount();
}

    }, [user.role]);


    // ==================================================
    // LOAD UNREAD NOTIFICATION COUNT
    // ==================================================

    useEffect(() => {

        const loadUnreadNotificationCount = async () => {

            try {

                const response = await fetch(
                    '/notifications/unread-count',
                    {
                        method: 'GET',
                        headers: {
                            Accept: 'application/json',
                        },
                        credentials: 'same-origin',
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message ||
                        'Unable to load notifications.'
                    );
                }

                

                setUnreadNotifications(
                    data.count || 0
                );

            } catch (error) {

                console.error(
                    'Failed to load notification count:',
                    error
                );

            }

        };


        // Load immediately
        loadUnreadNotificationCount();


        // Refresh every 30 seconds
        const notificationInterval = setInterval(() => {

            loadUnreadNotificationCount();

        }, 30000);


        // Cleanup
        return () => {

            clearInterval(notificationInterval);

        };

    }, []);


    // ==================================================
    // LOAD RECENT TICKETS
    // ==================================================

    useEffect(() => {

        setLoadingTickets(true);

        fetch('/dashboard/recent-tickets', {
            method: 'GET',
            headers: {
                Accept: 'application/json',
            },
            credentials: 'same-origin',
        })

            .then(async (response) => {

                if (!response.ok) {
                    throw new Error(
                        `Recent tickets request failed: ${response.status}`
                    );
                }

                return response.json();

            })

            .then((data) => {

                if (Array.isArray(data)) {

                    setRecentTickets(data);

                } else {

                    setRecentTickets([]);

                }

            })

            .catch((error) => {

                console.error(
                    'Failed to load recent tickets:',
                    error
                );

                setRecentTickets([]);

            })

            .finally(() => {

                setLoadingTickets(false);

            });

    }, [user.role]);

// ==================================================
// LOAD DASHBOARD ANALYTICS
// ==================================================

useEffect(() => {

    setAnalyticsLoading(true);

    fetch('/dashboard/analytics', {
        method: 'GET',
        headers: {
            Accept: 'application/json',
        },
        credentials: 'same-origin',
    })

        .then(async (response) => {

            if (!response.ok) {
                throw new Error(
                    `Dashboard analytics request failed: ${response.status}`
                );
            }

            if (user?.role === 'admin') {
    loadPendingUsersCount();
}

            return response.json();

        })

        .then((data) => {

            setAnalytics({
                status: data.status || {},
                priority: data.priority || {},
                categories: Array.isArray(data.categories)
                    ? data.categories
                    : [],
                departments: Array.isArray(data.departments)
                    ? data.departments
                    : [],
                trend: Array.isArray(data.trend)
                    ? data.trend
                    : [],
            });

        })

        .catch((error) => {

            console.error(
                'Failed to load dashboard analytics:',
                error
            );

        })

        .finally(() => {

            setAnalyticsLoading(false);

        });

}, [user.role]);

    // ==================================================
    // LOAD NOTIFICATIONS
    // ==================================================

    const loadNotifications = async () => {

        try {

            const response = await fetch(
                '/notifications',
                {
                    method: 'GET',
                    headers: {
                        Accept: 'application/json',
                    },
                    credentials: 'same-origin',
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    'Unable to load notifications.'
                );
            }

            setNotifications(
                Array.isArray(data)
                    ? data
                    : []
            );

        } catch (error) {

            console.error(
                'Failed to load notifications:',
                error
            );

        }

    };


    // ==================================================
    // TOGGLE NOTIFICATIONS
    // ==================================================

    const toggleNotifications = async () => {

        const newState =
            !showNotifications;

        setShowNotifications(newState);

        if (newState) {

            await loadNotifications();

        }

    };


    // ==================================================
    // MARK NOTIFICATION AS READ
    // ==================================================

    const markNotificationAsRead = async (
        notificationId
    ) => {

        try {

            const response = await fetch(
                `/notifications/${notificationId}/read`,
                {
                    method: 'PUT',
                    headers: {
                        Accept: 'application/json',
                    },
                    credentials: 'same-origin',
                }
            );

            const data = await response.json();

            if (!response.ok) {

                throw new Error(
                    data.message ||
                    'Unable to mark notification as read.'
                );

            }


            // Update notification item
            setNotifications((previous) =>
                previous.map((notification) =>
                    notification.id === notificationId
                        ? {
                            ...notification,
                            is_read: true,
                        }
                        : notification
                )
            );


            // Update unread count
            setUnreadNotifications((count) =>
                count > 0
                    ? count - 1
                    : 0
            );


            return true;

        } catch (error) {

            console.error(
                'Failed to mark notification as read:',
                error
            );

            return false;

        }

    };

const handleNotificationClick = async (notification) => {

    try {

        // ==========================================
        // MARK NOTIFICATION AS READ
        // ==========================================

        if (!notification.is_read) {

            const meta = document.querySelector(
                'meta[name="csrf-token"]'
            );

            const csrfToken = meta
                ? meta.getAttribute('content')
                : '';

            const response = await fetch(
                `/notifications/${notification.id}/read`,
                {
                    method: 'PUT',

                    headers: {
                        'X-CSRF-TOKEN': csrfToken,
                        'Accept': 'application/json',
                    },

                    credentials: 'same-origin',
                }
            );

            if (!response.ok) {

                const data = await response.json();

                throw new Error(
                    data.message ||
                    'Unable to mark notification as read.'
                );
            }

            // Update notification
            setNotifications((previous) =>
                previous.map((item) =>
                    item.id === notification.id
                        ? {
                            ...item,
                            is_read: true,
                        }
                        : item
                )
            );

            // Update unread count
            setUnreadNotifications((count) =>
                count > 0
                    ? count - 1
                    : 0
            );
        }


        // ==========================================
        // NEW USER REGISTRATION
        // ==========================================

        if (
            notification.type === 'new_user_registration' ||
            notification.type === 'new_registration' ||
            notification.title === 'New User Registration'
        ) {

            window.location.href =
                '/admin/pending-users';

            return;
        }


        // ==========================================
        // TICKET NOTIFICATION
        // ==========================================

        if (notification.ticket_id) {

            window.location.href =
                `/tickets/${notification.ticket_id}`;

            return;
        }

    } catch (error) {

        console.error(
            'Failed to handle notification:',
            error
        );

    }

};


    // ==================================================
    // MARK ALL NOTIFICATIONS AS READ
    // ==================================================

    const markAllNotificationsAsRead = async () => {

        try {

            const response = await fetch(
                '/notifications/mark-all-read',
                {
                    method: 'PUT',
headers: {
    'X-CSRF-TOKEN': document
        .querySelector('meta[name="csrf-token"]')
        ?.getAttribute('content') || '',
    'Accept': 'application/json',
},
                    credentials: 'same-origin',
                }
            );

            const data = await response.json();

            if (!response.ok) {

                throw new Error(
                    data.message ||
                    'Unable to mark notifications as read.'
                );

            }


            // Mark all notifications as read
            setNotifications((previous) =>
                previous.map((notification) => ({
                    ...notification,
                    is_read: true,
                }))
            );


            // Remove unread badge
            setUnreadNotifications(0);

        } catch (error) {

            console.error(
                'Failed to mark all notifications as read:',
                error
            );

        }

    };


    // ==================================================
    // DASHBOARD UI
    // ==================================================

    return (

        <div className="app">


            {/* ==================================================
                SIDEBAR
            ================================================== */}

            <aside className="sidebar">

                <h2>
                    Ticket System
                </h2>


                <nav>

                    {/* DASHBOARD */}

                    <a
                        className="active"
                        href="/"
                    >
                        Dashboard
                    </a>


                    {/* ADMIN ONLY */}

                    {user.role === 'admin' && (

                        <a href="/tickets">
                            All Tickets
                        </a>

                    )}


                    {/* ADMIN + USER */}

                    <a href="/tickets/create">
                        Create Ticket
                    </a>


                    {/* ADMIN + USER */}

                    <a href="/my-tickets">
                        My Tickets
                    </a>


                    {/* ADMIN ONLY */}

                    {user.role === 'admin' && (

                        <>

                            <a href="/categories/manage">
                                Categories
                            </a>

                            <a href="/departments/manage">
                                Departments
                            </a>

                            <a href="/users/manage">
                                Users
                            </a>

<a
    href="/admin/pending-users"
    className="pending-users-link"
>
    <span>
        Pending User Accounts
    </span>

    {pendingUsersCount > 0 && (
        <span className="pending-users-badge">
            {pendingUsersCount}
        </span>
    )}
</a>

<a href="/analytics">
    Analytics & Reports
</a>

                        </>

                    )}

                </nav>

            </aside>


            {/* ==================================================
                MAIN CONTENT
            ================================================== */}

            <main className="main">


                {/* ==================================================
                    TOP BAR
                ================================================== */}

                <header className="topbar">

                    <h2>
                        Dashboard
                    </h2>


                    <div className="topbar-actions">


                        {/* ==================================================
                            NOTIFICATION
                        ================================================== */}

                        <div className="notification-wrapper">


                            {/* NOTIFICATION BUTTON */}

                            <button
                                className="notification-button"
                                onClick={toggleNotifications}
                                type="button"
                                aria-label="Notifications"
                            >

                                🔔


                                {/* UNREAD BADGE */}

                                {unreadNotifications > 0 && (

                                    <span className="notification-badge">
                                        {unreadNotifications}
                                    </span>

                                )}

                            </button>


                            {/* ==================================================
                                NOTIFICATION DROPDOWN
                            ================================================== */}

                            {showNotifications && (

                                <div className="notification-dropdown">


                                    {/* NOTIFICATION HEADER */}

                                    <div className="notification-dropdown-header">

                                        <strong>
                                            Notifications
                                        </strong>


                                        <div
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '10px',
                                            }}
                                        >

                                            <span>
                                                {unreadNotifications} unread
                                            </span>


                                            {/* MARK ALL AS READ */}

                                            {unreadNotifications > 0 && (

                                                <button
                                                    type="button"
                                                    onClick={
                                                        markAllNotificationsAsRead
                                                    }
                                                    className="mark-all-read-button"
                                                >
                                                    Mark all as read
                                                </button>

                                            )}

                                        </div>

                                    </div>


                                    {/* ==================================================
                                        NOTIFICATION LIST
                                    ================================================== */}

                                    <div className="notification-list">


                                        {notifications.length === 0 ? (

                                            <div className="notification-empty">

                                                No notifications yet.

                                            </div>

                                        ) : 
                                        
                                    (notifications.map(notification => (
    <div
        key={notification.id}
        className={`notification-item ${
            notification.is_read
                ? ''
                : 'unread'
        }`}
        onClick={() =>
            handleNotificationClick(notification)
        }
    >

        <div className="notification-content">

            <strong>
                {notification.title}
            </strong>

            <p>
                {notification.message}
            </p>

            <small>
                {notification.created_at
                    ? new Date(
                        notification.created_at
                    ).toLocaleString()
                    : ''}
            </small>

        </div>

    </div>
)))

                                        }

                                    </div>

                                </div>

                            )}

                        </div>


                        {/* ==================================================
                            USER
                        ================================================== */}

                        <span>
                            Welcome, {user.name}
                        </span>


                        {/* ==================================================
                            LOGOUT
                        ================================================== */}

                        <button
                            onClick={onLogout}
                            style={{
                                marginLeft: '20px',
                                padding: '8px 15px',
                                cursor: 'pointer',
                            }}
                        >
                            Logout
                        </button>

                    </div>

                </header>


                {/* ==================================================
                    PAGE TITLE
                ================================================== */}

                <h1>

                    {user.role === 'admin'
                        ? 'Admin Dashboard'
                        : 'User Dashboard'}

                </h1>


                <p>

                    {user.role === 'admin'
                        ? 'Manage and monitor all tickets.'
                        : 'View and manage your assigned tickets.'}

                </p>


                {/* ==================================================
                    CREATE TICKET
                ================================================== */}

                <button
                    onClick={() => {
                        window.location.href =
                            '/tickets/create';
                    }}
                >
                    + Create Ticket
                </button>


                {/* ==================================================
                    DASHBOARD STATISTICS
                ================================================== */}

                <div className="cards">

                    <div className="stats">


                        {/* TOTAL */}

                        <div className="stat-card">

                            <h3>
                                Total Tickets
                            </h3>

                            <p>
                                {stats.total}
                            </p>

                        </div>


                        {/* OPEN */}

                        <div className="stat-card">

                            <h3>
                                Open
                            </h3>

                            <p>
                                {stats.open}
                            </p>

                        </div>


                        {/* PENDING */}

                        <div className="stat-card">

                            <h3>
                                Pending
                            </h3>

                            <p>
                                {stats.pending}
                            </p>

                        </div>


                        {/* IN PROGRESS */}

                        <div className="stat-card">

                            <h3>
                                In Progress
                            </h3>

                            <p>
                                {stats.in_progress}
                            </p>

                        </div>


                        {/* RESOLVED */}

                        <div className="stat-card">

                            <h3>
                                Resolved
                            </h3>

                            <p>
                                {stats.resolved}
                            </p>

                        </div>


                        {/* CLOSED */}

                        <div className="stat-card">

                            <h3>
                                Closed
                            </h3>

                            <p>
                                {stats.closed}
                            </p>

                        </div>

                    </div>

                </div>




{/* ==================================================
    DASHBOARD ANALYTICS
================================================== */}

<div className="dashboard-analytics">

    {/* STATUS */}
    <div className="analytics-card">

        <div className="analytics-header">
            <div>
                <h2>Ticket Status</h2>
                <p>Current ticket distribution</p>
            </div>
        </div>

        {analyticsLoading ? (

            <div className="analytics-loading">
                Loading chart...
            </div>

        ) : (

            <div className="bar-chart">

                {[
                    {
                        label: 'Open',
                        value: analytics.status.open || 0,
                        className: 'bar-open',
                    },
                    {
                        label: 'Pending',
                        value: analytics.status.pending || 0,
                        className: 'bar-pending',
                    },
                    {
                        label: 'In Progress',
                        value: analytics.status.in_progress || 0,
                        className: 'bar-progress',
                    },
                    {
                        label: 'Resolved',
                        value: analytics.status.resolved || 0,
                        className: 'bar-resolved',
                    },
                    {
                        label: 'Closed',
                        value: analytics.status.closed || 0,
                        className: 'bar-closed',
                    },
                ].map((item) => {

                    const maxValue = Math.max(
                        ...Object.values(
                            analytics.status
                        ).map(Number),
                        1
                    );

                    const width =
                        (item.value / maxValue) * 100;

                    return (
                        <div
                            className="bar-row"
                            key={item.label}
                        >

                            <div className="bar-label">
                                {item.label}
                            </div>

                            <div className="bar-track">

                                <div
                                    className={`bar-fill ${item.className}`}
                                    style={{
                                        width: `${width}%`,
                                    }}
                                />

                            </div>

                            <div className="bar-value">
                                {item.value}
                            </div>

                        </div>
                    );

                })}

            </div>

        )}

    </div>


    {/* PRIORITY */}
    <div className="analytics-card">

        <div className="analytics-header">

            <div>
                <h2>Priority</h2>
                <p>Tickets by priority level</p>
            </div>

        </div>

        {analyticsLoading ? (

            <div className="analytics-loading">
                Loading chart...
            </div>

        ) : (

            <div className="bar-chart">

                {[
                    {
                        label: 'Low',
                        value: analytics.priority.low || 0,
                        className: 'bar-low',
                    },
                    {
                        label: 'Medium',
                        value: analytics.priority.medium || 0,
                        className: 'bar-medium',
                    },
                    {
                        label: 'High',
                        value: analytics.priority.high || 0,
                        className: 'bar-high',
                    },
                    {
                        label: 'Critical',
                        value: analytics.priority.critical || 0,
                        className: 'bar-critical',
                    },
                ].map((item) => {

                    const maxValue = Math.max(
                        ...Object.values(
                            analytics.priority
                        ).map(Number),
                        1
                    );

                    const width =
                        (item.value / maxValue) * 100;

                    return (
                        <div
                            className="bar-row"
                            key={item.label}
                        >

                            <div className="bar-label">
                                {item.label}
                            </div>

                            <div className="bar-track">

                                <div
                                    className={`bar-fill ${item.className}`}
                                    style={{
                                        width: `${width}%`,
                                    }}
                                />

                            </div>

                            <div className="bar-value">
                                {item.value}
                            </div>

                        </div>
                    );

                })}

            </div>

        )}

    </div>


    {/* TICKET TREND */}
    <div className="analytics-card analytics-wide">

        <div className="analytics-header">

            <div>
                <h2>Ticket Trend</h2>

                <p>
                    Tickets created during the last 7 days
                </p>
            </div>

        </div>

        {analyticsLoading ? (

            <div className="analytics-loading">
                Loading trend...
            </div>

        ) : (

            <div className="trend-chart">

                {analytics.trend.map((item) => {

                    const maxValue = Math.max(
                        ...analytics.trend.map(
                            (day) => Number(day.total)
                        ),
                        1
                    );

                    const height =
                        (Number(item.total) / maxValue) *
                        100;

                    return (
                        <div
                            className="trend-column"
                            key={item.date}
                        >

                            <div className="trend-value">
                                {item.total}
                            </div>

                            <div className="trend-bar-wrapper">

                                <div
                                    className="trend-bar"
                                    style={{
                                        height: `${height}%`,
                                    }}
                                />

                            </div>

                            <div className="trend-label">
                                {item.label}
                            </div>

                        </div>
                    );

                })}

            </div>

        )}

    </div>


    {/* CATEGORY */}
    <div className="analytics-card">

        <div className="analytics-header">

            <div>
                <h2>Tickets by Category</h2>
                <p>Category distribution</p>
            </div>

        </div>

        <div className="analytics-list">

            {analytics.categories.length === 0 ? (

                <div className="analytics-empty">
                    No category data available.
                </div>

            ) : (

                analytics.categories.map((item) => (

                    <div
                        className="analytics-list-row"
                        key={item.name}
                    >

                        <span>
                            {item.name}
                        </span>

                        <strong>
                            {item.total}
                        </strong>

                    </div>

                ))

            )}

        </div>

    </div>


    {/* DEPARTMENT */}
    <div className="analytics-card">

        <div className="analytics-header">

            <div>
                <h2>Tickets by Department</h2>
                <p>Department distribution</p>
            </div>

        </div>

        <div className="analytics-list">

            {analytics.departments.length === 0 ? (

                <div className="analytics-empty">
                    No department data available.
                </div>

            ) : (

                analytics.departments.map((item) => (

                    <div
                        className="analytics-list-row"
                        key={item.name}
                    >

                        <span>
                            {item.name}
                        </span>

                        <strong>
                            {item.total}
                        </strong>

                    </div>

                ))

            )}

        </div>

    </div>

</div>
                {/* ==================================================
                    RECENT TICKETS
                ================================================== */}

                <div
                    className="ticket-form"
                    style={{
                        marginTop: '30px',
                    }}
                >

                    <h2>
                        Recent Tickets
                    </h2>


                    {/* LOADING */}

                    {loadingTickets ? (

                        <p>
                            Loading recent tickets...
                        </p>

                    ) : recentTickets.length === 0 ? (

                        <p>
                            No recent tickets found.
                        </p>

                    ) : (

                        <table
                            style={{
                                width: '100%',
                                borderCollapse: 'collapse',
                                marginTop: '15px',
                            }}
                        >

                            <thead>

                                <tr>

                                    <th
                                        style={{
                                            padding: '12px',
                                            textAlign: 'left',
                                        }}
                                    >
                                        ID
                                    </th>


                                    <th
                                        style={{
                                            padding: '12px',
                                            textAlign: 'left',
                                        }}
                                    >
                                        Title
                                    </th>


                                    <th
                                        style={{
                                            padding: '12px',
                                            textAlign: 'left',
                                        }}
                                    >
                                        Status
                                    </th>


                                    <th
                                        style={{
                                            padding: '12px',
                                            textAlign: 'left',
                                        }}
                                    >
                                        Priority
                                    </th>


                                    <th
                                        style={{
                                            padding: '12px',
                                            textAlign: 'left',
                                        }}
                                    >
                                        Action
                                    </th>

                                </tr>

                            </thead>


                            <tbody>

                                {recentTickets.map((ticket) => (

                                    <tr
                                        key={ticket.id}
                                    >

                                        <td
                                            style={{
                                                padding: '12px',
                                            }}
                                        >
                                            {ticket.id}
                                        </td>


                                        <td
                                            style={{
                                                padding: '12px',
                                            }}
                                        >
                                            {ticket.title}
                                        </td>


                                        <td
                                            style={{
                                                padding: '12px',
                                            }}
                                        >
                                            {ticket.status}
                                        </td>


                                        <td
                                            style={{
                                                padding: '12px',
                                            }}
                                        >
                                            {ticket.priority}
                                        </td>


                                        <td
                                            style={{
                                                padding: '12px',
                                            }}
                                        >

                                            <button
                                                onClick={() => {
                                                    window.location.href =
                                                        `/tickets/${ticket.id}`;
                                                }}
                                            >
                                                View
                                            </button>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    )}

                </div>

            </main>

        </div>

    );

}


// ======================================================
// MAIN APP
// ======================================================

function App() {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);


    // ==================================================
    // CHECK LOGGED-IN USER
    // ==================================================

    useEffect(() => {

        fetch('/user', {
            method: 'GET',
            headers: {
                Accept: 'application/json',
            },
            credentials: 'same-origin',
        })
            .then(async (response) => {

                if (!response.ok) {
                    throw new Error('Not authenticated');
                }

                return response.json();

            })
            .then((data) => {

                if (
                    data.role === 'admin' ||
                    data.role === 'user'
                ) {
                    setUser(data);
                } else {
                    setUser(null);
                }

            })
            .catch((error) => {

                console.error(
                    'Failed to load authenticated user:',
                    error
                );

                setUser(null);

            })
            .finally(() => {

                setLoading(false);

            });

    }, []);


    // ==================================================
    // LOGOUT
    // ==================================================

    const handleLogout = async () => {

        try {

            const csrfToken =
                document
                    .querySelector('meta[name="csrf-token"]')
                    ?.getAttribute('content');

            await fetch('/logout', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': csrfToken,
                    Accept: 'application/json',
                },
                credentials: 'same-origin',
            });

        } catch (error) {

            console.error(
                'Logout failed:',
                error
            );

        } finally {

            setUser(null);

            window.history.pushState({}, '', '/');

        }
    };


    // ==================================================
    // LOADING SCREEN
    // ==================================================

    if (loading) {

        return (
            <div
                style={{
                    padding: '50px',
                    textAlign: 'center',
                }}
            >
                Loading...
            </div>
        );

    }


    // ==================================================
    // ROUTING
    // ==================================================

    const path = window.location.pathname;


    // PUBLIC REGISTRATION PAGE
    // Registration must be accessible even when the user is not logged in.

if (path === '/register') {
    return <Register />;
}

if (path === '/users/create') {
    return <CreateUser />;
}

if (path === '/users/manage') {
    return <Users />;
}

// ...


    // ==================================================
    // LOGIN SCREEN
    // ==================================================

    if (!user) {

        return (
            <Login onLogin={setUser} />
        );

    }


    // ==================================================
    // AUTHENTICATED ROUTING
    // ==================================================

// ADMIN ANALYTICS PAGE
if (path === '/analytics') {

    if (user.role !== 'admin') {
        return (
            <div style={{ padding: '40px' }}>
                Access denied.
                <br />
                <a href="/">Back to Dashboard</a>
            </div>
        );
    }

    return (
        <Analytics
            user={user}
            onLogout={handleLogout}
        />
    );
}

    // CREATE USER
    if (path === '/users/create') {

        return (
            <CreateUser />
        );

    }


    // MANAGE USERS
    if (path === '/users/manage') {

        return (
            <Users />
        );

    }


    // EDIT USER
    if (
        path.startsWith('/users/') &&
        path.endsWith('/edit')
    ) {

        return (
            <EditUser />
        );

    }


    // CREATE TICKET
    if (path === '/tickets/create') {

        return (
            <CreateTicket />
        );

    }


    // EDIT TICKET
    if (
        path.startsWith('/tickets/') &&
        path.endsWith('/edit')
    ) {

        return (
            <EditTicket />
        );

    }


    // TICKET DETAILS
    if (
        path.startsWith('/tickets/') &&
        path !== '/tickets/create'
    ) {

        return (
            <TicketDetails />
        );

    }


    // ALL TICKETS
    if (path === '/tickets') {

        return (
            <Tickets />
        );

    }


    // MY TICKETS
    if (path === '/my-tickets') {

        return (
            <Tickets myTickets={true} />
        );

    }


    // MANAGE DEPARTMENTS
    if (path === '/departments/manage') {

        return (
            <Departments />
        );

    }


    // MANAGE CATEGORIES
    if (path === '/categories/manage') {

        return (
            <Categories />
        );

    }


    // PENDING USER ACCOUNTS
    if (path === '/admin/pending-users') {
        return (
            <PendingUsers />
        );

    }


    // DEFAULT DASHBOARD
    return (
        <Dashboard
            user={user}
            onLogout={handleLogout}
        />
    );
}

// ======================================================
// REACT ROOT
// ======================================================

ReactDOM
    .createRoot(document.getElementById('app'))
    .render(
        <React.StrictMode>
            <App />
        </React.StrictMode>
    );