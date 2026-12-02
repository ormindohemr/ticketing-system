import React, { useEffect, useState } from 'react';

function Categories() {

    const [categories, setCategories] = useState([]);
    const [name, setName] = useState('');
    const [editingId, setEditingId] = useState(null);

    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const loadCategories = async () => {

        try {

            const response = await fetch('/categories', {
                headers: {
                    'Accept': 'application/json',
                },
                credentials: 'same-origin',
            });

            const data = await response.json();

            setCategories(data);

        } catch (error) {

            setError('Failed to load categories.');

        }
    };

    useEffect(() => {
        loadCategories();
    }, []);

    const handleSubmit = async (e) => {

        e.preventDefault();

        setMessage('');
        setError('');

        if (!name.trim()) {
            setError('Category name is required.');
            return;
        }

        try {

            let response;

            if (editingId) {

                // EDIT
                response = await fetch(
                    `/categories/${editingId}`,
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
                    '/categories',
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
                    'Failed to save category.'
                );

                return;
            }

            if (editingId) {

                setMessage(
                    'Category updated successfully.'
                );

            } else {

                setMessage(
                    'Category added successfully.'
                );

            }

            setName('');
            setEditingId(null);

            loadCategories();

        } catch (error) {

            setError('Unable to save category.');

        }
    };

    const handleEdit = (category) => {

        setEditingId(category.id);
        setName(category.name);

        setMessage('');
        setError('');

    };

    const handleCancelEdit = () => {

        setEditingId(null);
        setName('');

        setMessage('');
        setError('');

    };


    const handleDelete = async (id) => {

    const confirmed = window.confirm(
        'Are you sure you want to delete this category?'
    );

    if (!confirmed) {
        return;
    }

    setMessage('');
    setError('');

    try {

        const response = await fetch(
            `/categories/${id}`,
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
                'Failed to delete category.'
            );

            return;
        }

        setMessage(
            'Category deleted successfully.'
        );

        loadCategories();

    } catch (error) {

        setError(
            'Unable to delete category.'
        );

    }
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

                    <a
                        className="active"
                        href="/categories/manage"
                    >
                        Categories
                    </a>

                    <a href="/departments/manage">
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
                        Category Management
                    </h2>

                </header>

                <div className="ticket-form">

                    <h1>
                        {editingId
                            ? 'Edit Category'
                            : 'Add Category'}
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
                            Category Name
                        </label>

                        <input
                            type="text"
                            value={name}
                            onChange={(e) =>
                                setName(e.target.value)
                            }
                            placeholder="Enter category name"
                        />

                        <button type="submit">

                            {editingId
                                ? 'Update Category'
                                : '+ Add Category'}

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
                        Category List
                    </h2>

                    {categories.length === 0 ? (

                        <p>
                            No categories found.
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
                                        Category Name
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

                                {categories.map(category => (

                                    <tr key={category.id}>

                                        <td
                                            style={{
                                                padding: '12px'
                                            }}
                                        >
                                            {category.id}
                                        </td>

                                        <td
                                            style={{
                                                padding: '12px'
                                            }}
                                        >
                                            {category.name}
                                        </td>

                                        <td
                                            style={{
                                                padding: '12px'
                                            }}
                                        >

<button
    onClick={() =>
        handleEdit(category)
    }
>
    Edit
</button>

<button
    onClick={() =>
        handleDelete(category.id)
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

export default Categories;