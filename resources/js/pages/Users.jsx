import React, { useEffect, useState } from 'react';

function Users() {

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadUsers = async () => {

        try {

            const response = await fetch('/users', {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                },
                credentials: 'same-origin',
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Failed to load users.'
                );
            }

            setUsers(data);

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);

        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const handleDelete = async (userId) => {

        const confirmed = window.confirm(
            'Are you sure you want to delete this user?'
        );

        if (!confirmed) {
            return;
        }

        try {

            const response = await fetch(`/users/${userId}`, {
                method: 'DELETE',
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document
                        .querySelector('meta[name="csrf-token"]')
                        ?.getAttribute('content'),
                },
                credentials: 'same-origin',
            });

            const data = await response.json();

            if (!response.ok) {
                alert(
                    data.message ||
                    'Failed to delete user.'
                );

                return;
            }

            alert('User deleted successfully.');

            loadUsers();

        } catch (error) {

            alert('Unable to delete user.');

        }
    };

    const handleStatusChange = async (userId, currentStatus) => {

        const newStatus =
            currentStatus === 'active'
                ? 'inactive'
                : 'active';

        const action =
            newStatus === 'active'
                ? 'activate'
                : 'deactivate';

        const confirmed = window.confirm(
            `Are you sure you want to ${action} this user?`
        );

        if (!confirmed) {
            return;
        }

        try {

            const response = await fetch(
                `/users/${userId}/status`,
                {
                    method: 'PUT',

                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',

                        'X-CSRF-TOKEN': document
                            .querySelector(
                                'meta[name="csrf-token"]'
                            )
                            ?.getAttribute('content'),
                    },

                    credentials: 'same-origin',

                    body: JSON.stringify({
                        status: newStatus,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {

                alert(
                    data.message ||
                    'Failed to update user status.'
                );

                return;
            }

            alert('User status updated successfully.');

            loadUsers();

        } catch (error) {

            alert(
                'Unable to update user status.'
            );

        }
    };

    return (
        <div className="app">

            <aside className="sidebar">

                <h2>Ticket System</h2>

                <nav>

                    <a href="/">
                        Dashboard
                    </a>

                    <a href="/tickets">
                        All Tickets
                    </a>

                    <a href="/tickets/create">
                        Create Ticket
                    </a>

                    <a href="/my-tickets">
                        My Tickets
                    </a>

                    <a href="/categories/manage">
                        Categories
                    </a>

                    <a href="/departments/manage">
                        Departments
                    </a>

                    <a
                        className="active"
                        href="/users/manage"
                    >
                        Users
                    </a>

                </nav>

            </aside>

            <main className="main">

                <header className="topbar">

                    <h2>Users</h2>

                    <button
                        onClick={() =>
                            window.location.href =
                                '/users/create'
                        }
                    >
                        + Add User
                    </button>

                </header>

                <div className="ticket-form">

                    <h1>User Management</h1>

                    {loading && (
                        <p>Loading users...</p>
                    )}

                    {error && (
                        <div className="login-error">
                            {error}
                        </div>
                    )}

                    {!loading && !error && (

                        <table
                            style={{
                                width: '100%',
                                borderCollapse: 'collapse',
                                marginTop: '20px'
                            }}
                        >

                            <thead>

                                <tr>

                                    <th style={{
                                        padding: '12px',
                                        textAlign: 'left'
                                    }}>
                                        ID
                                    </th>

                                    <th style={{
                                        padding: '12px',
                                        textAlign: 'left'
                                    }}>
                                        Name
                                    </th>

                                    <th style={{
                                        padding: '12px',
                                        textAlign: 'left'
                                    }}>
                                        Email
                                    </th>

                                    <th style={{
                                        padding: '12px',
                                        textAlign: 'left'
                                    }}>
                                        Role
                                    </th>

                                    <th style={{
                                        padding: '12px',
                                        textAlign: 'left'
                                    }}>
                                        Status
                                    </th>

                                    <th style={{
                                        padding: '12px',
                                        textAlign: 'left'
                                    }}>
                                        Action
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {users.map(user => (

                                    <tr key={user.id}>

                                        {/* ID */}
                                        <td style={{
                                            padding: '12px'
                                        }}>
                                            {user.id}
                                        </td>

                                        {/* NAME */}
                                        <td style={{
                                            padding: '12px'
                                        }}>
                                            {user.name}
                                        </td>

                                        {/* EMAIL */}
                                        <td style={{
                                            padding: '12px'
                                        }}>
                                            {user.email}
                                        </td>

                                        {/* ROLE */}
                                        <td style={{
                                            padding: '12px'
                                        }}>
                                            {user.role}
                                        </td>

                                        {/* STATUS */}
                                        <td style={{
                                            padding: '12px',
                                            fontWeight: 'bold',
                                            color:
                                                user.status === 'active'
                                                    ? 'green'
                                                    : 'red'
                                        }}>
                                            {user.status === 'active'
                                                ? 'Active'
                                                : 'Inactive'}
                                        </td>

                                        {/* ACTION */}
                                        <td style={{
                                            padding: '12px'
                                        }}>

                                            <button
                                                onClick={() =>
                                                    window.location.href =
                                                        `/users/${user.id}/edit`
                                                }
                                            >
                                                Edit
                                            </button>

                                            <button
                                                style={{
                                                    marginLeft: '8px'
                                                }}
                                                onClick={() =>
                                                    handleStatusChange(
                                                        user.id,
                                                        user.status
                                                    )
                                                }
                                            >
                                                {user.status === 'active'
                                                    ? 'Deactivate'
                                                    : 'Activate'}
                                            </button>

                                            <button
                                                style={{
                                                    marginLeft: '8px'
                                                }}
                                                onClick={() =>
                                                    handleDelete(
                                                        user.id
                                                    )
                                                }
                                            >
                                                Delete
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

export default Users;