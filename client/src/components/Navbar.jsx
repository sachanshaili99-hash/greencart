import React, { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { assets } from '../assets/assets'
import toast from 'react-hot-toast'
import { useAppContext } from '../context/AppContext'

const Navbar = () => {

    const [open, setOpen] = useState(false)

    const {
        user,
        setUser,
        setCartItems,
        setShowUserLogin,
        navigate,
        setSearchQuery,
        searchQuery,
        getCartCount,
        theme,
        toggleTheme,
        axios
    } = useAppContext()

    const logout = async () => {
        try {
            const { data } = await axios.post('/api/user/logout')
            if (data.success) {
                toast.success(data.message || 'Logged out')
            } else {
                toast.error(data.message || 'Logout failed')
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Logout failed')
        } finally {
            setUser(null)
            setCartItems({})
            navigate('/')
        }
    }

    useEffect(() => {
        if (searchQuery.length > 0) {
            navigate('/products')
        }
    }, [searchQuery])

    return (
        <nav className="flex items-center justify-between gap-3 md:gap-4 px-4 sm:px-6 md:px-6 lg:px-12 xl:px-20 py-4 border-b border-gray-300 dark:border-gray-800 bg-white dark:bg-gray-900 transition-colors relative">

            {/* Logo */}
            <NavLink to="/" onClick={() => setOpen(false)} className="shrink-0">
                <img
                    src={assets.logo}
                    alt="logo"
                    className="h-8 sm:h-9 dark:bg-white dark:px-2 dark:py-0.5 dark:rounded-md"
                />
            </NavLink>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-3.5 lg:gap-5 xl:gap-7 text-sm xl:text-base whitespace-nowrap shrink-0 dark:text-gray-200">
                <NavLink to="/" className="whitespace-nowrap">Home</NavLink>
                <NavLink to="/products" className="whitespace-nowrap">All Products</NavLink>
                <NavLink to="/contact" className="whitespace-nowrap">Contact</NavLink>
                <NavLink
                    to="/seller"
                    className="whitespace-nowrap px-3.5 py-1.5 rounded-full border border-primary text-primary hover:bg-primary hover:text-white text-xs xl:text-sm font-medium transition-colors"
                >
                    Seller Login
                </NavLink>
            </div>

            {/* Search */}
            <div className="hidden lg:flex items-center gap-2 border border-gray-300 dark:border-gray-700 dark:bg-gray-800 px-3 rounded-full w-44 xl:w-56 min-w-0 shrink">
                <input
                    onChange={(e) => setSearchQuery(e.target.value)}
                    value={searchQuery}
                    type="text"
                    placeholder="Search products"
                    className="py-1.5 w-full min-w-0 bg-transparent outline-none text-sm placeholder-gray-500 dark:placeholder-gray-400 dark:text-gray-100"
                />

                <img
                    src={assets.search_icon}
                    alt="search"
                    className="w-4 h-4 shrink-0 dark:invert"
                />
            </div>

            {/* Cart, Theme Toggle and Login */}
            <div className="flex items-center gap-3 sm:gap-4 shrink-0">

                {/* Theme Toggle */}
                <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                    title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                    className="p-2 rounded-full border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-yellow-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
                >
                    {theme === 'dark' ? (
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                            <circle cx="12" cy="12" r="4" />
                            <path d="M12 2v2" />
                            <path d="M12 20v2" />
                            <path d="m4.93 4.93 1.41 1.41" />
                            <path d="m17.66 17.66 1.41 1.41" />
                            <path d="M2 12h2" />
                            <path d="M20 12h2" />
                            <path d="m6.34 17.66-1.41 1.41" />
                            <path d="m19.07 4.93-1.41 1.41" />
                        </svg>
                    ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                        </svg>
                    )}
                </button>

                {/* Cart Icon */}
                <div
                    onClick={() => navigate('/cart')}
                    className="relative cursor-pointer"
                >
                    <img
                        src={assets.nav_cart_icon}
                        alt="cart"
                        className="w-6 dark:invert"
                    />

                    <span className="absolute -top-2 -right-2 bg-primary text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                        {getCartCount()}
                    </span>
                </div>

                {/* User Login */}
                {user ? (
                    <div className="relative group">

                        <img
                            src={assets.profile_icon}
                            alt="profile"
                            className="w-10 cursor-pointer"
                        />

                        <ul className="hidden group-hover:block absolute top-10 right-0 bg-white dark:bg-gray-900 shadow border border-gray-200 dark:border-gray-700 rounded-md py-2 w-32 z-50 dark:text-gray-200">

                            <li
                                onClick={() => navigate('/my-orders')}
                                className="px-4 py-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800"
                            >
                                My Orders
                            </li>

                            <li
                                onClick={logout}
                                className="px-4 py-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800"
                            >
                                Logout
                            </li>

                        </ul>
                    </div>
                ) : (
                    <button
                        onClick={() => setShowUserLogin(true)}
                        className="cursor-pointer whitespace-nowrap px-4 sm:px-6 py-2 bg-primary text-white rounded-full text-sm sm:text-base"
                    >
                        Login
                    </button>
                )}

                {/* Mobile Menu Button */}
                <button
                    onClick={() => setOpen(!open)}
                    className="md:hidden shrink-0"
                    aria-label="Menu"
                >
                    <img
                        src={assets.menu_icon}
                        alt="menu"
                        className="w-6 h-6 dark:invert"
                    />
                </button>

            </div>

            {/* Mobile Menu */}
            {open && (
                <div className="absolute top-[60px] left-0 w-full bg-white dark:bg-gray-900 dark:border-b dark:border-gray-800 dark:text-gray-200 shadow-md py-4 px-6 flex flex-col gap-4 z-50 md:hidden">

                    <NavLink
                        to="/"
                        onClick={() => setOpen(false)}
                    >
                        Home
                    </NavLink>

                    <NavLink
                        to="/products"
                        onClick={() => setOpen(false)}
                    >
                        All Products
                    </NavLink>

                    <NavLink
                        to="/contact"
                        onClick={() => setOpen(false)}
                    >
                        Contact
                    </NavLink>

                    <NavLink
                        to="/seller"
                        onClick={() => setOpen(false)}
                        className="w-fit px-4 py-1.5 rounded-full border border-primary text-primary hover:bg-primary hover:text-white text-sm font-medium transition-colors"
                    >
                        Seller Login
                    </NavLink>

                </div>
            )}

        </nav>
    )
}

export default Navbar