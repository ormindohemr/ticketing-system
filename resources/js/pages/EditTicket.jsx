import React, { useEffect, useState } from 'react';

function EditTicket() {
    const ticketId = window.location.pathname.split('/')[2];

    const [ticket, setTicket] = useState(null);
    const [currentUser, setCurrentUser] = useState(null);

    // Ticket fields
    const [email, setEmail] = useState('');
    const [fullname, setFullname] = useState('');
    const [facilityId, setFacilityId] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [departmentId, setDepartmentId] = useState('');

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');

    const [status, setStatus] = useState('');
    const [priority, setPriority] = useState('');
    const [assignedTo, setAssignedTo] = useState('');

    const [remoteAccess, setRemoteAccess] = useState('');
    const [attachments, setAttachments] = useState([]);
    const [selectedAttachments, setSelectedAttachments] = useState([]);

    // Dropdown data
    const [users, setUsers] = useState([]);
    const [facilities, setFacilities] = useState([]);
    const [categories, setCategories] = useState([]);
    const [departments, setDepartments] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    /*
    |--------------------------------------------------------------------------
    | Load current user
    |--------------------------------------------------------------------------
    */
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
                        data.message || 'Unable to get current user.'
                    );
                }

                return data;
            })
            .then((data) => {
                setCurrentUser(data);
            })
            .catch((error) => {
                console.error('Current user error:', error);
                setError(error.message);
            });
    }, []);

    /*
    |--------------------------------------------------------------------------
    | Load ticket + dropdown data
    |--------------------------------------------------------------------------
    */
    useEffect(() => {
        if (!ticketId) {
            setError('Invalid ticket ID.');
            setLoading(false);
            return;
        }

        Promise.all([
            fetch(`/api/tickets/${ticketId}`, {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                },
                credentials: 'same-origin',
            }),

            fetch('/users', {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                },
                credentials: 'same-origin',
            }),

            fetch('/facilities', {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                },
                credentials: 'same-origin',
            }),

            fetch('/categories', {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                },
                credentials: 'same-origin',
            }),

            fetch('/departments', {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                },
                credentials: 'same-origin',
            }),
        ])
            .then(async (responses) => {
                const [
                    ticketResponse,
                    usersResponse,
                    facilitiesResponse,
                    categoriesResponse,
                    departmentsResponse,
                ] = responses;

                const ticketData = await ticketResponse.json();

                if (!ticketResponse.ok) {
                    throw new Error(
                        ticketData.message || 'Unable to load ticket.'
                    );
                }

                let usersData = [];
                let facilitiesData = [];
                let categoriesData = [];
                let departmentsData = [];

                if (usersResponse.ok) {
                    usersData = await usersResponse.json();
                }

                if (facilitiesResponse.ok) {
                    facilitiesData = await facilitiesResponse.json();
                }

                if (categoriesResponse.ok) {
                    categoriesData = await categoriesResponse.json();
                }

                if (departmentsResponse.ok) {
                    departmentsData = await departmentsResponse.json();
                }

                return {
                    ticket: ticketData,
                    users: usersData,
                    facilities: facilitiesData,
                    categories: categoriesData,
                    departments: departmentsData,
                };
            })
            .then(
                ({
                    ticket,
                    users,
                    facilities,
                    categories,
                    departments,
                }) => {
                    setTicket(ticket);

                    // Load existing attachments
fetch(`/tickets/${ticketId}/attachments`, {
    headers: {
        Accept: 'application/json',
    },
    credentials: 'same-origin',
})
    .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || 'Unable to load attachments.'
            );
        }

        setAttachments(Array.isArray(data) ? data : []);
    })
    .catch((error) => {
        console.error('Attachment loading error:', error);
    });

                    // Requester information
                    setEmail(ticket.email || '');
                    setFullname(ticket.fullname || '');

                    setFacilityId(
                        ticket.facility_id
                            ? String(ticket.facility_id)
                            : ''
                    );

                    // Ticket information
                    setCategoryId(
                        ticket.category_id
                            ? String(ticket.category_id)
                            : ''
                    );

                    setDepartmentId(
                        ticket.department_id
                            ? String(ticket.department_id)
                            : ''
                    );

                    setTitle(ticket.title || '');
                    setDescription(ticket.description || '');

                    setStatus(ticket.status || '');
                    setPriority(ticket.priority || '');

                    setAssignedTo(
                        ticket.assigned_to
                            ? String(ticket.assigned_to)
                            : ''
                    );

                    setRemoteAccess(
                        ticket.remote_access || ''
                    );

                    setUsers(Array.isArray(users) ? users : []);
                    setFacilities(
                        Array.isArray(facilities)
                            ? facilities
                            : []
                    );
                    setCategories(
                        Array.isArray(categories)
                            ? categories
                            : []
                    );
                    setDepartments(
                        Array.isArray(departments)
                            ? departments
                            : []
                    );

                    setError('');
                }
            )
            .catch((error) => {
                console.error(
                    'Failed to load edit ticket:',
                    error
                );

                setError(
                    error.message ||
                    'Unable to load ticket.'
                );
            })
            .finally(() => {
                setLoading(false);
            });
    }, [ticketId]);

    /*
    |--------------------------------------------------------------------------
    | Handle image selection
    |--------------------------------------------------------------------------
    */
    const handleImageChange = (event) => {
        const file = event.target.files[0];

        if (!file) {
            setSelectedAttachments([]);
            return;
        }

        const allowedTypes = [
            'image/jpeg',
            'image/jpg',
            'image/png',
            'image/webp',
        ];

        if (!allowedTypes.includes(file.type)) {
            setError(
                'Invalid image format. Please use JPG, JPEG, PNG, or WEBP.'
            );

            event.target.value = '';
            setSelectedAttachments([]);

            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError(
                'Image is too large. Maximum file size is 5MB.'
            );

            event.target.value = '';
            setSelectedAttachments([]);

            return;
        }

        setError('');
        setSystemErrorImage(file);
    };


    const handleAttachmentsChange = (event) => {
    const files = Array.from(event.target.files || []);

    const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/webp',
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    if (files.length > 5) {
        setError('You can upload a maximum of 5 files at a time.');
        event.target.value = '';
        return;
    }

    const invalidFile = files.find(
        (file) =>
            !allowedTypes.includes(file.type) ||
            file.size > 10 * 1024 * 1024
    );

    if (invalidFile) {
        setError(
            'Invalid file. Use JPG, PNG, WEBP, PDF, DOC, or DOCX. Maximum 10MB per file.'
        );
        event.target.value = '';
        return;
    }

    setError('');
    setSelectedAttachments(files);
};
    /*
    |--------------------------------------------------------------------------
    | Submit
    |--------------------------------------------------------------------------
    */
    const handleSubmit = async (event) => {
        event.preventDefault();

        setSaving(true);
        setError('');
        setSuccess('');

        try {
            const formData = new FormData();

            /*
            |--------------------------------------------------------------------------
            | Requester information
            |--------------------------------------------------------------------------
            */
            formData.append('email', email);
            formData.append('fullname', fullname);

            if (facilityId) {
                formData.append(
                    'facility_id',
                    facilityId
                );
            }

            /*
            |--------------------------------------------------------------------------
            | Ticket information
            |--------------------------------------------------------------------------
            */
            formData.append('title', title);
            formData.append('description', description);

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

            formData.append('priority', priority);
            formData.append('status', status);

            /*
            |--------------------------------------------------------------------------
            | Remote support
            |--------------------------------------------------------------------------
            */
            formData.append(
                'remote_access',
                remoteAccess
            );

            /*
            |--------------------------------------------------------------------------
            | New system error image
            |--------------------------------------------------------------------------
            */
// Upload new attachments
selectedAttachments.forEach((file) => {
    formData.append('attachments[]', file);
});

            /*
            |--------------------------------------------------------------------------
            | Admin assignment
            |--------------------------------------------------------------------------
            */
            if (currentUser?.role === 'admin') {
                formData.append(
                    'assigned_to',
                    assignedTo || ''
                );
            }

            /*
            |--------------------------------------------------------------------------
            | Laravel method spoofing
            |--------------------------------------------------------------------------
            */
            formData.append('_method', 'PUT');

const response = await fetch(
    `/tickets/${ticketId}`,
    {
        method: 'POST',
        headers: {
            Accept: 'application/json',
        },
        credentials: 'same-origin',
        body: formData,
    }
);

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    'Unable to update ticket.'
                );
            }

            setTicket(data.ticket);

            setEmail(data.ticket.email || '');
            setFullname(data.ticket.fullname || '');

            setFacilityId(
                data.ticket.facility_id
                    ? String(data.ticket.facility_id)
                    : ''
            );

            setCategoryId(
                data.ticket.category_id
                    ? String(data.ticket.category_id)
                    : ''
            );

            setDepartmentId(
                data.ticket.department_id
                    ? String(data.ticket.department_id)
                    : ''
            );

            setTitle(data.ticket.title || '');
            setDescription(
                data.ticket.description || ''
            );

            setStatus(data.ticket.status || '');
            setPriority(data.ticket.priority || '');

            setAssignedTo(
                data.ticket.assigned_to
                    ? String(data.ticket.assigned_to)
                    : ''
            );

            setRemoteAccess(
                data.ticket.remote_access || ''
            );

            setSelectedAttachments([]);

            setSuccess(
                'Ticket updated successfully.'
            );

            window.scrollTo({
                top: 0,
                behavior: 'smooth',
            });

        } catch (error) {
            console.error(
                'Failed to update ticket:',
                error
            );

            setError(
                error.message ||
                'Unable to update ticket.'
            );
        } finally {
            setSaving(false);
        }
    };

    /*
    |--------------------------------------------------------------------------
    | Back
    |--------------------------------------------------------------------------
    */
    const goBack = () => {
        window.location.href =
            `/tickets/${ticketId}`;
    };

    /*
    |--------------------------------------------------------------------------
    | Loading
    |--------------------------------------------------------------------------
    */
    if (loading) {
        return (
            <div className="ticket-details-loading">
                <div className="loading-spinner">
                    ⏳
                </div>

                <p>
                    Loading ticket...
                </p>
            </div>
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Error
    |--------------------------------------------------------------------------
    */
    if (error && !ticket) {
        return (
            <div className="ticket-details-error">

                <div className="ticket-error-card">

                    <div className="ticket-error-icon">
                        ⚠️
                    </div>

                    <h2>
                        Unable to Load Ticket
                    </h2>

                    <p>
                        {error}
                    </p>

                    <button
                        onClick={goBack}
                        className="back-ticket-button"
                    >
                        ← Back to Ticket
                    </button>

                </div>

            </div>
        );
    }

    if (!ticket) {
        return null;
    }

    return (
        <div className="app">

            {/* =========================================================
                SIDEBAR
            ========================================================= */}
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

                    <a href="/tickets/create">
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

            {/* =========================================================
                MAIN
            ========================================================= */}
            <main className="main">

                <header className="topbar">

                    <div>

                        <h2>
                            Edit Ticket
                        </h2>

                        <p className="topbar-subtitle">
                            Update ticket information and details.
                        </p>

                    </div>

                    <button
                        className="create-ticket-button"
                        onClick={() => {
                            window.location.href =
                                `/tickets/${ticketId}`;
                        }}
                    >
                        View Ticket
                    </button>

                </header>

                <div className="ticket-details-navigation">

                    <button
                        onClick={goBack}
                        className="back-ticket-button"
                    >
                        ← Back to Ticket
                    </button>

                </div>

                <section className="ticket-details-card">

                    <div className="ticket-details-header">

                        <div>

                            <div className="ticket-number">
                                Ticket #{ticket.id}
                            </div>

                            <h1>
                                Edit Ticket
                            </h1>

                        </div>

                    </div>

                    {error && (
                        <div className="edit-ticket-error">
                            ⚠️ {error}
                        </div>
                    )}

                    {success && (
                        <div className="edit-ticket-success">
                            ✓ {success}
                        </div>
                    )}

                    <form
                        onSubmit={handleSubmit}
                        className="edit-ticket-form"
                    >

                        {/* =================================================
                            REQUESTER INFORMATION
                        ================================================= */}
                        <div className="edit-section">

                            <h3>
                                Requester Information
                            </h3>

                            <div className="edit-ticket-grid">

                                <div className="edit-ticket-field">

                                    <label>
                                        Full Name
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

                                <div className="edit-ticket-field">

                                    <label>
                                        Email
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

                                <div className="edit-ticket-field">

                                    <label>
                                        Facility
                                    </label>

                                    <select
                                        value={facilityId}
                                        onChange={(e) =>
                                            setFacilityId(
                                                e.target.value
                                            )
                                        }
                                    >

                                        <option value="">
                                            Select Facility
                                        </option>

                                        {facilities.map(
                                            (facility) => (
                                                <option
                                                    key={
                                                        facility.id
                                                    }
                                                    value={
                                                        facility.id
                                                    }
                                                >
                                                    {facility.name}
                                                </option>
                                            )
                                        )}

                                    </select>

                                </div>

                            </div>

                        </div>

                        {/* =================================================
                            TICKET INFORMATION
                        ================================================= */}
                        <div className="edit-section">

                            <h3>
                                Ticket Information
                            </h3>

                            <div className="edit-ticket-grid">

                                <div className="edit-ticket-field">

                                    <label>
                                        Title
                                    </label>

                                    <input
                                        type="text"
                                        value={title}
                                        onChange={(e) =>
                                            setTitle(
                                                e.target.value
                                            )
                                        }
                                        required
                                    />

                                </div>

                                <div className="edit-ticket-field">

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
                                            Select Category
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
                                                    {category.name}
                                                </option>
                                            )
                                        )}

                                    </select>

                                </div>

                                <div className="edit-ticket-field">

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
                                            Select Department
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
                                                    {department.name}
                                                </option>
                                            )
                                        )}

                                    </select>

                                </div>

                                <div className="edit-ticket-field">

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
                                        required
                                    >

                                        <option value="">
                                            Select Priority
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

                                        <option value="critical">
                                            Critical
                                        </option>

                                    </select>

                                </div>

                                <div className="edit-ticket-field">

                                    <label>
                                        Status
                                    </label>

                                    <select
                                        value={status}
                                        onChange={(e) =>
                                            setStatus(
                                                e.target.value
                                            )
                                        }
                                        required
                                    >

                                        <option value="open">
                                            Open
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

                                </div>

                                {currentUser?.role === 'admin' && (
                                    <div className="edit-ticket-field">

                                        <label>
                                            Assigned To
                                        </label>

                                        <select
                                            value={assignedTo}
                                            onChange={(e) =>
                                                setAssignedTo(
                                                    e.target.value
                                                )
                                            }
                                        >

                                            <option value="">
                                                Unassigned
                                            </option>

                                            {users
                                                .filter(
                                                    (user) =>
                                                        user.role === 'user' &&
                                                        user.status === 'active'
                                                )
                                                .map(
                                                    (user) => (
                                                        <option
                                                            key={
                                                                user.id
                                                            }
                                                            value={
                                                                user.id
                                                            }
                                                        >
                                                            {user.name}
                                                        </option>
                                                    )
                                                )}

                                        </select>

                                    </div>
                                )}

                            </div>

                        </div>

                        {/* =================================================
                            DESCRIPTION
                        ================================================= */}
                        <div className="edit-section">

                            <h3>
                                Description
                            </h3>

                            <div className="edit-ticket-field">

                                <label>
                                    Problem Description
                                </label>

                                <textarea
                                    value={description}
                                    onChange={(e) =>
                                        setDescription(
                                            e.target.value
                                        )
                                    }
                                    rows="6"
                                    required
                                />

                            </div>

                        </div>


