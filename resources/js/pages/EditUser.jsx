import React, { useEffect, useState } from 'react';
function EditUser() {

const userId = window.location.pathname.split('/')[2];

const [user, setUser] = useState(null);

const [name, setName] = useState('');
const [email, setEmail] = useState('');
const [role, setRole] = useState('user');
const [status, setStatus] = useState('active');
const [password, setPassword] = useState('');

const [loading, setLoading] = useState(true);
const [saving, setSaving] = useState(false);

const [message, setMessage] = useState('');
const [error, setError] = useState('');


    useEffect(() => {

        fetch(`/users/${userId}`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
            },
            credentials: 'same-origin',
        })
            .then(response => response.json())
            .then(data => {

                if (data.message) {
                    setError(data.message);
                    return;
                }

                setUser(data);

                setName(data.name || '');
                setEmail(data.email || '');
                setRole(data.role || 'user');
                setStatus(data.status || 'active');

            })
            .catch(() => {
                setError('Failed to load user.');
            })
            .finally(() => {
                setLoading(false);
            });

    }, [userId]);

    const handleUpdate = async (e) => {

        e.preventDefault();

        setSaving(true);
        setMessage('');
        setError('');

        try {

            const response = await fetch(`/users/${userId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document
                        .querySelector('meta[name="csrf-token"]')
                        ?.getAttribute('content'),
                },
                credentials: 'same-origin',
  body: JSON.stringify({
    name,
    email,
    role,
    status,
    password,
}),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(
                    data.message ||
                    'Failed to update user.'
                );

                return;
            }

            setMessage(
                'User updated successfully.'
            );

            setPassword('');

            setUser(data.user);

        } catch (error) {

            setError(
                'Unable to update user.'
            );

        } finally {

            setSaving(false);

        }
    };

    if (loading) {
        return (
            <div style={{
                padding: '50px',
                textAlign: 'center'
            }}>
                Loading user...
            </div>
        );
    }

    if (error && !user) {
        return (
            <div style={{
                padding: '50px'
            }}>
                <div className="login-error">
                    {error}
                </div>

                <button
                    onClick={() =>
                        window.location.href =
                            '/users/manage'
                    }
                >
                    Back to Users
                </button>
            </div>
        );
    }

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

                    <h2>Edit User</h2>

                    <button
                        onClick={() =>
                            window.location.href =
                                '/users/manage'
                        }
                    >
                        Back to Users
                    </button>

                </header>

                <div className="ticket-form">

                    <h1>
                        Edit User
                    </h1>

                    {message && (
                        <div className="login-success">
                            {message}
                        </div>
                    )}

                    {error && (
                        <div className="login-error">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleUpdate}>

                        <label>
                            Name
                        </label>

                        <input
                            type="text"
                            value={name}
                            onChange={(e) =>
                                setName(e.target.value)
                            }
                            required
                        />

                        <label>
                            Email
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            required
                        />

                        <label>
                            Role
                        </label>





                        <select
                            value={role}
                            onChange={(e) =>
                                setRole(e.target.value)
                            }
                        >
                            <option value="user">
                                User
                            </option>

                            <option value="admin">
                                Admin
                            </option>

<label>
    Status
</label>

<select
    value={status}
    onChange={(e) =>
        setStatus(e.target.value)
    }
>
    <option value="active">
        Active
    </option>

    <option value="inactive">
        Inactive
    </option>
</select>
                            
                        </select>




                        <label>
                            New Password
                        </label>

                        <input
                            type="password"
                            value={password}
                            onChange={(e) =>
                                setPassword(e.target.value)
                            }
                            placeholder="Leave blank to keep current password"
                        />

                        <button
                            type="submit"
                            disabled={saving}
                        >
                            {saving
                                ? 'Saving...'
                                : 'Update User'}
                        </button>

                    </form>

                </div>

            </main>

        </div>
    );
}

export default EditUser;