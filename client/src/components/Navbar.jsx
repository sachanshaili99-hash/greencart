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
        <nav className="flex items-center justify-between px-6 md:px-16 lg:px-24 xl:px-32 py-4 border-b border-gray-300 bg-white relative">

            {/* Logo */}
            <NavLink to="/" onClick={() => setOpen(false)}>
                <img
                    src={assets.logo}
                    alt="logo"
                    className="h-9"
                />
            </NavLink>

            {/* Desktop Menu */}
            <div className="hidden sm:flex items-center gap-8">
                <NavLink to="/">Home</NavLink>
                <NavLink to="/products">All Products</NavLink>
                <NavLink to="/contact">Contact</NavLink>
            </div>

            {/* Search */}
            <div className="hidden lg:flex items-center gap-2 border border-gray-300 px-3 rounded-full">
                <input
                    onChange={(e) => setSearchQuery(e.target.value)}
                    value={searchQuery}
                    type="text"
                    placeholder="Search products"
                    className="py-1.5 w-full bg-transparent outline-none placeholder-gray-500"
                />

                <img
                    src={assets.search_icon}
                    alt="search"
                    className="w-4 h-4"
                />
            </div>

            {/* Cart and Login */}
            <div className="flex items-center gap-5">

                {/* Cart Icon */}
                <div
                    onClick={() => navigate('/cart')}
                    className="relative cursor-pointer"
                >
                    <img
                        src={assets.nav_cart_icon}
                        alt="cart"
                        className="w-6"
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

                        <ul className="hidden group-hover:block absolute top-10 right-0 bg-white shadow border border-gray-200 rounded-md py-2 w-32 z-50">

                            <li
                                onClick={() => navigate('/my-orders')}
                                className="px-4 py-2 cursor-pointer hover:bg-gray-100"
                            >
                                My Orders
                            </li>

                            <li
                                onClick={logout}
                                className="px-4 py-2 cursor-pointer hover:bg-gray-100"
                            >
                                Logout
                            </li>

                        </ul>
                    </div>
                ) : (
                    <button
                        onClick={() => setShowUserLogin(true)}
                        className="cursor-pointer px-6 py-2 bg-primary text-white rounded-full"
                    >
                        Login
                    </button>
                )}

                {/* Mobile Menu Button */}
                <button
                    onClick={() => setOpen(!open)}
                    className="sm:hidden"
                    aria-label="Menu"
                >
                    <img
                        src={assets.menu_icon}
                        alt="menu"
                        className="w-6 h-6"
                    />
                </button>

            </div>

            {/* Mobile Menu */}
            {open && (
                <div className="absolute top-[60px] left-0 w-full bg-white shadow-md py-4 px-6 flex flex-col gap-4 z-50 sm:hidden">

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

                </div>
            )}

        </nav>
    )
}

export default Navbar