{/* =================================================
    ATTACHMENTS
================================================= */}
<div className="edit-section">

    <h3>Attachments</h3>

    {/* Old system error image, if any */}
    {ticket.system_error_image && (
        <div className="current-image-box">
            <p>Previous system error image:</p>

            <img
                src={`/storage/${ticket.system_error_image}`}
                alt="Previous System Error"
                className="edit-system-error-image"
            />
        </div>
    )}

    {/* Existing attachments */}
    {attachments.length > 0 && (
        <div className="current-image-box">
            <p>Existing Attachments:</p>

            {attachments.map((attachment) => (
                <div key={attachment.id}>
                    <a
                        href={`/storage/${attachment.file_path}`}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        {attachment.file_name}
                    </a>
                </div>
            ))}
        </div>
    )}

    {/* Upload new attachments */}
    <div className="edit-ticket-field">

        <label>Upload New Pictures / Files</label>

        <input
            type="file"
            multiple
            accept=".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx"
            onChange={handleAttachmentsChange}
        />

        <small>
            JPG, PNG, WEBP, PDF, DOC, DOCX.
            Maximum 5 files at a time, 10MB each.
        </small>

        {selectedAttachments.length > 0 && (
            <div className="selected-files">
                <p>Selected files:</p>

                {selectedAttachments.map((file, index) => (
                    <div key={index}>
                        {file.name}
                    </div>
                ))}
            </div>
        )}

    </div>

</div>


                        {/* =================================================
                            REMOTE SUPPORT
                        ================================================= */}
                        <div className="edit-section">

                            <h3>
                                Remote Support
                            </h3>

                            <div className="edit-ticket-field">

                                <label>
                                    AnyDesk / UltraViewer
                                </label>

                                <textarea
                                    value={remoteAccess}
                                    onChange={(e) =>
                                        setRemoteAccess(
                                            e.target.value
                                        )
                                    }
                                    rows="4"
                                    placeholder="Enter AnyDesk ID, UltraViewer ID, or other remote support information..."
                                />

                            </div>

                        </div>

                        {/* =================================================
                            ACTIONS
                        ================================================= */}
                        <div className="ticket-details-actions">

                            <button
                                type="button"
                                className="back-ticket-button"
                                onClick={goBack}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="ticket-edit-button"
                                disabled={saving}
                            >
                                {saving
                                    ? 'Saving...'
                                    : 'Save Changes'}
                            </button>

                        </div>

                    </form>

                </section>

            </main>

        </div>
    );
}

export default EditTicket;