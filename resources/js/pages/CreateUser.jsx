import React, { useState } from 'react';

function CreateUser() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('user');

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setMessage('');
        setError('');

        try {
            const response = await fetch('/users', {
                method: 'POST',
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
                    password,
                    role,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || 'Failed to create user.');
                return;
            }

            setMessage('User created successfully!');

            setName('');
            setEmail('');
            setPassword('');
            setRole('user');

        } catch (error) {
            setError('Unable to connect to the server.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="app">

            <aside className="sidebar">
                <h2>Ticket System</h2>

                <nav>
                    <a href="/">Dashboard</a>
                    <a href="/tickets">All Tickets</a>
                    <a href="/tickets/create">Create Ticket</a>
                    <a href="/my-tickets">My Tickets</a>
                    <a className="active" href="/users/create">
                        Add User
                    </a>
                </nav>
            </aside>

            <main className="main">

                <header className="topbar">
                    <h2>Add User</h2>

                    <button onClick={() => window.location.href = '/'}>
                        Dashboard
                    </button>
                </header>

                <div className="ticket-form">

                    <h1>Create New User</h1>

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

                    <form onSubmit={handleSubmit}>

                        <label>Name</label>

                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter user's name"
                            required
                        />

                        <label>Email</label>

                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter user's email"
                            required
                        />

                        <label>Password</label>

                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter password"
                            required
                        />

                        <label>Role</label>

                        <select
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                        >
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                        </select>

                        <button type="submit" disabled={loading}>
                            {loading ? 'Creating User...' : 'Create User'}
                        </button>

                    </form>

                </div>

            </main>

        </div>
    );
}

export default CreateUser;