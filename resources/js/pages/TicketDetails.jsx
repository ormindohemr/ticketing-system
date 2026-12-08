import React, { useEffect, useState } from 'react';

function TicketDetails({ user, onLogout }) {
    const ticketId = window.location.pathname.split('/').pop();

    const [ticket, setTicket] = useState(null);
    const [currentUser, setCurrentUser] = useState(user || null);

    const [history, setHistory] = useState([]);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [attachments, setAttachments] = useState([]);
    const [attachmentsLoading, setAttachmentsLoading] = useState(true);
    const [uploadingAttachments, setUploadingAttachments] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState([]);

    const [loading, setLoading] = useState(true);
    const [historyLoading, setHistoryLoading] = useState(true);
    const [commentsLoading, setCommentsLoading] = useState(true);

    const [saving, setSaving] = useState(false);
    const [commentSubmitting, setCommentSubmitting] = useState(false);

    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    

    /*
    |--------------------------------------------------------------------------
    | EDIT OPTIONS
    |--------------------------------------------------------------------------
    */

    const [users, setUsers] = useState([]);
    const [facilities, setFacilities] = useState([]);
    const [categories, setCategories] = useState([]);
    const [departments, setDepartments] = useState([]);

    const [systemErrorImage, setSystemErrorImage] = useState(null);

    /*
    |--------------------------------------------------------------------------
    | EDIT DATA
    |--------------------------------------------------------------------------
    */

    const [editData, setEditData] = useState({
        email: '',
        fullname: '',
        facility_id: '',
        title: '',
        description: '',
        category_id: '',
        department_id: '',
        priority: 'low',
        status: 'open',
        remote_access: '',
        assigned_to: '',
    });

    /*
    |--------------------------------------------------------------------------
    | IMAGE URL
    |--------------------------------------------------------------------------
    */

    const getImageUrl = (imagePath) => {
        if (!imagePath) {
            return '';
        }

        if (
            imagePath.startsWith('http://') ||
            imagePath.startsWith('https://')
        ) {
            return imagePath;
        }

        return `/storage/${imagePath}`;
    };

    /*
    |--------------------------------------------------------------------------
    | FORMAT STATUS
    |--------------------------------------------------------------------------
    */

    const formatStatus = (status) => {
        if (!status) {
            return 'Unknown';
        }

        return status
            .replace(/_/g, ' ')
            .replace(/\b\w/g, (char) => char.toUpperCase());
    };

    /*
    |--------------------------------------------------------------------------
    | FORMAT PRIORITY
    |--------------------------------------------------------------------------
    */

    const formatPriority = (priority) => {
        if (!priority) {
            return 'Unknown';
        }

        return priority
            .replace(/_/g, ' ')
            .replace(/\b\w/g, (char) => char.toUpperCase());
    };

    /*
    |--------------------------------------------------------------------------
    | UPDATE EDIT DATA
    |--------------------------------------------------------------------------
    */

    const updateEditData = (field, value) => {
        setEditData((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    /*
    |--------------------------------------------------------------------------
    | CSRF TOKEN
    |--------------------------------------------------------------------------
    */

    const getCsrfToken = () => {
        const meta = document.querySelector(
            'meta[name="csrf-token"]'
        );

        return meta ? meta.getAttribute('content') : '';
    };

    /*
    |--------------------------------------------------------------------------
    | LOAD CURRENT USER
    |--------------------------------------------------------------------------
    */

    const loadCurrentUser = async () => {
        try {
            const response = await fetch('/user', {
                credentials: 'same-origin',
                headers: {
                    Accept: 'application/json',
                },
            });

            if (!response.ok) {
                return;
            }

            const data = await response.json();

            setCurrentUser(data);
        } catch (err) {
            console.error(
                'Error loading current user:',
                err
            );
        }
    };

    /*
    |--------------------------------------------------------------------------
    | LOAD TICKET
    |--------------------------------------------------------------------------
    */

    const loadTicket = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await fetch(
                `/api/tickets/${ticketId}`,
                {
                    credentials: 'same-origin',
                    headers: {
                        Accept: 'application/json',
                    },
                }
            );

            if (!response.ok) {
                throw new Error(
                    'Failed to load ticket.'
                );
            }

            const data = await response.json();

            setTicket(data);

            setEditData({
                email:
                    data.email ||
                    data.user?.email ||
                    '',

                fullname:
                    data.fullname ||
                    data.user?.name ||
                    '',

                facility_id:
                    data.facility_id
                        ? String(data.facility_id)
                        : '',

                title:
                    data.title || '',

                description:
                    data.description || '',

                category_id:
                    data.category_id
                        ? String(data.category_id)
                        : '',

                department_id:
                    data.department_id
                        ? String(data.department_id)
                        : '',

                priority:
                    data.priority || 'low',

                status:
                    data.status || 'open',

                remote_access:
                    data.remote_access || '',

                assigned_to:
                    data.assigned_to
                        ? String(data.assigned_to)
                        : '',
            });

        } catch (err) {
            console.error(
                'Error loading ticket:',
                err
            );

            setError(
                'Unable to load ticket details.'
            );
        } finally {
            setLoading(false);
        }
    };

    /*
    |--------------------------------------------------------------------------
    | LOAD HISTORY
    |--------------------------------------------------------------------------
    */

    const loadHistory = async () => {
        try {
            setHistoryLoading(true);

            const response = await fetch(
                `/api/tickets/${ticketId}/history`,
                {
                    credentials: 'same-origin',
                    headers: {
                        Accept: 'application/json',
                    },
                }
            );

            if (!response.ok) {
                return;
            }

            const data = await response.json();

            setHistory(
                Array.isArray(data)
                    ? data
                    : []
            );

        } catch (err) {
            console.error(
                'Error loading ticket history:',
                err
            );
        } finally {
            setHistoryLoading(false);
        }
    };

    /*
    |--------------------------------------------------------------------------
    | LOAD COMMENTS
    |--------------------------------------------------------------------------
    */

    const loadComments = async () => {
        try {
            setCommentsLoading(true);

            const response = await fetch(
                `/tickets/${ticketId}/comments`,
                {
                    credentials: 'same-origin',
                    headers: {
                        Accept: 'application/json',
                    },
                }
            );

            if (!response.ok) {
                return;
            }

            const data = await response.json();

            setComments(
                Array.isArray(data)
                    ? data
                    : []
            );

        } catch (err) {
            console.error(
                'Error loading comments:',
                err
            );
        } finally {
            setCommentsLoading(false);
        }
    };

    /*
    |--------------------------------------------------------------------------
    | LOAD DROPDOWN OPTIONS
    |--------------------------------------------------------------------------
    */

    const loadEditOptions = async () => {
        try {
            const requests = [
                fetch('/facilities', {
                    credentials: 'same-origin',
                    headers: {
                        Accept: 'application/json',
                    },
                }),

                fetch('/categories', {
                    credentials: 'same-origin',
                    headers: {
                        Accept: 'application/json',
                    },
                }),

                fetch('/departments', {
                    credentials: 'same-origin',
                    headers: {
                        Accept: 'application/json',
                    },
                }),
            ];

            const [
                facilitiesResponse,
                categoriesResponse,
                departmentsResponse,
            ] = await Promise.all(requests);

            if (facilitiesResponse.ok) {
                const data =
                    await facilitiesResponse.json();

                setFacilities(
                    Array.isArray(data)
                        ? data
                        : []
                );
            }

            if (categoriesResponse.ok) {
                const data =
                    await categoriesResponse.json();

                setCategories(
                    Array.isArray(data)
                        ? data
                        : []
                );
            }

            if (departmentsResponse.ok) {
                const data =
                    await departmentsResponse.json();

                setDepartments(
                    Array.isArray(data)
                        ? data
                        : []
                );
            }

            /*
            |--------------------------------------------------------------
            | ADMIN ONLY - LOAD USERS FOR ASSIGNMENT
            |--------------------------------------------------------------
            */

            if (
                currentUser?.role === 'admin'
            ) {
                const usersResponse =
                    await fetch('/users', {
                        credentials:
                            'same-origin',

                        headers: {
                            Accept:
                                'application/json',
                        },
                    });

                if (usersResponse.ok) {
                    const data =
                        await usersResponse.json();

                    setUsers(
                        Array.isArray(data)
                            ? data.filter(
                                (item) =>
                                    item.role ===
                                        'user' &&
                                    item.status ===
                                        'active'
                            )
                            : []
                    );
                }
            }

        } catch (err) {
            console.error(
                'Error loading edit options:',
                err
            );
        }
    };

    /*
    |--------------------------------------------------------------------------
    | SAVE CHANGES
    |--------------------------------------------------------------------------
    */

    const handleSaveChanges = async (e) => {
        e.preventDefault();

        /*
        | IMPORTANT:
        | Both admin and regular user can save.
        |
        | Admin:
        | - Can edit everything
        | - Can assign ticket
        |
        | User:
        | - Can update status
        | - Can update priority
        | - Backend prevents changing assignment
        */

        try {
            setSaving(true);
            setError('');
            setMessage('');

            const formData = new FormData();

            formData.append(
                '_method',
                'PUT'
            );

            formData.append(
                'email',
                editData.email || ''
            );

            formData.append(
                'fullname',
                editData.fullname || ''
            );

            formData.append(
                'facility_id',
                editData.facility_id || ''
            );

            formData.append(
                'title',
                editData.title || ''
            );

            formData.append(
                'description',
                editData.description || ''
            );

            formData.append(
                'category_id',
                editData.category_id || ''
            );

            formData.append(
                'department_id',
                editData.department_id || ''
            );

            formData.append(
                'priority',
                editData.priority || 'low'
            );

            formData.append(
                'status',
                editData.status || 'open'
            );

            formData.append(
                'remote_access',
                editData.remote_access || ''
            );

            /*
            | Admin can assign.
            | Regular user keeps existing assignment.
            */

            formData.append(
                'assigned_to',
                editData.assigned_to || ''
            );

            /*
            | New image
            */

            if (systemErrorImage) {
                formData.append(
                    'system_error_image',
                    systemErrorImage
                );
            }

            const csrfToken =
                getCsrfToken();

            const headers = {
                Accept:
                    'application/json',
            };

            if (csrfToken) {
                headers[
                    'X-CSRF-TOKEN'
                ] = csrfToken;
            }

            const response = await fetch(
                `/tickets/${ticketId}`,
                {
                    method: 'POST',
                    credentials: 'same-origin',
                    headers,
                    body: formData,
                }
            );

            const contentType =
                response.headers.get(
                    'content-type'
                ) || '';

            let data = {};

            if (
                contentType.includes(
                    'application/json'
                )
            ) {
                data =
                    await response.json();
            } else {
                throw new Error(
                    'Server returned an invalid response.'
                );
            }

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    'Failed to save ticket changes.'
                );
            }

            /*
            |--------------------------------------------------------------
            | UPDATE TICKET
            |--------------------------------------------------------------
            */

            setTicket(data.ticket);

            /*
            |--------------------------------------------------------------
            | UPDATE FORM DATA
            |--------------------------------------------------------------
            */

            setEditData({
                email:
                    data.ticket.email ||
                    data.ticket.user?.email ||
                    '',

                fullname:
                    data.ticket.fullname ||
                    data.ticket.user?.name ||
                    '',

                facility_id:
                    data.ticket.facility_id
                        ? String(
                            data.ticket.facility_id
                        )
                        : '',

                title:
                    data.ticket.title ||
                    '',

                description:
                    data.ticket.description ||
                    '',

                category_id:
                    data.ticket.category_id
                        ? String(
                            data.ticket.category_id
                        )
                        : '',

                department_id:
                    data.ticket.department_id
                        ? String(
                            data.ticket.department_id
                        )
                        : '',

                priority:
                    data.ticket.priority ||
                    'low',

                status:
                    data.ticket.status ||
                    'open',

                remote_access:
                    data.ticket.remote_access ||
                    '',

                assigned_to:
                    data.ticket.assigned_to
                        ? String(
                            data.ticket.assigned_to
                        )
                        : '',
            });

            setSystemErrorImage(null);

            setMessage(
                'Ticket changes saved successfully.'
            );

            /*
            |--------------------------------------------------------------
            | RELOAD HISTORY
            |--------------------------------------------------------------
            */

            await loadHistory();

        } catch (err) {
            console.error(
                'Error saving ticket:',
                err
            );

            setError(
                err.message ||
                'Failed to save ticket changes.'
            );

        } finally {
            setSaving(false);
        }
    };

    /*
    |--------------------------------------------------------------------------
    | ADD COMMENT
    |--------------------------------------------------------------------------
    */

    const handleAddComment = async (e) => {
        e.preventDefault();

        if (!newComment.trim()) {
            return;
        }

        try {
            setCommentSubmitting(true);
            setMessage('');
            setError('');

            const csrfToken =
                getCsrfToken();

            const headers = {
                'Content-Type':
                    'application/json',

                Accept:
                    'application/json',
            };

            if (csrfToken) {
                headers[
                    'X-CSRF-TOKEN'
                ] = csrfToken;
            }

            const response =
                await fetch(
                    `/tickets/${ticketId}/comments`,
                    {
                        method: 'POST',
                        credentials:
                            'same-origin',
                        headers,
                        body: JSON.stringify({
                            comment:
                                newComment.trim(),
                        }),
                    }
                );

            const data =
                await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    'Failed to add comment.'
                );
            }

            setComments((prev) => [
                ...prev,
                data.comment,
            ]);

            setNewComment('');

            setMessage(
                'Comment added successfully.'
            );

        } catch (err) {
            console.error(
                'Error adding comment:',
                err
            );

            setError(
                err.message ||
                'Failed to add comment.'
            );

        } finally {
            setCommentSubmitting(false);
        }
    };


    /*
|--------------------------------------------------------------------------
| Load attachments
|--------------------------------------------------------------------------
*/
const loadAttachments = async () => {
    try {
        setAttachmentsLoading(true);

        const response = await fetch(
            `/tickets/${ticketId}/attachments`,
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
                    'Failed to load attachments.'
            );
        }

        setAttachments(
            Array.isArray(data) ? data : []
        );

    } catch (error) {
        console.error(
            'Failed to load attachments:',
            error
        );

    } finally {
        setAttachmentsLoading(false);
    }
};

