import React from 'react'
import toast from 'react-hot-toast'
import { useAppContext } from '../context/AppContext'

const Login = () => {

    const { setShowUserLogin, setUser, setCartItems, axios, navigate } = useAppContext()

    const [state, setState] = React.useState('login')
    const [name, setName] = React.useState('')
    const [email, setEmail] = React.useState('')
    const [password, setPassword] = React.useState('')
    const [submitting, setSubmitting] = React.useState(false)

    const onSubmitHandler = async (event) => {
        event.preventDefault()
        setSubmitting(true)
        try {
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
            toast.error(error.response?.data?.message || 'Authentication failed')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div
            onClick={() => setShowUserLogin(false)}
            className="fixed top-0 bottom-0 left-0 right-0 z-50 flex items-center justify-center bg-black/50 text-sm text-gray-600"
        >

            <form
                onSubmit={onSubmitHandler}
                onClick={(e) => e.stopPropagation()}
                className="flex flex-col gap-4 m-auto items-start p-8 py-12 w-80 sm:w-[352px] rounded-lg shadow-xl border border-gray-200 bg-white"
            >

                <p className="text-2xl font-medium m-auto">
                    <span className="text-primary">User</span> {state === 'login' ? 'Login' : 'Sign Up'}
                </p>

                {state === 'register' && (
                    <div className="w-full">
                        <p>Name</p>
                        <input
                            onChange={(e) => setName(e.target.value)}
                            value={name}
                            placeholder="Type here"
                            className="border border-gray-200 rounded w-full p-2 mt-1 outline-indigo-500"
                            type="text"
                            required
                        />
                    </div>
                )}

                <div className="w-full">
                    <p>Email</p>
                    <input
                        onChange={(e) => setEmail(e.target.value)}
                        value={email}
                        placeholder="Type here"
                        className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary"
                        type="email"
                        required
                    />
                </div>

                <div className="w-full">
                    <p>Password</p>
                    <input
                        onChange={(e) => setPassword(e.target.value)}
                        value={password}
                        placeholder="Type here"
                        className="border border-gray-200 rounded w-full p-2 mt-1 outline-indigo-500"
                        type="password"
                        required
                    />
                </div>

                {state === 'register' ? (
                    <p>
                        Already have an account?{' '}
                        <span
                            onClick={() => setState('login')}
                            className="text-primary cursor-pointer"
                        >
                            Login
                        </span>
                    </p>
                ) : (
                    <p>
                        Create an account?{' '}
                        <span
                            onClick={() => setState('register')}
                            className="text-indigo-500 cursor-pointer"
                        >
                            Click here
                        </span>
                    </p>
                )}

                <button
                    type="submit"
                    disabled={submitting}
                    className="bg-primary hover:bg-primary-dull transition-all text-white w-full py-2 rounded-md cursor-pointer"
                >
                    {state === 'register' ? 'Create Account' : 'Login'}
                </button>

            </form>
        </div>
    )
}

export default Login
