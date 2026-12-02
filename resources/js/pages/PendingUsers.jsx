import React, { useEffect, useState } from 'react';

function PendingUsers() {

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    // Confirmation modal
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [confirmAction, setConfirmAction] = useState('');


    // ==========================================
    // CSRF TOKEN
    // ==========================================

    const getCsrfToken = () => {

        const meta = document.querySelector(
            'meta[name="csrf-token"]'
        );

        return meta
            ? meta.getAttribute('content')
            : '';

    };


    // ==========================================
    // LOAD PENDING USERS
    // ==========================================

    const loadPendingUsers = async () => {

        setLoading(true);
        setError('');

        try {

const response = await fetch(
    '/admin/pending-users/data',
                {
                    credentials: 'same-origin',
                    headers: {
                        'Accept': 'application/json',
                    },
                }
            );

            const data = await response.json();

            if (!response.ok) {

                setError(
                    data.message ||
                    'Failed to load pending users.'
                );

                return;
            }

            setUsers(data);

        } catch (error) {

            console.error(error);

            setError(
                'Something went wrong while loading users.'
            );

        } finally {

            setLoading(false);

        }

    };


    // ==========================================
    // LOAD ON PAGE OPEN
    // ==========================================

    useEffect(() => {

        loadPendingUsers();

    }, []);


    // ==========================================
    // OPEN CONFIRMATION MODAL
    // ==========================================

    const openConfirmModal = (user, action) => {

        setSelectedUser(user);
        setConfirmAction(action);
        setShowConfirmModal(true);

    };


    // ==========================================
    // CLOSE CONFIRMATION MODAL
    // ==========================================

    const closeConfirmModal = () => {

        setSelectedUser(null);
        setConfirmAction('');
        setShowConfirmModal(false);

    };


    // ==========================================
    // APPROVE USER
    // ==========================================

    const approveUser = async (id) => {

        setMessage('');
        setError('');

        try {

            const response = await fetch(
                `/admin/users/${id}/approve`,
                {
                    method: 'PUT',

                    headers: {
                        'X-CSRF-TOKEN': getCsrfToken(),
                        'Accept': 'application/json',
                    },

                    credentials: 'same-origin',
                }
            );

            const data = await response.json();

            if (!response.ok) {

                setError(
                    data.message ||
                    'Failed to approve user.'
                );

                return;

            }

            setMessage(
                'User account approved successfully.'
            );

            setUsers(prevUsers =>
                prevUsers.filter(
                    user => user.id !== id
                )
            );

        } catch (error) {

            console.error(error);

            setError(
                'Something went wrong while approving the user.'
            );

        }

    };


    // ==========================================
    // REJECT USER
    // ==========================================

    const rejectUser = async (id) => {

        setMessage('');
        setError('');

        try {

            const response = await fetch(
                `/admin/users/${id}/reject`,
                {
                    method: 'PUT',

                    headers: {
                        'X-CSRF-TOKEN': getCsrfToken(),
                        'Accept': 'application/json',
                    },

                    credentials: 'same-origin',
                }
            );

            const data = await response.json();

            if (!response.ok) {

                setError(
                    data.message ||
                    'Failed to reject the user.'
                );

                return;

            }

            setMessage(
                'User account rejected.'
            );

            setUsers(prevUsers =>
                prevUsers.filter(
                    user => user.id !== id
                )
            );

        } catch (error) {

            console.error(error);

            setError(
                'Something went wrong while rejecting the user.'
            );

        }

    };


    // ==========================================
    // CONFIRM ACTION
    // ==========================================

    const handleConfirmAction = async () => {

        if (!selectedUser) {
            return;
        }

        const userId = selectedUser.id;

        if (confirmAction === 'approve') {

            await approveUser(userId);

        } else if (confirmAction === 'reject') {

            await rejectUser(userId);

        }

        closeConfirmModal();

    };


    // ==========================================
    // RENDER
    // ==========================================

    return (

        <div className="page-container">

            {/* PAGE HEADER */}

            <div className="page-header">

                <div>

                    <h1>
                        Pending User Accounts
                    </h1>

                    <p>
                        Review and approve new user registrations.
                    </p>

                </div>

                <button
                    className="secondary-button"
                    onClick={loadPendingUsers}
                >
                    Refresh
                </button>

            </div>


            {/* SUCCESS MESSAGE */}

            {message && (
                <div className="success-message">
                    {message}
                </div>
            )}


            {/* ERROR MESSAGE */}

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}


            {/* PENDING USERS CARD */}

            <div className="pending-users-card">

                {loading ? (

                    <div className="empty-state">
                        Loading pending accounts...
                    </div>

                ) : users.length === 0 ? (

                    <div className="empty-state">

                        <h3>
                            No Pending Accounts
                        </h3>

                        <p>
                            There are currently no user accounts
                            waiting for approval.
                        </p>

                    </div>

                ) : (

                    <div className="table-wrapper">

                        <table className="pending-users-table">

                            <thead>

                                <tr>

                                    <th>
                                        Full Name
                                    </th>

                                    <th>
                                        Email
                                    </th>

                                    <th>
                                        Contact
                                    </th>

                                    <th>
                                        Position
                                    </th>

                                    <th>
                                        Department
                                    </th>

                                    <th>
                                        Facility
                                    </th>

                                    <th>
                                        Registered
                                    </th>

                                    <th>
                                        Actions
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {users.map((user) => (

                                    <tr key={user.id}>

                                        <td>

                                            <strong>
                                                {user.name}
                                            </strong>

                                        </td>

                                        <td>
                                            {user.email}
                                        </td>

                                        <td>
                                            {user.contact_number || '-'}
                                        </td>

                                        <td>
                                            {user.position || '-'}
                                        </td>

                                        <td>
                                            {user.department?.name || '-'}
                                        </td>

                                        <td>
                                            {user.facility?.name || '-'}
                                        </td>

                                        <td>

                                            {user.created_at
                                                ? new Date(
                                                    user.created_at
                                                ).toLocaleDateString()
                                                : '-'
                                            }

                                        </td>

                                        <td>

                                            <div className="user-actions">

                                                <button
                                                    className="approve-button"
                                                    onClick={() =>
                                                        openConfirmModal(
                                                            user,
                                                            'approve'
                                                        )
                                                    }
                                                >
                                                    ✓ Approve
                                                </button>


                                                <button
                                                    className="reject-button"
                                                    onClick={() =>
                                                        openConfirmModal(
                                                            user,
                                                            'reject'
                                                        )
                                                    }
                                                >
                                                    ✕ Reject
                                                </button>

                                            </div>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>


            {/* ==========================================
                CONFIRMATION MODAL
            ========================================== */}

            {showConfirmModal && selectedUser && (

                <div className="confirmation-modal-overlay">

                    <div className="confirmation-modal">

                        <div className="confirmation-modal-icon">

                            {confirmAction === 'approve'
                                ? '✓'
                                : '✕'}

                        </div>


                        <h2>

                            {confirmAction === 'approve'
                                ? 'Approve User Account?'
                                : 'Reject User Account?'}

                        </h2>


                        <p>

                            Are you sure you want to{' '}

                            {confirmAction === 'approve'
                                ? 'approve'
                                : 'reject'}

                            {' '}the account of{' '}

                            <strong>
                                {selectedUser.name}
                            </strong>
                            ?

                        </p>


                        <div className="confirmation-modal-actions">

                            <button
                                className="secondary-button"
                                onClick={closeConfirmModal}
                            >
                                Cancel
                            </button>


                            {confirmAction === 'approve' ? (

                                <button
                                    className="approve-button"
                                    onClick={handleConfirmAction}
                                >
                                    ✓ Approve Account
                                </button>

                            ) : (

                                <button
                                    className="reject-button"
                                    onClick={handleConfirmAction}
                                >
                                    ✕ Reject Account
                                </button>

                            )}

                        </div>

                    </div>

                </div>

            )}

        </div>

    );

}

export default PendingUsers;