/*
|--------------------------------------------------------------------------
| Upload attachments
|--------------------------------------------------------------------------
*/
const handleUploadAttachments = async (e) => {

    e.preventDefault();

    if (selectedFiles.length === 0) {
        setError('Please select at least one file.');
        return;
    }

    if (selectedFiles.length > 5) {
        setError('You can upload a maximum of 5 files at a time.');
        return;
    }

    try {

        setUploadingAttachments(true);
        setError('');
        setMessage('');

        const formData = new FormData();

        selectedFiles.forEach((file) => {
            formData.append('attachments[]', file);
        });

        const csrfMeta = document.querySelector(
            'meta[name="csrf-token"]'
        );

        const csrfToken = csrfMeta
            ? csrfMeta.getAttribute('content')
            : '';

        const response = await fetch(
            `/tickets/${ticketId}/attachments`,
            {
                method: 'POST',

                headers: {
                    'X-CSRF-TOKEN': csrfToken,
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
                'Failed to upload attachments.'
            );
        }

        setMessage(
            'Attachments uploaded successfully.'
        );

        setSelectedFiles([]);

        const fileInput = document.getElementById(
            'ticket-attachments'
        );

        if (fileInput) {
            fileInput.value = '';
        }

        await loadAttachments();

    } catch (err) {

        console.error(
            'Error uploading attachments:',
            err
        );

        setError(
            err.message ||
            'Failed to upload attachments.'
        );

    } finally {

        setUploadingAttachments(false);

    }
};

/*
|--------------------------------------------------------------------------
| Delete attachment
|--------------------------------------------------------------------------
*/
const handleDeleteAttachment = async (attachmentId) => {

    const confirmed = window.confirm(
        'Delete this attachment?'
    );

    if (!confirmed) {
        return;
    }

    try {

        setError('');
        setMessage('');

        const csrfMeta = document.querySelector(
            'meta[name="csrf-token"]'
        );

        const csrfToken = csrfMeta
            ? csrfMeta.getAttribute('content')
            : '';

        const response = await fetch(
            `/attachments/${attachmentId}`,
            {
                method: 'DELETE',

                headers: {
                    'X-CSRF-TOKEN': csrfToken,
                    Accept: 'application/json',
                },

                credentials: 'same-origin',
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message ||
                'Failed to delete attachment.'
            );
        }

        setMessage(
            'Attachment deleted successfully.'
        );

        setAttachments((prev) =>
            prev.filter(
                (item) => item.id !== attachmentId
            )
        );

    } catch (err) {

        console.error(
            'Error deleting attachment:',
            err
        );

        setError(
            err.message ||
            'Failed to delete attachment.'
        );

    }
};

const formatFileSize = (bytes) => {

    if (!bytes) {
        return 'Unknown size';
    }

    if (bytes < 1024) {
        return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

    /*
    |--------------------------------------------------------------------------
    | INITIAL LOAD
    |--------------------------------------------------------------------------
    */

 useEffect(() => {
    loadCurrentUser();
    loadTicket();
    loadHistory();
    loadComments();
    loadAttachments();
}, [ticketId]);

    /*
    |--------------------------------------------------------------------------
    | LOAD OPTIONS AFTER USER IS KNOWN
    |--------------------------------------------------------------------------
    */

    useEffect(() => {
        if (currentUser) {
            loadEditOptions();
        }
    }, [
        currentUser?.id,
        currentUser?.role,
    ]);

    /*
    |--------------------------------------------------------------------------
    | BACK
    |--------------------------------------------------------------------------
    */

    const goBack = () => {
        window.location.href =
            '/tickets';
    };

    /*
    |--------------------------------------------------------------------------
    | LOGOUT
    |--------------------------------------------------------------------------
    */

    const handleLogout = async () => {
        try {
            const csrfToken =
                getCsrfToken();

            const headers = {
                Accept:
                    'application/json',
            };

            if (csrfToken) {
                headers[
                    'X-CSRF-TOKEN'
                ] = csrfToken;
            }

            await fetch('/logout', {
                method: 'POST',
                credentials:
                    'same-origin',
                headers,
            });

            window.location.href = '/';

        } catch (err) {
            console.error(
                'Logout error:',
                err
            );
        }
    };

    /*
    |--------------------------------------------------------------------------
    | LOADING
    |--------------------------------------------------------------------------
    */

    if (loading) {
        return (
            <div className="app">

                <div className="main-content">

                    <div className="page-container">

                        <div className="loading-state">
                            Loading ticket details...
                        </div>

                    </div>

                </div>

            </div>
        );
    }

    /*
    |--------------------------------------------------------------------------
    | ERROR
    |--------------------------------------------------------------------------
    */

    if (error && !ticket) {
        return (
            <div className="app">

                <div className="main-content">

                    <div className="page-container">

                        <div className="error-message">
                            {error}
                        </div>

                        <button
                            className="btn-secondary"
                            onClick={goBack}
                        >
                            ← Back to Tickets
                        </button>

                    </div>

                </div>

            </div>
        );
    }

    /*
    |--------------------------------------------------------------------------
    | TICKET NOT FOUND
    |--------------------------------------------------------------------------
    */

    if (!ticket) {
        return (
            <div className="app">

                <div className="main-content">

                    <div className="page-container">

                        <div className="error-message">
                            Ticket not found.
                        </div>

                        <button
                            className="btn-secondary"
                            onClick={goBack}
                        >
                            ← Back to Tickets
                        </button>

                    </div>

                </div>

            </div>
        );
    }

    /*
    |--------------------------------------------------------------------------
    | MAIN UI
    |--------------------------------------------------------------------------
    */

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

                    <a href="/dashboard">
                        Dashboard
                    </a>

                    {currentUser?.role ===
                        'admin' && (
                        <a href="/tickets">
                            All Tickets
                        </a>
                    )}

                    <a href="/tickets/create">
                        Create Ticket
                    </a>

                    <a href="/tickets">
                        My Tickets
                    </a>

                    {currentUser?.role ===
                        'admin' && (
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

                <div className="sidebar-user">

                    <strong>
                        {currentUser?.name ||
                            'User'}
                    </strong>

                    <div>
                        {currentUser?.role ||
                            'user'}
                    </div>

                    <button
                        type="button"
                        onClick={
                            handleLogout
                        }
                        className="sidebar-logout"
                    >
                        Logout
                    </button>

                </div>

            </aside>

            {/* =========================================================
                MAIN CONTENT
            ========================================================= */}

            <main className="main-content">

                {/* TOPBAR */}

                <header className="topbar">

                    <div>
                        <h1>
                            Ticket Details
                        </h1>

                        <p>
                            View ticket information
                            and updates
                        </p>
                    </div>

                    <button
                        type="button"
                        className="create-ticket-button"
                        onClick={() => {
                            window.location.href =
                                '/tickets/create';
                        }}
                    >
                        + Create Ticket
                    </button>

                </header>

                <div className="page-container">

                    {/* BACK */}

                    <button
                        className="btn-secondary"
                        onClick={goBack}
                        style={{
                            marginBottom:
                                '20px',
                        }}
                    >
                        ← Back to Tickets
                    </button>

                    {/* ERROR */}

                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    {/* SUCCESS */}

                    {message && (
                        <div className="success-message">
                            {message}
                        </div>
                    )}

                    {/* =================================================
                        TICKET CARD
                    ================================================= */}

                    <div className="ticket-details-card">

                        {/* HEADER */}

                        <div className="ticket-header">

                            <div>

                                <div className="ticket-number">
                                    Ticket #
                                    {ticket.id}
                                </div>

                                <h2>
                                    {ticket.title}
                                </h2>

                            </div>

                            <div className="ticket-badges">

                                <span
                                    className={`status-badge status-${ticket.status}`}
                                >
                                    {formatStatus(
                                        ticket.status
                                    )}
                                </span>

                                <span
                                    className={`priority-badge priority-${ticket.priority}`}
                                >
                                    {formatPriority(
                                        ticket.priority
                                    )}
                                </span>

                            </div>

                        </div>

                        {/* =================================================
                            REQUESTER INFORMATION
                        ================================================= */}

                        <section className="ticket-section">

                            <h3>
                                Requester Information
                            </h3>

                            <div className="ticket-info-grid">

                                <div className="ticket-info-item">

                                    <label>
                                        Full Name
                                    </label>

                                    {currentUser?.role ===
                                        'admin' ? (

                                        <input
                                            type="text"
                                            value={
                                                editData.fullname
                                            }
                                            onChange={(e) =>
                                                updateEditData(
                                                    'fullname',
                                                    e.target.value
                                                )
                                            }
                                        />

                                    ) : (

                                        <div>
                                            {ticket.fullname ||
                                                ticket.user?.name ||
                                                'N/A'}
                                        </div>

                                    )}

                                </div>

                                <div className="ticket-info-item">

                                    <label>
                                        Email
                                    </label>

                                    {currentUser?.role ===
                                        'admin' ? (

                                        <input
                                            type="email"
                                            value={
                                                editData.email
                                            }
                                            onChange={(e) =>
                                                updateEditData(
                                                    'email',
                                                    e.target.value
                                                )
                                            }
                                        />

                                    ) : (

                                        <div>
                                            {ticket.email ||
                                                ticket.user?.email ||
                                                'N/A'}
                                        </div>

                                    )}

                                </div>

                                <div className="ticket-info-item">

                                    <label>
                                        Facility
                                    </label>

                                    {currentUser?.role ===
                                        'admin' ? (

                                        <select
                                            value={
                                                editData.facility_id
                                            }
                                            onChange={(e) =>
                                                updateEditData(
                                                    'facility_id',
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
                                                        {
                                                            facility.name
                                                        }
                                                    </option>
                                                )
                                            )}

                                        </select>

                                    ) : (

                                        <div>
                                            {ticket.facility?.name ||
                                                'N/A'}
                                        </div>

                                    )}

                                </div>

                                <div className="ticket-info-item">

                                    <label>
                                        Created By
                                    </label>

                                    <div>
                                        {ticket.user?.name ||
                                            'N/A'}
                                    </div>

                                </div>

                            </div>

                        </section>

                        {/* =================================================
                            TICKET INFORMATION
                        ================================================= */}

                        <section className="ticket-section">

                            <h3>
                                Ticket Information
                            </h3>

                            <div className="ticket-info-grid">

                                {/* CATEGORY */}

                                <div className="ticket-info-item">

                                    <label>
                                        Category
                                    </label>

                                    {currentUser?.role ===
                                        'admin' ? (

                                        <select
                                            value={
                                                editData.category_id
                                            }
                                            onChange={(e) =>
                                                updateEditData(
                                                    'category_id',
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
                                                        {
                                                            category.name
                                                        }
                                                    </option>
                                                )
                                            )}

                                        </select>

                                    ) : (

                                        <div>
                                            {ticket.category?.name ||
                                                'N/A'}
                                        </div>

                                    )}

                                </div>

                                {/* DEPARTMENT */}

                                <div className="ticket-info-item">

                                    <label>
                                        Department
                                    </label>

                                    {currentUser?.role ===
                                        'admin' ? (

                                        <select
                                            value={
                                                editData.department_id
                                            }
                                            onChange={(e) =>
                                                updateEditData(
                                                    'department_id',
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
                                                        {
                                                            department.name
                                                        }
                                                    </option>
                                                )
                                            )}

                                        </select>

                                    ) : (

                                        <div>
                                            {ticket.department?.name ||
                                                'N/A'}
                                        </div>

                                    )}

                                </div>

                                {/* ASSIGNED TO */}

                                <div className="ticket-info-item">

                                    <label>
                                        Assigned To
                                    </label>

                                    {currentUser?.role ===
                                        'admin' ? (

                                        <select
                                            value={
                                                editData.assigned_to
                                            }
                                            onChange={(e) =>
                                                updateEditData(
                                                    'assigned_to',
                                                    e.target.value
                                                )
                                            }
                                        >

                                            <option value="">
                                                Unassigned
                                            </option>

                                            {users.map(
                                                (item) => (
                                                    <option
                                                        key={
                                                            item.id
                                                        }
                                                        value={
                                                            item.id
                                                        }
                                                    >
                                                        {
                                                            item.name
                                                        }
                                                    </option>
                                                )
                                            )}

                                        </select>

                                    ) : (

                                        <div>
                                            {ticket.assignedUser?.name ||
                                                'Unassigned'}
                                        </div>

                                    )}

                                </div>

                                {/* PRIORITY */}

                                <div className="ticket-info-item">

                                    <label>
                                        Priority
                                    </label>

                                    <select
                                        value={
                                            editData.priority
                                        }
                                        onChange={(e) =>
                                            updateEditData(
                                                'priority',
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

                                {/* STATUS */}

                                <div className="ticket-info-item">

                                    <label>
                                        Status
                                    </label>

                                    <select
                                        value={
                                            editData.status
                                        }
                                        onChange={(e) =>
                                            updateEditData(
                                                'status',
                                                e.target.value
                                            )
                                        }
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

                                {/* CREATED */}

                                <div className="ticket-info-item">

                                    <label>
                                        Created At
                                    </label>

                                    <div>
                                        {ticket.created_at
                                            ? new Date(
                                                ticket.created_at
                                            ).toLocaleString()
                                            : 'N/A'}
                                    </div>

                                </div>

                            </div>

                        </section>

                        {/* =================================================
                            DESCRIPTION
                        ================================================= */}

                        <section className="ticket-section">

                            <h3>
                                Description
                            </h3>

                            {currentUser?.role ===
                                'admin' ? (

                                <textarea
                                    value={
                                        editData.description
                                    }
                                    onChange={(e) =>
                                        updateEditData(
                                            'description',
                                            e.target.value
                                        )
                                    }
                                    rows="6"
                                />

                            ) : (

                                <div className="description-box">
                                    {ticket.description ||
                                        'No description provided.'}
                                </div>

                            )}

                        </section>



{/* =================================================
    TICKET ATTACHMENTS
================================================= */}

<section className="ticket-section">

    <div className="attachments-header">

        <div>
            <h3>
                Attachments
            </h3>

            <p className="attachments-subtitle">
                Upload screenshots, documents, error photos,
                and other files related to this ticket.
            </p>
        </div>

    </div>


    {/* UPLOAD FORM */}
    <form
        onSubmit={handleUploadAttachments}
        className="attachments-upload-form"
    >

        <div className="attachment-input-wrapper">

            <label
                htmlFor="ticket-attachments"
                className="attachment-file-label"
            >
                + Choose Files
            </label>

            <input
                id="ticket-attachments"
                type="file"
                multiple
                onChange={(e) => {
                    setSelectedFiles(
                        Array.from(e.target.files || [])
                    );
                }}
                accept=".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx"
            />

        </div>


        {/* SELECTED FILES */}
        {selectedFiles.length > 0 && (

            <div className="selected-files">

                <strong>
                    Selected Files:
                </strong>

                {selectedFiles.map((file, index) => (

                    <div
                        key={index}
                        className="selected-file"
                    >

                        <span>
                            📎 {file.name}
                        </span>

                        <span>
                            {formatFileSize(file.size)}
                        </span>

                    </div>

                ))}

            </div>

        )}


        {/* UPLOAD INFO */}
        <div className="attachment-upload-info">

            <span>
                Maximum 5 files
            </span>

            <span>
                Maximum 10 MB per file
            </span>

        </div>


        {/* UPLOAD BUTTON */}
        <button
            type="submit"
            className="btn-primary attachment-upload-button"
            disabled={
                uploadingAttachments ||
                selectedFiles.length === 0
            }
        >

            {uploadingAttachments
                ? 'Uploading...'
                : 'Upload Attachments'}

        </button>

    </form>


    {/* =================================================
        ATTACHMENTS LIST
    ================================================= */}

    <div className="attachments-list">

        {attachmentsLoading ? (

            <div className="loading-state">
                Loading attachments...
            </div>

        ) : attachments.length === 0 ? (

            <div className="empty-state">
                No attachments uploaded yet.
            </div>

        ) : (

            attachments.map((attachment) => (

                <div
                    key={attachment.id}
                    className="attachment-item"
                >

                    {/* ICON / IMAGE */}
                    <div className="attachment-icon">

                        {attachment.mime_type &&
                        attachment.mime_type.startsWith(
                            'image/'
                        ) ? (
                            <img
                                src={`/storage/${attachment.file_path}`}
                                alt={
                                    attachment.file_name
                                }
                                style={{
                                    width: '70px',
                                    height: '70px',
                                    objectFit: 'cover',
                                    borderRadius: '6px',
                                    border: '1px solid #ddd',
                                }}
                            />
                        ) : (
                            '📎'
                        )}

                    </div>


                    {/* FILE INFORMATION */}
                    <div className="attachment-info">

                        <a
                            href={`/storage/${attachment.file_path}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="attachment-name"
                        >
                            {attachment.file_name}
                        </a>

                        <div className="attachment-meta">

                            {formatFileSize(
                                attachment.file_size
                            )}

                            {' • '}

                            Uploaded by{' '}

                            <strong>
                                {attachment.user?.name ||
                                    'User'}
                            </strong>

                            {' • '}

                            {attachment.created_at
                                ? new Date(
                                    attachment.created_at
                                ).toLocaleString()
                                : ''}

                        </div>

                    </div>


                    {/* ACTIONS */}
                    <div className="attachment-actions">

                        <a
                            href={`/storage/${attachment.file_path}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="attachment-view-button"
                        >
                            View
                        </a>


                        {(currentUser?.role === 'admin' ||
                            Number(attachment.user_id) ===
                                Number(currentUser?.id)) && (

                            <button
                                type="button"
                                className="attachment-delete-button"
                                onClick={() =>
                                    handleDeleteAttachment(
                                        attachment.id
                                    )
                                }
                            >
                                Delete
                            </button>

                        )}

                    </div>

                </div>

            ))

        )}

    </div>

</section>


                        {/* =================================================
                            REMOTE SUPPORT
                        ================================================= */}

                        <section className="ticket-section">

                            <h3>
                                AnyDesk / UltraViewer
                            </h3>

                            {currentUser?.role ===
                                'admin' ? (

                                <textarea
                                    value={
                                        editData.remote_access
                                    }
                                    onChange={(e) =>
                                        updateEditData(
                                            'remote_access',
                                            e.target.value
                                        )
                                    }
                                    rows="4"
                                    placeholder="Optional AnyDesk / UltraViewer details"
                                />

                            ) : (

                                <div className="remote-access-box">
                                    {ticket.remote_access ||
                                        'No remote access details provided.'}
                                </div>

                            )}

                        </section>

                        {/* =================================================
                            DATES
                        ================================================= */}

                        <section className="ticket-section">

                            <h3>
                                Dates
                            </h3>

                            <div className="ticket-info-grid">

                                <div className="ticket-info-item">

                                    <label>
                                        Created
                                    </label>

                                    <div>
                                        {ticket.created_at
                                            ? new Date(
                                                ticket.created_at
                                            ).toLocaleString()
                                            : 'N/A'}
                                    </div>

                                </div>

                                <div className="ticket-info-item">

                                    <label>
                                        Last Updated
                                    </label>

                                    <div>
                                        {ticket.updated_at
                                            ? new Date(
                                                ticket.updated_at
                                            ).toLocaleString()
                                            : 'N/A'}
                                    </div>

                                </div>

                            </div>

                        </section>

                        {/* =================================================
                            SAVE CHANGES
                        ================================================= */}

                        <div className="ticket-details-actions">

                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={goBack}
                                disabled={saving}
                            >
                                ← Back to Tickets
                            </button>

                            <button
                                type="button"
                                className="ticket-edit-button"
                                onClick={
                                    handleSaveChanges
                                }
                                disabled={saving}
                            >
                                {saving
                                    ? 'Saving...'
                                    : 'Save Changes'}
                            </button>

                        </div>

                    </div>

                    {/* =====================================================
                        TICKET HISTORY
                    ===================================================== */}

                    <div className="ticket-details-card">

                        <section className="ticket-section">

                            <h3>
                                Ticket History
                            </h3>

                            {historyLoading ? (

                                <div className="loading-state">
                                    Loading history...
                                </div>

                            ) : history.length === 0 ? (

                                <div className="empty-state">
                                    No ticket history available.
                                </div>

                            ) : (

                                <div className="history-list">

                                    {history.map(
                                        (item) => (

                                            <div
                                                key={
                                                    item.id
                                                }
                                                className="history-item"
                                            >

                                                <div className="history-icon">
                                                    •
                                                </div>

                                                <div className="history-content">

                                                    <div className="history-title">
                                                        {item.action
                                                            ? formatStatus(
                                                                item.action
                                                            )
                                                            : 'Ticket Updated'}
                                                    </div>

                                                    <div className="history-description">
                                                        {item.description ||
                                                            'No description.'}
                                                    </div>

                                                    <div className="history-meta">

                                                        {item.user?.name ||
                                                            'System'}

                                                        {' • '}

                                                        {item.created_at
                                                            ? new Date(
                                                                item.created_at
                                                            ).toLocaleString()
                                                            : ''}

                                                    </div>

                                                </div>

                                            </div>

                                        )
                                    )}

                                </div>

                            )}

                        </section>

                    </div>

                    {/* =====================================================
                        COMMENTS / REPLIES
                    ===================================================== */}

                    <div className="ticket-details-card">

                        <section className="ticket-section">

                            <h3>
                                Comments / Replies
                            </h3>

                            {commentsLoading ? (

                                <div className="loading-state">
                                    Loading comments...
                                </div>

                            ) : comments.length === 0 ? (

                                <div className="empty-state">
                                    No comments yet.
                                </div>

                            ) : (

                                <div className="comments-list">

                                    {comments.map(
                                        (comment) => (

                                            <div
                                                key={
                                                    comment.id
                                                }
                                                className="comment-item"
                                            >

                                                <div className="comment-header">

                                                    <strong>
                                                        {comment.user?.name ||
                                                            'User'}
                                                    </strong>

                                                    <span>
                                                        {comment.created_at
                                                            ? new Date(
                                                                comment.created_at
                                                            ).toLocaleString()
                                                            : ''}
                                                    </span>

                                                </div>

                                                <div className="comment-body">
                                                    {comment.comment}
                                                </div>

                                            </div>

                                        )
                                    )}

                                </div>

                            )}

                            {/* ADD COMMENT */}

                            <form
                                onSubmit={
                                    handleAddComment
                                }
                                className="comment-form"
                            >

                                <label>
                                    Add Comment / Reply
                                </label>

                                <textarea
                                    value={
                                        newComment
                                    }
                                    onChange={(e) =>
                                        setNewComment(
                                            e.target.value
                                        )
                                    }
                                    placeholder="Write your comment or reply..."
                                    rows="4"
                                    disabled={
                                        commentSubmitting
                                    }
                                />

                                <button
                                    type="submit"
                                    className="btn-primary"
                                    disabled={
                                        commentSubmitting ||
                                        !newComment.trim()
                                    }
                                >
                                    {commentSubmitting
                                        ? 'Adding...'
                                        : 'Add Comment'}
                                </button>

                            </form>

                        </section>

                    </div>

                </div>

            </main>

        </div>
    );
}

export default TicketDetails;