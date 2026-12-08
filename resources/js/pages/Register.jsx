import React, { useEffect, useState } from 'react';

function Register() {

    const [facilities, setFacilities] = useState([]);
    const [departments, setDepartments] = useState([]);

    const [registrationComplete, setRegistrationComplete] = useState(false);
    const [privacyAccepted, setPrivacyAccepted] = useState(false);
    const [showPrivacyModal, setShowPrivacyModal] = useState(false);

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

    // CONTACT NUMBER: numbers only, maximum 11 digits
    if (name === 'contact_number') {
        const numbersOnly = value.replace(/\D/g, '').slice(0, 11);

        setFormData(prev => ({
            ...prev,
            contact_number: numbersOnly,
        }));

        return;
    }

    setFormData(prev => ({
        ...prev,
        [name]: value,
    }));

};



    
const passwordChecks = {
    length: formData.password.length >= 8,
    uppercase: /[A-Z]/.test(formData.password),
    lowercase: /[a-z]/.test(formData.password),
    number: /[0-9]/.test(formData.password),
};

const isPasswordValid = Object.values(passwordChecks).every(Boolean);

// PASSWORD STRENGTH INDICATOR
const passwordStrength = (() => {
    const password = formData.password;

    if (!password) {
        return { label: '', level: 0, color: '' };
    }

    const score = Object.values(passwordChecks).filter(Boolean).length;

    if (score < 4) {
        return { label: 'Weak', level: 1, color: 'weak' };
    }

    if (password.length < 12) {
        return { label: 'Medium', level: 2, color: 'medium' };
    }

    return { label: 'Strong', level: 3, color: 'strong' };
})();


    // ==========================================
    // SUBMIT REGISTRATION
    // ==========================================

    const handleSubmit = async (e) => {


e.preventDefault();

setMessage('');
setError('');

// Require acknowledgment of the Data Privacy Notice
if (!privacyAccepted) {
    setError('Please read and acknowledge the Data Privacy Notice before registering.');
    return;
}

// Check contact number
if (formData.contact_number.length !== 11) {
    setError('Contact number must contain exactly 11 digits.');
    return;
}

// Check password requirements
if (!isPasswordValid) {
    setError('Password must have at least 8 characters, one uppercase letter, one lowercase letter, and one number.');
    return;
}

// Check password confirmation
if (formData.password !== formData.password_confirmation) {
    setError('Password and Confirm Password do not match.');
    return;
}

setLoading(true);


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
            setPrivacyAccepted(false);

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

    {/* OFFICIAL OFFICE BRANDING */}
    <div className="register-branding">

        <div className="register-logos">

            <img
                src="/images/DOH_LOGO.png"
                alt="Department of Health Logo"
            />

            <img
                src="/images/chd_MIMAROPA.png"
                alt="MIMAROPA Logo"
            />

            <img
                src="/images/PDOHO1.png"
                alt="Provincial DOH Office Logo"
            />

        </div>

        <div className="register-office-heading">

            <h3>DEPARTMENT OF HEALTH</h3>

            <h4>
                MIMAROPA - CENTER FOR HEALTH DEVELOPMENT
            </h4>

            <h4>
                ORIENTAL MINDORO - PROVINCIAL DOH OFFICE
            </h4>

        </div>

    </div>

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
    type="tel"
    inputMode="numeric"
    name="contact_number"
    value={formData.contact_number}
    onChange={handleChange}
    placeholder="Enter your contact number"
    maxLength={11}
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

    {/* PASSWORD REQUIREMENTS */}

    <div className="password-requirements">

        <p>Password must contain:</p>

        <div className={passwordChecks.length ? 'valid' : 'invalid'}>
            {passwordChecks.length ? '✓' : '○'} At least 8 characters
        </div>

        <div className={passwordChecks.uppercase ? 'valid' : 'invalid'}>
            {passwordChecks.uppercase ? '✓' : '○'} One uppercase letter (A-Z)
        </div>

        <div className={passwordChecks.lowercase ? 'valid' : 'invalid'}>
            {passwordChecks.lowercase ? '✓' : '○'} One lowercase letter (a-z)
        </div>

        <div className={passwordChecks.number ? 'valid' : 'invalid'}>
            {passwordChecks.number ? '✓' : '○'} One number (0-9)
        </div>

    </div>


    {/* PASSWORD STRENGTH INDICATOR */}
    {formData.password && (
        <div className="password-strength">

            <div className="strength-header">
                <span>Password Strength</span>
                <strong className={passwordStrength.color}>
                    {passwordStrength.label}
                </strong>
            </div>

            <div className="strength-bars">
                {[1, 2, 3].map((bar) => (
                    <div
                        key={bar}
                        className={`strength-bar ${
                            bar <= passwordStrength.level
                                ? passwordStrength.color
                                : ''
                        }`}
                    />
                ))}
            </div>

            <small>
                {passwordStrength.level === 1 &&
                    'Your password is weak. Complete all requirements.'}

                {passwordStrength.level === 2 &&
                    'Good! Use at least 12 characters for a stronger password.'}

                {passwordStrength.level === 3 &&
                    'Excellent! Your password is strong.'}
            </small>

        </div>
    )}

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


                            {/* DATA PRIVACY NOTICE ACKNOWLEDGMENT */}

                            <div className="privacy-acknowledgment">
                                <button
                                    type="button"
                                    className="privacy-read-link"
                                    onClick={() => setShowPrivacyModal(true)}
                                >
                                    <span aria-hidden="true">📄</span> Read Data Privacy Notice (RA 10173)
                                </button>

                                <label className="privacy-checkbox-label">
                                    <input
                                        type="checkbox"
                                        checked={privacyAccepted}
                                        onChange={(e) => setPrivacyAccepted(e.target.checked)}
                                        required
                                    />
                                    <span>I have read and understood the Data Privacy Notice.</span>
                                </label>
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


                        {/* DATA PRIVACY NOTICE MODAL */}
                        {showPrivacyModal && (
                            <div className="privacy-modal-overlay" onClick={() => setShowPrivacyModal(false)}>
                                <section
                                    className="privacy-modal"
                                    role="dialog"
                                    aria-modal="true"
                                    aria-labelledby="privacy-modal-title"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <div className="privacy-modal-header">
                                        <div>
                                            <h2 id="privacy-modal-title">DATA PRIVACY NOTICE</h2>
                                            <p>Republic Act No. 10173 – Data Privacy Act of 2012</p>
                                        </div>
                                        <button
                                            type="button"
                                            className="privacy-modal-close"
                                            aria-label="Close Data Privacy Notice"
                                            onClick={() => setShowPrivacyModal(false)}
                                        >×</button>
                                    </div>

                                    <div className="privacy-modal-body">
                                        <p><strong>Ticketing Management System</strong><br />[Name of Government Office / Agency]</p>

                                        <h3>1. Introduction</h3>
                                        <p>[Name of Government Office / Agency] respects your right to privacy and is committed to protecting your personal information in accordance with Republic Act No. 10173, otherwise known as the Data Privacy Act of 2012, and its Implementing Rules and Regulations.</p>
                                        <p>This Notice explains how your personal information is collected, used, stored, and protected when you create and use an account in our Ticketing Management System.</p>

                                        <h3>2. Personal Information We Collect</h3>
                                        <p>When you register for an account, we may collect your full name, email address, contact number, position, department, facility or office assignment, and account credentials. Passwords are stored in hashed form. Additional information may be collected when you submit tickets, communicate with support personnel, or upload attachments through the system.</p>

                                        <h3>3. Purpose of Data Collection</h3>
                                        <ul>
                                            <li>Account registration and verification.</li>
                                            <li>User authentication and access management.</li>
                                            <li>Submission, assignment, monitoring, and resolution of support tickets.</li>
                                            <li>Communication regarding ticket updates and concerns.</li>
                                            <li>Generation of operational reports and system analytics.</li>
                                            <li>Maintenance of system security and prevention of unauthorized access.</li>
                                            <li>Compliance with applicable laws, regulations, and government policies.</li>
                                        </ul>

                                        <h3>4. Data Sharing and Disclosure</h3>
                                        <p>Access to your personal information will be limited to authorized personnel who require the information to perform their official duties. Your information may be disclosed to authorized government offices, service providers, or other parties when necessary for legitimate system operations or when required or permitted by applicable laws and regulations, subject to appropriate safeguards.</p>

                                        <h3>5. Data Storage, Security, and Retention</h3>
                                        <p>We implement reasonable organizational, physical, and technical security measures to protect personal information against unauthorized access, alteration, disclosure, loss, or destruction. Personal information will be retained only for as long as necessary to fulfill the stated purposes, comply with applicable laws and regulations, and follow the agency's approved records retention and disposal policies.</p>

                                        <h3>6. Rights of Data Subjects</h3>
                                        <p>Under the Data Privacy Act of 2012, you have rights concerning your personal information, subject to applicable laws and limitations. These include the rights to be informed, access, object, rectification, erasure or blocking when applicable, damages when warranted, file a complaint with the National Privacy Commission, and data portability when applicable.</p>

                                        <h3>7. Contact Information</h3>
                                        <p>For questions, concerns, or requests regarding the processing of your personal information, you may contact the agency's designated Data Protection Officer:</p>
                                        <p><strong>Data Protection Officer (DPO)</strong><br />Name: [Name of Designated DPO]<br />Office: [Office / Agency Name]<br />Email: [Official DPO Email Address]<br />Contact Number: [Official Contact Number]<br />Office Address: [Official Office Address]</p>

                                        <h3>8. Acknowledgment</h3>
                                        <p>By proceeding with account registration, you acknowledge that you have been informed of the collection and processing of your personal information as described in this Notice. The processing of your personal information shall be based on the applicable lawful basis under Republic Act No. 10173 and other relevant laws and regulations.</p>

                                        <p><em>This Privacy Notice may be updated when necessary to reflect changes in applicable laws, regulations, or system operations.</em></p>
                                        <p className="privacy-draft-note"><strong>Draft for review and approval by the agency's Data Protection Officer and authorized officials. This is not yet the final official Privacy Notice.</strong></p>
                                    </div>

                                    <div className="privacy-modal-footer">
                                        <button
                                            type="button"
                                            className="primary-button"
                                            onClick={() => setShowPrivacyModal(false)}
                                        >
                                            Close Notice
                                        </button>
                                    </div>
                                </section>
                            </div>
                        )}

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