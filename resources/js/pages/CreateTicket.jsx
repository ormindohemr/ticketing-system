import React, { useEffect, useState } from 'react';

function CreateTicket() {

    // ==================================================
    // CURRENT USER
    // ==================================================

    const [currentUser, setCurrentUser] = useState(null);

    // ==================================================
    // FORM
    // ==================================================

    const [email, setEmail] = useState('');
    const [fullname, setFullname] = useState('');
    const [facilityId, setFacilityId] = useState('');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [departmentId, setDepartmentId] = useState('');
    const [priority, setPriority] = useState('low');
    const [remoteAccess, setRemoteAccess] = useState('');
    const [systemErrorImage, setSystemErrorImage] = useState(null);

    // ==================================================
    // DATA
    // ==================================================

    const [facilities, setFacilities] = useState([]);
    const [categories, setCategories] = useState([]);
    const [departments, setDepartments] = useState([]);

    // ==================================================
    // STATES
    // ==================================================

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [savedTicketId, setSavedTicketId] = useState(null);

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

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || 'Unable to load user.'
                    );
                }

                return data;
            })
            .then((data) => {

                setCurrentUser(data);

                // Auto-fill user information
                setEmail(data.email || '');
                setFullname(data.name || '');

            })
            .catch((error) => {

                console.error(
                    'Failed to load current user:',
                    error
                );

            });

    }, []);

    // ==================================================
    // LOAD FACILITIES
    // ==================================================

    useEffect(() => {

        fetch('/facilities', {
            method: 'GET',
            headers: {
                Accept: 'application/json',
            },
            credentials: 'same-origin',
        })
            .then(async (response) => {

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message ||
                        'Unable to load facilities.'
                    );
                }

                return data;
            })
            .then((data) => {

                setFacilities(
                    Array.isArray(data)
                        ? data
                        : []
                );

            })
            .catch((error) => {

                console.error(
                    'Failed to load facilities:',
                    error
                );

            });

    }, []);

    // ==================================================
    // LOAD CATEGORIES
    // ==================================================

    useEffect(() => {

        fetch('/categories', {
            method: 'GET',
            headers: {
                Accept: 'application/json',
            },
            credentials: 'same-origin',
        })
            .then(async (response) => {

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message ||
                        'Unable to load categories.'
                    );
                }

                return data;
            })
            .then((data) => {

                setCategories(
                    Array.isArray(data)
                        ? data
                        : []
                );

            })
            .catch((error) => {

                console.error(
                    'Failed to load categories:',
                    error
                );

            });

    }, []);

    // ==================================================
    // LOAD DEPARTMENTS
    // ==================================================

    useEffect(() => {

        fetch('/departments', {
            method: 'GET',
            headers: {
                Accept: 'application/json',
            },
            credentials: 'same-origin',
        })
            .then(async (response) => {

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message ||
                        'Unable to load departments.'
                    );
                }

                return data;
            })
            .then((data) => {

                setDepartments(
                    Array.isArray(data)
                        ? data
                        : []
                );

            })
            .catch((error) => {

                console.error(
                    'Failed to load departments:',
                    error
                );

            })
            .finally(() => {

                setLoading(false);

            });

    }, []);

    // ==================================================
    // IMAGE CHANGE
    // ==================================================

    const handleImageChange = (event) => {

        const file = event.target.files[0];

        setError('');
        setMessage('');

        if (!file) {

            setSystemErrorImage(null);

            return;
        }

        // Maximum 5 MB
        if (file.size > 5 * 1024 * 1024) {

            setError(
                'System error picture must not exceed 5 MB.'
            );

            event.target.value = '';

            setSystemErrorImage(null);

            return;
        }

        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/webp',
        ];

        if (!allowedTypes.includes(file.type)) {

            setError(
                'Only JPG, JPEG, PNG, and WEBP images are allowed.'
            );

            event.target.value = '';

            setSystemErrorImage(null);

            return;
        }

        setSystemErrorImage(file);

    };

    // ==================================================
    // SUBMIT
    // ==================================================

    const handleSubmit = async (event) => {

        event.preventDefault();

        setMessage('');
        setError('');

        // Basic frontend validation
        if (!email.trim()) {

            setError('Email is required.');

            return;
        }

        if (!fullname.trim()) {

            setError('Full name is required.');

            return;
        }

        if (!facilityId) {

            setError('Please select a facility.');

            return;
        }

        if (!title.trim()) {

            setError('Ticket title is required.');

            return;
        }

        if (!description.trim()) {

            setError('Ticket description is required.');

            return;
        }

        setSubmitting(true);

        try {

            const formData = new FormData();

            formData.append(
                'email',
                email.trim()
            );

            formData.append(
                'fullname',
                fullname.trim()
            );

            formData.append(
                'facility_id',
                facilityId
            );

            formData.append(
                'title',
                title.trim()
            );

            formData.append(
                'description',
                description.trim()
            );

            formData.append(
                'priority',
                priority
            );

            // Optional
            if (categoryId) {

                formData.append(
                    'category_id',
                    categoryId
                );

            }

            if (departmentId) {

                formData.append(
                    'department_id',
                    departmentId
                );

            }

            if (remoteAccess.trim()) {

                formData.append(
                    'remote_access',
                    remoteAccess.trim()
                );

            }

            // Optional image
            if (systemErrorImage) {

                formData.append(
                    'system_error_image',
                    systemErrorImage
                );

            }

            const response = await fetch('/tickets', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                },
                credentials: 'same-origin',
                body: formData,
            });

            const data = await response.json();

