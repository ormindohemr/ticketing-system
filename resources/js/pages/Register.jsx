import React, { useEffect, useState } from 'react';

function Register() {

    const [facilities, setFacilities] = useState([]);
    const [departments, setDepartments] = useState([]);

    const [registrationComplete, setRegistrationComplete] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        contact_number: '',
        position: '',
        department_id: '',
        facility_id: '',
        password: '',
        password_confirmation: '',
    });

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');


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
    // LOAD DEPARTMENTS AND FACILITIES
    // ==========================================

    useEffect(() => {

        const loadData = async () => {

            try {

                const [
                    facilitiesResponse,
                    departmentsResponse
                ] = await Promise.all([
                    fetch('/register/facilities', {
                        credentials: 'same-origin',
                    }),

                    fetch('/register/departments', {
                        credentials: 'same-origin',
                    }),
                ]);

                const facilitiesData =
                    await facilitiesResponse.json();

                const departmentsData =
                    await departmentsResponse.json();

                if (facilitiesResponse.ok) {
                    setFacilities(facilitiesData);
                } else {
                    setError(
                        'Unable to load facilities.'
                    );
                }

                if (departmentsResponse.ok) {
                    setDepartments(departmentsData);
                } else {
                    setError(
                        'Unable to load departments.'
                    );
                }

            } catch (error) {

                console.error(error);

                setError(
                    'Unable to load departments and facilities.'
                );

            }

        };

        loadData();

    }, []);


    // ==========================================
    // HANDLE INPUT
    // ==========================================

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));

    };


    // ==========================================
    // SUBMIT REGISTRATION
    // ==========================================

    const handleSubmit = async (e) => {

        e.preventDefault();

        setLoading(true);
        setMessage('');
        setError('');

        try {

            const response = await fetch('/register', {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                    'Accept': 'application/json',
                },

                credentials: 'same-origin',

                body: JSON.stringify(formData),
            });

            const data = await response.json();


            // ==================================
            // VALIDATION / SERVER ERROR
            // ==================================

            if (!response.ok) {

                if (data.errors) {

                    const validationErrors =
                        Object.values(data.errors)
                            .flat()
                            .join(' ');

                    setError(validationErrors);

                } else {

                    setError(
                        data.message ||
                        'Registration failed.'
                    );

                }

                return;
            }


            // ==================================
            // SUCCESS
            // ==================================

            setMessage(
                'Registration successful!'
            );

            setRegistrationComplete(true);

            setFormData({
                name: '',
                email: '',
                contact_number: '',
                position: '',
                department_id: '',
                facility_id: '',
                password: '',
                password_confirmation: '',
            });

        } catch (error) {

            console.error(error);

            setError(
                'Something went wrong during registration.'
            );

        } finally {

            setLoading(false);

        }

    };


    // ==========================================
    // RENDER
    // ==========================================

    return (

        <div className="auth-page">

            <div className="auth-card">

                {!registrationComplete ? (

                    <>
                        <h1>
                            Create User Account
                        </h1>

                        <p>
                            Register a new account for the ticketing system.
                        </p>


                        {/* ERROR */}

                        {error && (
                            <div className="error-message">
                                {error}
                            </div>
                        )}


                        {/* REGISTRATION FORM */}

                        <form onSubmit={handleSubmit}>

                            {/* FULL NAME */}

                            <div className="form-group">

                                <label>
                                    Full Name
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter your full name"
                                    required
                                />

                            </div>


                            {/* EMAIL */}

                            <div className="form-group">

                                <label>
                                    Email Address
                                </label>

                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="Enter your email address"
                                    required
                                />

                            </div>


                            {/* CONTACT NUMBER */}

                            <div className="form-group">

                                <label>
                                    Contact Number
                                </label>

                                <input
                                    type="text"
                                    name="contact_number"
                                    value={formData.contact_number}
                                    onChange={handleChange}
                                    placeholder="Enter your contact number"
                                    required
                                />

                            </div>


                            {/* POSITION */}

                            <div className="form-group">

                                <label>
                                    Position / Job Title
                                </label>

                                <input
                                    type="text"
                                    name="position"
                                    value={formData.position}
                                    onChange={handleChange}
                                    placeholder="Enter your position"
                                    required
                                />

                            </div>


                            {/* DEPARTMENT */}

                            <div className="form-group">

                                <label>
                                    Department
                                </label>

                                <select
                                    name="department_id"
                                    value={formData.department_id}
                                    onChange={handleChange}
                                    required
                                >

                                    <option value="">
                                        Select Department
                                    </option>

                                    {departments.map(department => (

                                        <option
                                            key={department.id}
                                            value={department.id}
                                        >
                                            {department.name}
                                        </option>

                                    ))}

                                </select>

                            </div>


                            {/* FACILITY */}

                            <div className="form-group">

                                <label>
                                    Facility
                                </label>

                                <select
                                    name="facility_id"
                                    value={formData.facility_id}
                                    onChange={handleChange}
                                    required
                                >

                                    <option value="">
                                        Select Facility
                                    </option>

                                    {facilities.map(facility => (

                                        <option
                                            key={facility.id}
                                            value={facility.id}
                                        >
                                            {facility.name}
                                        </option>

                                    ))}

                                </select>

                            </div>


                            {/* PASSWORD */}

                            <div className="form-group">

                                <label>
                                    Password
                                </label>

                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Enter password"
                                    required
                                />

                            </div>


                            {/* CONFIRM PASSWORD */}

                            <div className="form-group">

                                <label>
                                    Confirm Password
                                </label>

                                <input
                                    type="password"
                                    name="password_confirmation"
                                    value={formData.password_confirmation}
                                    onChange={handleChange}
                                    placeholder="Confirm password"
                                    required
                                />

                            </div>


                            {/* SUBMIT BUTTON */}

                            <button
                                type="submit"
                                disabled={loading}
                                className="primary-button"
                            >
                                {loading
                                    ? 'Creating Account...'
                                    : 'Create Account'}
                            </button>

                        </form>


                        {/* BACK TO LOGIN */}

                        <div className="auth-footer">

                            <p>
                                Already have an account?
                            </p>

                            <button
                                type="button"
                                onClick={() => {
                                    window.location.href = '/login';
                                }}
                            >
                                Back to Login
                            </button>

                        </div>

                    </>

                ) : (

                    // ==========================================
                    // REGISTRATION SUCCESS
                    // ==========================================

                    <div className="registration-success">

                        <div className="registration-success-icon">
                            ✓
                        </div>

                        <h2>
                            Registration Successful
                        </h2>

                        <p>
                            Your account has been submitted successfully.
                        </p>

                        <div className="pending-status">

                            <strong>
                                Status: Pending Approval
                            </strong>

                            <p>
                                An administrator must approve your
                                account before you can log in.
                            </p>

                        </div>

                        <button
                            type="button"
                            className="primary-button"
                            onClick={() => {
                                window.location.href = '/login';
                            }}
                        >
                            Back to Login
                        </button>

                    </div>

                )}

            </div>

        </div>

    );

}

export default Register;