import React from 'react'
import toast from 'react-hot-toast'
import { useAppContext } from '../context/AppContext'

const Login = () => {

    const { setShowUserLogin, setUser, setCartItems, axios, navigate } = useAppContext()

    const [state, setState] = React.useState('login')
    const [name, setName] = React.useState('')
    const [email, setEmail] = React.useState('')
    const [password, setPassword] = React.useState('')
    const [showPassword, setShowPassword] = React.useState(false)
    const [submitting, setSubmitting] = React.useState(false)
    const [resetMessage, setResetMessage] = React.useState('')

    const onSubmitHandler = async (event) => {
        event.preventDefault()
        setSubmitting(true)
        setResetMessage('')
        try {
            if (state === 'forgot') {
                const { data } = await axios.post('/api/user/forgot-password', { email })
                if (data.success) {
                    const msg = data.message || 'If an account with that email exists, a password reset link has been sent.'
                    setResetMessage(msg)
                    toast.success(msg)
                } else {
                    toast.error(data.message || 'Unable to process request')
                }
                return
            }

            const payload = state === 'register'
                ? { name, email, password }
                : { email, password }

            const { data } = await axios.post(`/api/user/${state}`, payload)

            if (data.success) {
                setUser(data.user)
                setCartItems(data.user.cartItems || {})
                setShowUserLogin(false)
                toast.success(state === 'register' ? 'Account created' : 'Logged in')
                navigate('/')
            } else {
                toast.error(data.message || 'Authentication failed')
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Request failed')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div
            onClick={() => setShowUserLogin(false)}
            className="fixed top-0 bottom-0 left-0 right-0 z-50 flex items-center justify-center bg-black/50 text-sm text-gray-600 dark:text-gray-300"
        >

            <form
                onSubmit={onSubmitHandler}
                onClick={(e) => e.stopPropagation()}
                className="flex flex-col gap-4 m-auto items-start p-8 py-12 w-80 sm:w-[352px] rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900"
            >

                <p className="text-2xl font-medium m-auto text-gray-800 dark:text-gray-100">
                    {state === 'forgot' ? (
                        <><span className="text-primary">Forgot</span> Password</>
                    ) : (
                        <><span className="text-primary">User</span> {state === 'login' ? 'Login' : 'Sign Up'}</>
                    )}
                </p>

                {state === 'register' && (
                    <div className="w-full">
                        <p>Name</p>
                        <input
                            onChange={(e) => setName(e.target.value)}
                            value={name}
                            placeholder="Type here"
                            className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded w-full p-2 mt-1 outline-indigo-500"
                            type="text"
                            required
                        />
                    </div>
                )}

                <div className="w-full">
                    <p>{state === 'forgot' ? 'Registered Email' : 'Email'}</p>
                    <input
                        onChange={(e) => setEmail(e.target.value)}
                        value={email}
                        placeholder="Type here"
                        className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded w-full p-2 mt-1 outline-primary"
                        type="email"
                        required
                    />
                </div>

                {state !== 'forgot' && (
                    <div className="w-full">
                        <p>Password</p>
                        <div className="relative mt-1">
                            <input
                                onChange={(e) => setPassword(e.target.value)}
                                value={password}
                                placeholder="Type here"
                                className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded w-full p-2 pr-10 outline-indigo-500"
                                type={showPassword ? 'text' : 'password'}
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                title={showPassword ? 'Hide password' : 'Show password'}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 cursor-pointer"
                            >
                                {showPassword ? (
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                                        <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
                                        <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
                                        <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
                                        <path d="m2 2 20 20" />
                                    </svg>
                                ) : (
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                                        <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                                        <circle cx="12" cy="12" r="3" />
                                    </svg>
                                )}
                            </button>
                        </div>
                        {state === 'login' && (
                            <p className="mt-1.5 text-right">
                                <span
                                    onClick={() => {
                                        setState('forgot')
                                        setResetMessage('')
                                        setShowPassword(false)
                                    }}
                                    className="text-primary hover:underline cursor-pointer text-xs"
                                >
                                    Forgot Password?
                                </span>
                            </p>
                        )}
                    </div>
                )}

                {state === 'forgot' && resetMessage && (
                    <p className="text-xs text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-900 rounded p-2.5 w-full">
                        {resetMessage}
                    </p>
                )}

                {state === 'register' ? (
                    <p>
                        Already have an account?{' '}
                        <span
                            onClick={() => {
                                setState('login')
                                setShowPassword(false)
                            }}
                            className="text-primary cursor-pointer"
                        >
                            Login
                        </span>
                    </p>
                ) : state === 'forgot' ? (
                    <p>
                        Remember your password?{' '}
                        <span
                            onClick={() => {
                                setState('login')
                                setResetMessage('')
                                setShowPassword(false)
                            }}
                            className="text-primary cursor-pointer"
                        >
                            Back to Login
                        </span>
                    </p>
                ) : (
                    <p>
                        Create an account?{' '}
                        <span
                            onClick={() => {
                                setState('register')
                                setShowPassword(false)
                            }}
                            className="text-indigo-500 dark:text-indigo-400 cursor-pointer"
                        >
                            Click here
                        </span>
                    </p>
                )}

                <button
                    type="submit"
                    disabled={submitting}
                    className="bg-primary hover:bg-primary-dull transition-all text-white w-full py-2 rounded-md cursor-pointer disabled:opacity-50"
                >
                    {submitting
                        ? 'Please wait...'
                        : state === 'register'
                            ? 'Create Account'
                            : state === 'forgot'
                                ? 'Send Reset Link'
                                : 'Login'}
                </button>

            </form>
        </div>
    )
}

export default Login
