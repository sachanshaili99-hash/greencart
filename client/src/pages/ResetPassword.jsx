import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAppContext } from '../context/AppContext';

const ResetPassword = () => {
    const { token } = useParams();
    const { axios, navigate, setShowUserLogin } = useAppContext();

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [done, setDone] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const onSubmitHandler = async (event) => {
        event.preventDefault();
        setErrorMessage('');

        if (!token) {
            setErrorMessage('Invalid password reset link.');
            return;
        }

        if (password.length < 6) {
            setErrorMessage('Password must be at least 6 characters.');
            return;
        }

        if (password !== confirmPassword) {
            setErrorMessage('Passwords do not match.');
            return;
        }

        setSubmitting(true);
        try {
            const { data } = await axios.post('/api/user/reset-password', {
                token,
                password,
            });

            if (data.success) {
                setDone(true);
                toast.success(data.message || 'Password reset successfully.');
            } else {
                setErrorMessage(data.message || 'Could not reset password.');
            }
        } catch (error) {
            const message =
                error.response?.data?.message || 'Password reset link is invalid or has expired.';
            setErrorMessage(message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-[70vh] flex items-center justify-center py-16">
            <div className="flex flex-col gap-4 items-start p-8 py-10 w-80 sm:w-[380px] rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm text-gray-600 dark:text-gray-300">
                <p className="text-2xl font-medium m-auto text-gray-800 dark:text-gray-100">
                    <span className="text-primary">Reset</span> Password
                </p>

                {done ? (
                    <div className="w-full text-center space-y-4">
                        <p className="text-gray-600 dark:text-gray-300">
                            Your password has been updated. You can now log in with your new password.
                        </p>
                        <button
                            type="button"
                            onClick={() => {
                                navigate('/');
                                setShowUserLogin(true);
                            }}
                            className="bg-primary hover:bg-primary-dull transition-all text-white w-full py-2.5 rounded-md cursor-pointer"
                        >
                            Go to Login
                        </button>
                    </div>
                ) : (
                    <form onSubmit={onSubmitHandler} className="w-full flex flex-col gap-4">
                        {errorMessage && (
                            <p className="text-red-600 dark:text-red-400 text-xs bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded p-2.5">
                                {errorMessage}
                            </p>
                        )}

                        <div className="w-full">
                            <p>New Password</p>
                            <input
                                type="password"
                                placeholder="Minimum 6 characters"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded w-full p-2 mt-1 outline-primary"
                                minLength={6}
                                required
                            />
                        </div>

                        <div className="w-full">
                            <p>Confirm Password</p>
                            <input
                                type="password"
                                placeholder="Re-enter new password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded w-full p-2 mt-1 outline-primary"
                                minLength={6}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="bg-primary hover:bg-primary-dull transition-all text-white w-full py-2.5 rounded-md cursor-pointer disabled:opacity-50"
                        >
                            {submitting ? 'Updating...' : 'Update Password'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ResetPassword;
