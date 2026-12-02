import React, { useEffect, useState } from 'react';

function Departments() {

    const [departments, setDepartments] = useState([]);
    const [name, setName] = useState('');
    const [editingId, setEditingId] = useState(null);

    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const loadDepartments = async () => {

        try {

            const response = await fetch('/departments', {
                headers: {
                    'Accept': 'application/json',
                },
                credentials: 'same-origin',
            });

            const data = await response.json();

            setDepartments(data);

        } catch (error) {

            setError('Failed to load departments.');

        }
    };

    useEffect(() => {
        loadDepartments();
    }, []);

    const handleSubmit = async (e) => {

        e.preventDefault();

        setMessage('');
        setError('');

        if (!name.trim()) {
            setError('Department name is required.');
            return;
        }

        try {

            let response;

            if (editingId) {

                // EDIT
                response = await fetch(
                    `/departments/${editingId}`,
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
                            name: name,
                        }),
                    }
                );

            } else {

                // ADD
                response = await fetch(
                    '/departments',
                    {
                        method: 'POST',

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
                            name: name,
                        }),
                    }
                );
            }

            const data = await response.json();

            if (!response.ok) {

                setError(
                    data.message ||
                    'Failed to save department.'
                );

                return;
            }

            if (editingId) {

                setMessage(
                    'Department updated successfully.'
                );

            } else {

                setMessage(
                    'Department added successfully.'
                );

            }

            setName('');
            setEditingId(null);

            loadDepartments();

        } catch (error) {

            setError('Unable to save department.');

        }
    };

    const handleEdit = (department) => {

        setEditingId(department.id);
        setName(department.name);

        setMessage('');
        setError('');

    };

    const handleDelete = async (id) => {

    const confirmed = window.confirm(
        'Are you sure you want to delete this department?'
    );

    if (!confirmed) {
        return;
    }

    setMessage('');
    setError('');

    try {

        const response = await fetch(
            `/departments/${id}`,
            {
                method: 'DELETE',

                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document
                        .querySelector(
                            'meta[name="csrf-token"]'
                        )
                        ?.getAttribute('content'),
                },

                credentials: 'same-origin',
            }
        );

        const data = await response.json();

        if (!response.ok) {

            setError(
                data.message ||
                'Failed to delete department.'
            );

            return;
        }

        setMessage(
            'Department deleted successfully.'
        );

        loadDepartments();

    } catch (error) {

        setError(
            'Unable to delete department.'
        );

    }
};

    const handleCancelEdit = () => {

        setEditingId(null);
        setName('');

        setMessage('');
        setError('');

    };

    return (

        <div className="app">

            <aside className="sidebar">

                <h2>
                    Ticket System
                </h2>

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

                    <a
                        className="active"
                        href="/departments/manage"
                    >
                        Departments
                    </a>

                    <a href="/users/create">
                        Add User
                    </a>

                </nav>

            </aside>

            <main className="main">

                <header className="topbar">

                    <h2>
                        Department Management
                    </h2>

                </header>

                <div className="ticket-form">

                    <h1>
                        {editingId
                            ? 'Edit Department'
                            : 'Add Department'}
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

                    <form onSubmit={handleSubmit}>

                        <label>
                            Department Name
                        </label>

                        <input
                            type="text"
                            value={name}
                            onChange={(e) =>
                                setName(e.target.value)
                            }
                            placeholder="Enter department name"
                        />

                        <button type="submit">

                            {editingId
                                ? 'Update Department'
                                : '+ Add Department'}

                        </button>

                        {editingId && (

                            <button
                                type="button"
                                onClick={handleCancelEdit}
                                style={{
                                    marginLeft: '10px'
                                }}
                            >
                                Cancel
                            </button>

                        )}

                    </form>

                    <hr />

                    <h2>
                        Department List
                    </h2>

                    {departments.length === 0 ? (

                        <p>
                            No departments found.
                        </p>

                    ) : (

                        <table
                            style={{
                                width: '100%',
                                borderCollapse: 'collapse',
                                marginTop: '20px'
                            }}
                        >

                            <thead>

                                <tr>

                                    <th
                                        style={{
                                            padding: '12px',
                                            textAlign: 'left'
                                        }}
                                    >
                                        ID
                                    </th>

                                    <th
                                        style={{
                                            padding: '12px',
                                            textAlign: 'left'
                                        }}
                                    >
                                        Department Name
                                    </th>

                                    <th
                                        style={{
                                            padding: '12px',
                                            textAlign: 'left'
                                        }}
                                    >
                                        Action
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {departments.map(department => (

                                    <tr key={department.id}>

                                        <td
                                            style={{
                                                padding: '12px'
                                            }}
                                        >
                                            {department.id}
                                        </td>

                                        <td
                                            style={{
                                                padding: '12px'
                                            }}
                                        >
                                            {department.name}
                                        </td>

                                        <td
                                            style={{
                                                padding: '12px'
                                            }}
                                        >

<button
    onClick={() =>
        handleEdit(department)
    }
>
    Edit
</button>

<button
    onClick={() =>
        handleDelete(department.id)
    }
    style={{
        marginLeft: '10px'
    }}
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

export default Departments;