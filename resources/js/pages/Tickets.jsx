import React, { useEffect, useMemo, useState } from 'react';

function Tickets({ myTickets = false }) {

    // ==================================================
    // DATA
    // ==================================================

    const tickets = window.ticketsData || [];
    const users = window.usersData || [];


    // ==================================================
    // FILTER STATES
    // ==================================================

    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [priorityFilter, setPriorityFilter] = useState('all');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [departmentFilter, setDepartmentFilter] = useState('all');

    const [currentPage, setCurrentPage] = useState(1);

    const ticketsPerPage = 10;


    // ==================================================
    // CURRENT USER
    // ==================================================

    const [currentUser, setCurrentUser] = useState(null);
    const [loadingUser, setLoadingUser] = useState(true);


    // ==================================================
    // LOAD CURRENT USER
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
                    throw new Error('Unable to get user.');
                }

                return response.json();

            })
            .then((data) => {

                setCurrentUser(data);

            })
            .catch((error) => {

                console.error(
                    'Failed to load user:',
                    error
                );

                setCurrentUser(null);

            })
            .finally(() => {

                setLoadingUser(false);

            });

    }, []);


    // ==================================================
    // RESET PAGE WHEN FILTER CHANGES
    // ==================================================

    useEffect(() => {

        setCurrentPage(1);

    }, [
        search,
        statusFilter,
        priorityFilter,
        categoryFilter,
        departmentFilter
    ]);


    // ==================================================
    // GET USER NAME
    // ==================================================

    const getUserName = (userId) => {

        if (!userId) {
            return 'Unassigned';
        }

        const user = users.find(
            (item) => Number(item.id) === Number(userId)
        );

        return user
            ? user.name
            : `User ID: ${userId}`;
    };


    // ==================================================
    // GET UNIQUE CATEGORIES
    // ==================================================

    const categories = useMemo(() => {

        const categoryMap = new Map();

        tickets.forEach((ticket) => {

            if (
                ticket.category_id &&
                ticket.category
            ) {

                categoryMap.set(
                    ticket.category_id,
                    {
                        id: ticket.category_id,
                        name: ticket.category.name,
                    }
                );

            }

        });

        return Array.from(categoryMap.values());

    }, [tickets]);


    // ==================================================
    // GET UNIQUE DEPARTMENTS
    // ==================================================

    const departments = useMemo(() => {

        const departmentMap = new Map();

        tickets.forEach((ticket) => {

            if (
                ticket.department_id &&
                ticket.department
            ) {

                departmentMap.set(
                    ticket.department_id,
                    {
                        id: ticket.department_id,
                        name: ticket.department.name,
                    }
                );

            }

        });

        return Array.from(departmentMap.values());

    }, [tickets]);


    // ==================================================
    // FILTER TICKETS
    // ==================================================

    const filteredTickets = useMemo(() => {

        return tickets.filter((ticket) => {

            const searchText =
                search.trim().toLowerCase();

            const searchMatch =
                searchText === '' ||
                String(ticket.id)
                    .toLowerCase()
                    .includes(searchText) ||
                String(ticket.title || '')
                    .toLowerCase()
                    .includes(searchText);

            const statusMatch =
                statusFilter === 'all' ||
                ticket.status === statusFilter;

            const priorityMatch =
                priorityFilter === 'all' ||
                ticket.priority === priorityFilter;

            const categoryMatch =
                categoryFilter === 'all' ||
                String(ticket.category_id) ===
                    String(categoryFilter);

            const departmentMatch =
                departmentFilter === 'all' ||
                String(ticket.department_id) ===
                    String(departmentFilter);

            return (
                searchMatch &&
                statusMatch &&
                priorityMatch &&
                categoryMatch &&
                departmentMatch
            );

        });

    }, [
        tickets,
        search,
        statusFilter,
        priorityFilter,
        categoryFilter,
        departmentFilter,
    ]);


    // ==================================================
    // PAGINATION
    // ==================================================

    const totalPages = Math.ceil(
        filteredTickets.length / ticketsPerPage
    );

    const startIndex =
        (currentPage - 1) * ticketsPerPage;

    const paginatedTickets =
        filteredTickets.slice(
            startIndex,
            startIndex + ticketsPerPage
        );


    // ==================================================
    // CLEAR FILTERS
    // ==================================================

    const clearFilters = () => {

        setSearch('');
        setStatusFilter('all');
        setPriorityFilter('all');
        setCategoryFilter('all');
        setDepartmentFilter('all');

    };


    // ==================================================
    // STATUS CLASS
    // ==================================================

    const getStatusClass = (status) => {

        const normalized = String(status || '')
            .toLowerCase()
            .replace('_', '-');

        return `status-badge status-${normalized}`;

    };


    // ==================================================
    // PRIORITY CLASS
    // ==================================================

    const getPriorityClass = (priority) => {

        const normalized = String(priority || '')
            .toLowerCase();

        return `priority-badge priority-${normalized}`;

    };


    // ==================================================
    // LOADING
    // ==================================================

    if (loadingUser) {

        return (
            <div className="tickets-loading">
                <div className="loading-spinner">
                    ⏳
                </div>

                <p>
                    Loading tickets...
                </p>
            </div>
        );

    }


    // ==================================================
    // PAGE
    // ==================================================

    return (

        <div className="app">

            {/* SIDEBAR */}

            <aside className="sidebar">

                <h2>
                    Ticket System
                </h2>

                <nav>

                    <a href="/">
                        Dashboard
                    </a>

                    {currentUser?.role === 'admin' && (
                        <a
                            className={!myTickets ? 'active' : ''}
                            href="/tickets"
                        >
                            All Tickets
                        </a>
                    )}

                    <a href="/tickets/create">
                        Create Ticket
                    </a>

                    <a
                        className={myTickets ? 'active' : ''}
                        href="/my-tickets"
                    >
                        My Tickets
                    </a>

                    {currentUser?.role === 'admin' && (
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
                        </>
                    )}

                </nav>

            </aside>


            {/* MAIN */}

            <main className="main">

                {/* TOPBAR */}

                <header className="topbar">

                    <div>

                        <h2>
                            {myTickets
                                ? 'My Tickets'
                                : 'All Tickets'}
                        </h2>

                        <p className="topbar-subtitle">
                            {myTickets
                                ? 'View and manage your assigned tickets.'
                                : 'Manage and monitor all support tickets.'}
                        </p>

                    </div>

                    <button
                        className="create-ticket-button"
                        onClick={() => {
                            window.location.href =
                                '/tickets/create';
                        }}
                    >
                        + Create Ticket
                    </button>

                </header>


                {/* PAGE HEADER */}

                <section className="tickets-header">

                    <h1>
                        {myTickets
                            ? 'My Tickets'
                            : 'All Tickets'}
                    </h1>

                    {currentUser && (
                        <p>
                            Welcome,{' '}
                            <strong>
                                {currentUser.name}
                            </strong>
                        </p>
                    )}

                </section>


                {/* FILTERS */}

                <section className="ticket-filters">

                    <input
                        type="text"
                        placeholder="Search ticket title or ID..."
                        value={search}
                        onChange={(e) =>
                            setSearch(e.target.value)
                        }
                    />

                    <select
                        value={statusFilter}
                        onChange={(e) =>
                            setStatusFilter(e.target.value)
                        }
                    >
                        <option value="all">
                            All Status
                        </option>

                        <option value="open">
                            Open
                        </option>

                        <option value="pending">
                            Pending
                        </option>

                        <option value="in_progress">
                            In Progress
                        </option>

                        <option value="resolved">
                            Resolved
                        </option>

                        <option value="closed">
                            Closed
                        </option>

                    </select>


                    <select
                        value={priorityFilter}
                        onChange={(e) =>
                            setPriorityFilter(e.target.value)
                        }
                    >
                        <option value="all">
                            All Priority
                        </option>

                        <option value="low">
                            Low
                        </option>

                        <option value="medium">
                            Medium
                        </option>

                        <option value="high">
                            High
                        </option>

                        <option value="urgent">
                            Urgent
                        </option>

                    </select>


                    <select
                        value={categoryFilter}
                        onChange={(e) =>
                            setCategoryFilter(e.target.value)
                        }
                    >
                        <option value="all">
                            All Categories
                        </option>

                        {categories.map((category) => (

                            <option
                                key={category.id}
                                value={category.id}
                            >
                                {category.name}
                            </option>

                        ))}

                    </select>


                    <select
                        value={departmentFilter}
                        onChange={(e) =>
                            setDepartmentFilter(e.target.value)
                        }
                    >
                        <option value="all">
                            All Departments
                        </option>

                        {departments.map((department) => (

                            <option
                                key={department.id}
                                value={department.id}
                            >
                                {department.name}
                            </option>

                        ))}

                    </select>


                    <button
                        type="button"
                        className="clear-filters-button"
                        onClick={clearFilters}
                    >
                        Clear Filters
                    </button>

                </section>


                {/* RESULTS SUMMARY */}

                <div className="tickets-results">

                    <div>

                        Showing{' '}
                        <strong>
                            {filteredTickets.length}
                        </strong>{' '}
                        of{' '}
                        <strong>
                            {tickets.length}
                        </strong>{' '}
                        tickets

                    </div>

                </div>


                {/* NO TICKETS */}

                {tickets.length === 0 ? (

                    <div className="tickets-empty">

                        <h3>
                            No Tickets Found
                        </h3>

                        <p>
                            {myTickets
                                ? 'No tickets are assigned to you.'
                                : 'There are currently no tickets in the system.'}
                        </p>

                    </div>

                ) : filteredTickets.length === 0 ? (

                    <div className="tickets-empty">

                        <h3>
                            No Matching Tickets
                        </h3>

                        <p>
                            No tickets match your current filters.
                        </p>

                        <button
                            type="button"
                            className="clear-filters-button"
                            onClick={clearFilters}
                        >
                            Clear Filters
                        </button>

                    </div>

                ) : (

                    <div className="tickets-table-container">

                        <table className="tickets-table">

                            <thead>

                                <tr>

                                    <th>
                                        ID
                                    </th>

                                    <th>
                                        Title
                                    </th>

                                    <th>
                                        Priority
                                    </th>

                                    <th>
                                        Status
                                    </th>

                                    <th>
                                        Created By
                                    </th>

                                    <th>
                                        Assigned To
                                    </th>

                                    <th>
                                        Category
                                    </th>

                                    <th>
                                        Department
                                    </th>

                                    <th>
                                        Action
                                    </th>

                                </tr>

                            </thead>


                            <tbody>

                                {paginatedTickets.map(
                                    (ticket) => (

                                        <tr
                                            key={ticket.id}
                                        >

                                            <td>
                                                <strong>
                                                    #{ticket.id}
                                                </strong>
                                            </td>


                                            <td>
                                                <span className="ticket-title">
                                                    {ticket.title}
                                                </span>
                                            </td>


                                            <td>

                                                <span
                                                    className={getPriorityClass(
                                                        ticket.priority
                                                    )}
                                                >
                                                    {ticket.priority}
                                                </span>

                                            </td>


                                            <td>

                                                <span
                                                    className={getStatusClass(
                                                        ticket.status
                                                    )}
                                                >
                                                    {String(
                                                        ticket.status
                                                    )
                                                        .replace(
                                                            '_',
                                                            ' '
                                                        )}
                                                </span>

                                            </td>


                                            <td>
                                                {getUserName(
                                                    ticket.user_id
                                                )}
                                            </td>


                                            <td>
                                                {getUserName(
                                                    ticket.assigned_to
                                                )}
                                            </td>


                                            <td>
                                                {ticket.category
                                                    ? ticket.category.name
                                                    : 'No Category'}
                                            </td>


                                            <td>
                                                {ticket.department
                                                    ? ticket.department.name
                                                    : 'No Department'}
                                            </td>


                                            <td>
                                                <div
                                                    className="ticket-actions"
                                                    style={{
                                                        display: 'flex',
                                                        gap: '8px',
                                                        alignItems: 'center',
                                                        flexWrap: 'wrap'
                                                    }}
                                                >
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            window.location.href =
                                                                `/tickets/${ticket.id}`;
                                                        }}
                                                    >
                                                        View
                                                    </button>

                                                    {currentUser?.role === 'admin' && (
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                window.location.href =
                                                                    `/tickets/${ticket.id}/edit`;
                                                            }}
                                                        >
                                                            Edit
                                                        </button>
                                                    )}
                                                </div>
                                            </td>

                                        </tr>

                                    )
                                )}

                            </tbody>

                        </table>


                        {/* PAGINATION */}

                        <div className="ticket-pagination-wrapper">

                            <div className="ticket-pagination-info">

                                Showing{' '}
                                {filteredTickets.length === 0
                                    ? 0
                                    : startIndex + 1}

                                {' '}–{' '}

                                {Math.min(
                                    startIndex +
                                        ticketsPerPage,
                                    filteredTickets.length
                                )}

                                {' '}of{' '}

                                {filteredTickets.length}
                                {' '}tickets

                            </div>


                            <div className="ticket-pagination">

                                <button
                                    type="button"
                                    onClick={() =>
                                        setCurrentPage(
                                            (prev) =>
                                                Math.max(
                                                    prev - 1,
                                                    1
                                                )
                                        )
                                    }
                                    disabled={
                                        currentPage === 1
                                    }
                                >
                                    Previous
                                </button>


                                {Array.from(
                                    {
                                        length: totalPages
                                    },
                                    (_, index) =>
                                        index + 1
                                ).map((page) => (

                                    <button
                                        key={page}
                                        type="button"
                                        className={
                                            currentPage === page
                                                ? 'active'
                                                : ''
                                        }
                                        onClick={() =>
                                            setCurrentPage(page)
                                        }
                                    >
                                        {page}
                                    </button>

                                ))}


                                <button
                                    type="button"
                                    onClick={() =>
                                        setCurrentPage(
                                            (prev) =>
                                                Math.min(
                                                    prev + 1,
                                                    totalPages
                                                )
                                        )
                                    }
                                    disabled={
                                        currentPage ===
                                            totalPages ||
                                        totalPages === 0
                                    }
                                >
                                    Next
                                </button>

                            </div>

                        </div>

                    </div>

                )}

            </main>

        </div>
    );
}

export default Tickets;