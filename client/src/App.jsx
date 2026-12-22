import React from 'react';
import Navbar from './components/Navbar';
import Login from './components/Login';
import { Routes, Route, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Footer from './components/Footer';
import { Toaster } from 'react-hot-toast';
import { useAppContext } from './context/AppContext';
import AllProducts from './pages/AllProducts';
import ProductCategory from './pages/ProductCategory';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import AddAddress from './pages/AddAddress';
import MyOrders from './pages/MyOrders';
import Contact from './pages/Contact';
import ResetPassword from './pages/ResetPassword';
import SellerLogin from './components/seller/SellerLogin';
import SellerLayout from './pages/seller/SellerLayout';
import AddProduct from './pages/seller/AddProduct';
import ProductList from './pages/seller/ProductList';
import Orders from './pages/seller/Orders';

const App = () => {

    const location = useLocation();

    const isSellerPath = location.pathname.toLowerCase().includes("seller");

    const { showUserLogin, isSeller, theme } = useAppContext();

    return (
        <div className='text-default min-h-screen text-gray-700 bg-white dark:bg-gray-950 dark:text-gray-100 transition-colors'>

            {!isSellerPath && <Navbar />}

            {showUserLogin && <Login />}

            <Toaster
                toastOptions={{
                    style: theme === 'dark'
                        ? { background: '#1f2937', color: '#f3f4f6', border: '1px solid #374151' }
                        : undefined,
                }}
            />

            <div className={isSellerPath ? "" : "px-6 md:px-16 lg:px-24 xl:px-32"}>

                <Routes>

                    <Route path="/" element={<Home />} />

                    <Route path="/products" element={<AllProducts />} />

                    <Route path="/products/:category" element={<ProductCategory />} />

                    <Route path="/products/:category/:id" element={<ProductDetails />} />

                    <Route path="/cart" element={<Cart />} />

                    <Route path="/add-address" element={<AddAddress />} />

                    <Route path="/my-orders" element={<MyOrders />} />

                    <Route path="/contact" element={<Contact />} />

                    <Route path="/reset-password/:token" element={<ResetPassword />} />

                    {/* Seller Routes */}
                    <Route
                        path="/seller"
                        element={isSeller ? <SellerLayout /> : <SellerLogin />}
                    >
                        <Route index element={<AddProduct />} />

                        <Route path="product-list" element={<ProductList />} />

                        <Route path="order" element={<Orders />} />

                    </Route>

                </Routes>

            </div>

            {!isSellerPath && <Footer />}

        </div>
    );
};

export default App;