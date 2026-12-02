import React, { useState } from 'react';

function Login({ onLogin }) {

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleLogin = async (e) => {

        e.preventDefault();

        setError('');
        setSuccess('');

        // Basic validation
        if (!email.trim()) {
            setError('Please enter your email address.');
            return;
        }

        if (!password) {
            setError('Please enter your password.');
            return;
        }

        setLoading(true);

        try {

            const response = await fetch('/login', {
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
                    email: email.trim(),
                    password: password,
                }),
            });

            const data = await response.json();

            if (!response.ok) {

                setError(
                    data.message || 'Invalid email or password.'
                );

                setLoading(false);

                return;
            }

            // Login successful
            setSuccess('Login successful! Redirecting...');

            // Small delay so user can see success message
            setTimeout(() => {
                onLogin(data.user);
            }, 500);

        } catch (error) {

            console.error('Login error:', error);

            setError(
                'Unable to connect to the server. Please try again.'
            );

        } finally {

            setLoading(false);

        }
    };

    return (
        <div className="login-page">

            <div className="login-card">

                {/* LOGO / TITLE */}
                <div className="login-header">

                    <div className="login-icon">
                        🎫
                    </div>

                    <h1>
                        Ticketing System
                    </h1>

                    <p className="login-subtitle">
                        Sign in to your account
                    </p>

                </div>


                {/* ERROR MESSAGE */}
                {error && (
                    <div className="login-error">
                        <span>⚠️</span>
                        <span>{error}</span>
                    </div>
                )}


                {/* SUCCESS MESSAGE */}
                {success && (
                    <div className="login-success">
                        <span>✓</span>
                        <span>{success}</span>
                    </div>
                )}


                {/* LOGIN FORM */}
                <form onSubmit={handleLogin}>

                    {/* EMAIL */}
                    <div className="login-field">

                        <label htmlFor="email">
                            Email Address
                        </label>

                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                setError('');
                            }}
                            placeholder="Enter your email"
                            autoComplete="email"
                            disabled={loading}
                            required
                        />

                    </div>


{/* PASSWORD */}
<div className="login-field">

    <label htmlFor="password">
        Password
    </label>

    <div className="password-wrapper">

        <input
            id="password"
            type={
                showPassword
                    ? 'text'
                    : 'password'
            }
            value={password}
            onChange={(e) => {
                setPassword(e.target.value);
                setError('');
            }}
            placeholder="Enter your password"
            autoComplete="current-password"
            disabled={loading}
            required
        />

        <button
            type="button"
            className="show-password-button"
            onClick={() =>
                setShowPassword(!showPassword)
            }
            disabled={loading}
        >
            {showPassword ? 'Hide' : 'Show Password'}
        </button>

    </div>

</div>

                    {/* LOGIN BUTTON */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="login-button"
                    >

                        {loading ? (
                            <>
                                <span className="login-spinner">
                                    ⏳
                                </span>

                                Logging in...
                            </>
                        ) : (
                            <>
                                🔐 Login
                            </>
                        )}

                    </button>

                    <div className="register-link">
    <p>Don't have an account?</p>

    <button
        type="button"
        onClick={() => {
            window.location.href = '/register';
        }}
    >
        Create User Account
    </button>
</div>

                </form>


                {/* FOOTER */}
                <div className="login-footer">

                    <p>
                        Ticketing System
                    </p>

                    <small>
                        MIMAROPA CHD
                    </small>

                </div>

            </div>

        </div>
    );
}

export default Login;