if (!response.ok) {
    // Laravel validation errors
    if (response.status === 422) {

        const validationErrors =
            data.errors || {};

        const firstError =
            Object.values(validationErrors)
                .flat()[0];

        throw new Error(
            firstError ||
            data.message ||
            'Please check the form.'
        );
    }

    throw new Error(
        data.message ||
        'Failed to create ticket.'
    );
}

// SUCCESS
if (response.ok) {
    setSavedTicketId(data.ticket.id);
    setShowSuccessModal(true);
}

setMessage(
    'Ticket created successfully!'
);

            // Reset form
            setTitle('');
            setDescription('');
            setFacilityId('');
            setCategoryId('');
            setDepartmentId('');
            setPriority('low');
            setRemoteAccess('');
            setSystemErrorImage(null);

            const imageInput =
                document.getElementById(
                    'system-error-image'
                );

            if (imageInput) {
                imageInput.value = '';
            }

            // Redirect after successful creation
            setTimeout(() => {

                window.location.href =
                    `/tickets/${data.ticket.id}`;

            }, 1000);

        } catch (error) {

            console.error(
                'Create ticket error:',
                error
            );

            setError(
                error.message ||
                'Failed to create ticket.'
            );

        } finally {

            setSubmitting(false);

        }
    };

    // ==================================================
    // LOADING
    // ==================================================

    if (loading) {

        return (
            <div
                style={{
                    padding: '50px',
                    textAlign: 'center',
                }}
            >
                Loading ticket form...
            </div>
        );

    }

    // ==================================================
    // PAGE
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

                    <a href="/">
                        Dashboard
                    </a>

                    {currentUser?.role === 'admin' && (
                        <a href="/tickets">
                            All Tickets
                        </a>
                    )}

                    <a
                        className="active"
                        href="/tickets/create"
                    >
                        Create Ticket
                    </a>

                    <a href="/my-tickets">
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

            {/* ==================================================
                MAIN
            ================================================== */}

            <main className="main">

                <header className="topbar">

                    <h2>
                        Create Ticket
                    </h2>

                    <button
                        type="button"
                        onClick={() => {
                            if (
                                currentUser?.role === 'admin'
                            ) {
                                window.location.href =
                                    '/tickets';
                            } else {
                                window.location.href =
                                    '/my-tickets';
                            }
                        }}
                    >
                        ← Back
                    </button>

                </header>

                <div className="ticket-form">

                    <h1>
                        Create New Ticket
                    </h1>

                    <p>
                        Please provide complete information
                        about the problem.
                    </p>

                    {/* SUCCESS */}

                    {message && (
                        <div
                            style={{
                                padding: '12px 15px',
                                marginBottom: '20px',
                                borderRadius: '6px',
                                background: '#e8f7ee',
                                color: '#176b3a',
                                border: '1px solid #b8e0c8',
                            }}
                        >
                            {message}
                        </div>
                    )}

                    {/* ERROR */}

                    {error && (
                        <div
                            style={{
                                padding: '12px 15px',
                                marginBottom: '20px',
                                borderRadius: '6px',
                                background: '#fdecec',
                                color: '#a61b1b',
                                border: '1px solid #f3b7b7',
                            }}
                        >
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>

                        {/* ==================================================
                            REQUESTER INFORMATION
                        ================================================== */}

                        <div
                            style={{
                                marginBottom: '25px',
                            }}
                        >

                            <h3>
                                Requester Information
                            </h3>

                            <div
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns:
                                        'repeat(auto-fit, minmax(250px, 1fr))',
                                    gap: '15px',
                                }}
                            >

                                {/* EMAIL */}

                                <div>

                                    <label>
                                        Email
                                        <span
                                            style={{
                                                color: 'red',
                                            }}
                                        >
                                            {' '}*
                                        </span>
                                    </label>

                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) =>
                                            setEmail(
                                                e.target.value
                                            )
                                        }
                                        placeholder="Enter email address"
                                        required
                                    />

                                </div>

                                {/* FULL NAME */}

                                <div>

                                    <label>
                                        Full Name
                                        <span
                                            style={{
                                                color: 'red',
                                            }}
                                        >
                                            {' '}*
                                        </span>
                                    </label>

                                    <input
                                        type="text"
                                        value={fullname}
                                        onChange={(e) =>
                                            setFullname(
                                                e.target.value
                                            )
                                        }
                                        placeholder="Enter full name"
                                        required
                                    />

                                </div>

                            </div>

                        </div>

                        {/* ==================================================
                            FACILITY
                        ================================================== */}

                        <div
                            style={{
                                marginBottom: '25px',
                            }}
                        >

                            <label>
                                Name of Facility
                                <span
                                    style={{
                                        color: 'red',
                                    }}
                                >
                                    {' '}*
                                </span>
                            </label>

                            <select
                                value={facilityId}
                                onChange={(e) =>
                                    setFacilityId(
                                        e.target.value
                                    )
                                }
                                required
                            >

                                <option value="">
                                    -- Select Facility --
                                </option>

                                {facilities.map((facility) => (
                                    <option
                                        key={facility.id}
                                        value={facility.id}
                                    >
                                        {facility.name}
                                    </option>
                                ))}

                            </select>

                        </div>

                        {/* ==================================================
                            TICKET INFORMATION
                        ================================================== */}

                        <div
                            style={{
                                marginBottom: '25px',
                            }}
                        >

                            <h3>
                                Ticket Information
                            </h3>

                            {/* TITLE */}

                            <div
                                style={{
                                    marginBottom: '15px',
                                }}
                            >

                                <label>
                                    Ticket Title
                                    <span
                                        style={{
                                            color: 'red',
                                        }}
                                    >
                                        {' '}*
                                    </span>
                                </label>

                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) =>
                                        setTitle(
                                            e.target.value
                                        )
                                    }
                                    placeholder="Enter ticket title"
                                    required
                                />

                            </div>

                            {/* DESCRIPTION */}

                            <div
                                style={{
                                    marginBottom: '15px',
                                }}
                            >

                                <label>
                                    Description
                                    <span
                                        style={{
                                            color: 'red',
                                        }}
                                    >
                                        {' '}*
                                    </span>
                                </label>

                                <textarea
                                    value={description}
                                    onChange={(e) =>
                                        setDescription(
                                            e.target.value
                                        )
                                    }
                                    placeholder="Describe the system problem..."
                                    rows="6"
                                    required
                                />

                            </div>

                            {/* CATEGORY + DEPARTMENT + PRIORITY */}

                            <div
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns:
                                        'repeat(auto-fit, minmax(220px, 1fr))',
                                    gap: '15px',
                                }}
                            >

                                {/* CATEGORY */}

                                <div>

                                    <label>
                                        Category
                                    </label>

                                    <select
                                        value={categoryId}
                                        onChange={(e) =>
                                            setCategoryId(
                                                e.target.value
                                            )
                                        }
                                    >

                                        <option value="">
                                            -- Select Category --
                                        </option>

                                        {categories.map(
                                            (category) => (
                                                <option
                                                    key={
                                                        category.id
                                                    }
                                                    value={
                                                        category.id
                                                    }
                                                >
                                                    {
                                                        category.name
                                                    }
                                                </option>
                                            )
                                        )}

                                    </select>

                                </div>

                                {/* DEPARTMENT */}

                                <div>

                                    <label>
                                        Department
                                    </label>

                                    <select
                                        value={departmentId}
                                        onChange={(e) =>
                                            setDepartmentId(
                                                e.target.value
                                            )
                                        }
                                    >

                                        <option value="">
                                            -- Select Department --
                                        </option>

                                        {departments.map(
                                            (department) => (
                                                <option
                                                    key={
                                                        department.id
                                                    }
                                                    value={
                                                        department.id
                                                    }
                                                >
                                                    {
                                                        department.name
                                                    }
                                                </option>
                                            )
                                        )}

                                    </select>

                                </div>

                                {/* PRIORITY */}

                                <div>

                                    <label>
                                        Priority
                                    </label>

                                    <select
                                        value={priority}
                                        onChange={(e) =>
                                            setPriority(
                                                e.target.value
                                            )
                                        }
                                    >

                                        <option value="low">
                                            Low
                                        </option>

                                        <option value="medium">
                                            Medium
                                        </option>

                                        <option value="high">
                                            High
                                        </option>

                                        <option value="critical">
                                            Critical
                                        </option>

                                    </select>

                                </div>

                            </div>

                        </div>

                        {/* ==================================================
                            SYSTEM ERROR PICTURE
                        ================================================== */}

                        <div
                            style={{
                                marginBottom: '25px',
                            }}
                        >

                            <h3>
                                System Error Picture
                            </h3>

                            <label>
                                Upload Picture of System Error
                            </label>

                            <input
                                id="system-error-image"
                                type="file"
                                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                onChange={
                                    handleImageChange
                                }
                            />

                            <small
                                style={{
                                    display: 'block',
                                    marginTop: '8px',
                                    color: '#666',
                                }}
                            >
                                JPG, JPEG, PNG, or WEBP.
                                Maximum size: 5 MB.
                            </small>

                            {systemErrorImage && (
                                <p
                                    style={{
                                        marginTop: '8px',
                                        color: '#176b3a',
                                    }}
                                >
                                    Selected file:{' '}
                                    <strong>
                                        {
                                            systemErrorImage.name
                                        }
                                    </strong>
                                </p>
                            )}

                        </div>

                        {/* ==================================================
                            REMOTE ACCESS
                        ================================================== */}

                        <div
                            style={{
                                marginBottom: '25px',
                            }}
                        >

                            <h3>
                                Remote Support
                            </h3>

                            <label>
                                AnyDesk / UltraViewer
                                <span
                                    style={{
                                        color: '#777',
                                        fontWeight: 'normal',
                                    }}
                                >
                                    {' '} (Optional)
                                </span>
                            </label>

                            <textarea
                                value={remoteAccess}
                                onChange={(e) =>
                                    setRemoteAccess(
                                        e.target.value
                                    )
                                }
                                placeholder="Enter AnyDesk ID or UltraViewer ID if available..."
                                rows="3"
                            />

                            <small
                                style={{
                                    display: 'block',
                                    marginTop: '8px',
                                    color: '#666',
                                }}
                            >
                                Optional. You may enter the
                                AnyDesk ID or UltraViewer ID
                                for remote assistance.
                            </small>

                        </div>

                        {/* ==================================================
                            SUBMIT
                        ================================================== */}

                        <div
                            style={{
                                display: 'flex',
                                gap: '10px',
                                marginTop: '30px',
                            }}
                        >

                            <button
                                type="submit"
                                disabled={submitting}
                            >
                                {submitting
                                    ? 'Creating Ticket...'
                                    : 'Create Ticket'}
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    window.location.href =
                                        currentUser?.role ===
                                        'admin'
                                            ? '/tickets'
                                            : '/my-tickets';
                                }}
                                disabled={submitting}
                            >
                                Cancel
                            </button>

                        </div>

                    </form>

                </div>

            </main>

        </div>
    );
}

export default CreateTicket;