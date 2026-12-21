import React from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAppContext } from "../../context/AppContext";
import { assets } from "../../assets/assets";

const SellerLayout = () => {

    const { setIsSeller, axios, navigate } = useAppContext();

    const sidebarLinks = [
        { name: "Add Product", path: "/seller", icon: assets.add_icon },
        { name: "Product List", path: "/seller/product-list", icon: assets.product_list_icon },
        { name: "Orders", path: "/seller/order", icon: assets.order_icon },
    ];

    const logout = async () => {
        try {
            const { data } = await axios.post('/api/seller/logout');
            if (data.success) {
                toast.success(data.message || 'Logged out');
            } else {
                toast.error(data.message || 'Logout failed');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Logout failed');
        } finally {
            setIsSeller(false);
            navigate('/');
        }
    };

    return (
        <>
            <div className="flex items-center justify-between px-4 md:px-8 border-b border-gray-300 dark:border-gray-800 py-3 bg-white dark:bg-gray-900">

                <Link to="/">
                    <img
                        src={assets.logo}
                        alt="logo"
                        className="cursor-pointer w-34 md:w-38 dark:bg-white dark:px-2 dark:py-0.5 dark:rounded-md"
                    />
                </Link>

                <div className="flex items-center gap-5 text-gray-500 dark:text-gray-300">
                    <p>Hi! Admin</p>
                    <button
                        onClick={logout}
                        className="border dark:border-gray-600 rounded-full text-sm px-4 py-1 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                        Logout
                    </button>
                </div>
            </div>

            <div className="flex dark:bg-gray-950">

                <div className="md:w-64 w-16 border-r h-[95vh] text-base border-gray-300 dark:border-gray-800 bg-white dark:bg-gray-900 pt-4 flex flex-col ">

                    {sidebarLinks.map((item) => (
                        <NavLink
                            to={item.path}
                            key={item.name}
                            end={item.path === "/seller"}
                            className={({ isActive }) =>
                                `flex items-center py-3 px-4 gap-3
                                ${isActive
                                    ? "border-r-4 md:border-r-[6px] bg-primary/10 border-primary text-primary"
                                    : "hover:bg-gray-100/90 dark:hover:bg-gray-800 border-white dark:border-gray-900 dark:text-gray-300"
                                }`
                            }
                        >
                            <img src={item.icon} alt="" className="w-7 h-7 dark:invert" />
                            <p className="md:block hidden text-center">
                                {item.name}
                            </p>
                        </NavLink>
                    ))}

                </div>

                <Outlet />

            </div>
        </>
    );
};

export default SellerLayout;