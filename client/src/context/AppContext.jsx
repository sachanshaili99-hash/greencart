import { useNavigate } from 'react-router-dom';
import { createContext, useState, useContext, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import api from '../utils/api';

export const AppContext = createContext();

export const AppContextProvider = ({ children }) => {

    const currency = import.meta.env.VITE_CURRENCY;

    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [isSeller, setIsSeller] = useState(false);
    const [showUserLogin, setShowUserLogin] = useState(false);
    const [products, setProducts] = useState([]);
    const [cartItems, setCartItems] = useState({});
    const [searchQuery, setSearchQuery] = useState("");
    const [theme, setTheme] = useState(() => {
        try {
            const saved = localStorage.getItem('greencart-theme');
            if (saved === 'dark' || saved === 'light') return saved;
            return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
        } catch {
            return 'light';
        }
    });

    const toggleTheme = () => {
        setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
    };

    useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark');
        try {
            localStorage.setItem('greencart-theme', theme);
        } catch {
            // ignore storage errors
        }
    }, [theme]);

    const skipNextCartSyncRef = useRef(true);

    // Fetch Products
    const fetchProducts = async () => {
        try {
            const { data } = await api.get('/api/product/list');
            if (data.success) {
                setProducts(data.products);
            } else {
                toast.error(data.message || 'Failed to load products');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to load products');
        }
    };

    // Fetch User Auth Status
    const fetchUser = async () => {
        try {
            const { data } = await api.get('/api/user/is-auth');
            if (data.success) {
                setUser(data.user);
                skipNextCartSyncRef.current = true;
                setCartItems(data.user.cartItems || {});
            } else {
                setUser(null);
            }
        } catch {
            setUser(null);
        }
    };

    // Fetch Seller Auth Status
    const fetchSeller = async () => {
        try {
            const { data } = await api.get('/api/seller/is-auth');
            setIsSeller(Boolean(data.success));
        } catch {
            setIsSeller(false);
        }
    };

    // Add To Cart
    const addToCart = (itemId) => {
        if (!itemId) return;
        let cartData = structuredClone(cartItems);

        if (cartData[itemId]) {
            cartData[itemId] += 1;
        } else {
            cartData[itemId] = 1;
        }

        setCartItems(cartData);
        toast.success("Added to cart");
    };

    // Update Cart Item
    const updateCartItem = (itemId, quantity) => {
        if (!itemId) return;
        let cartData = structuredClone(cartItems);

        if (quantity <= 0) {
            delete cartData[itemId];
        } else {
            cartData[itemId] = quantity;
        }

        setCartItems(cartData);
        toast.success("Cart Updated");
    };

    // Remove From Cart (decrement by 1 or delete if 1)
    const removeFromCart = (itemId) => {
        if (!itemId) return;
        let cartData = structuredClone(cartItems);

        if (cartData[itemId]) {
            cartData[itemId] -= 1;
            if (cartData[itemId] <= 0) {
                delete cartData[itemId];
            }
        }

        setCartItems(cartData);
        toast.success("Removed from cart");
    };

    // Get Cart Count
    const getCartCount = () => {
        let totalCount = 0;

        for (const item in cartItems) {
            totalCount += cartItems[item];
        }

        return totalCount;
    };

    // Get Cart Amount
    const getCartAmount = () => {
        let totalAmount = 0;

        for (const itemId in cartItems) {
            const itemInfo = products.find(
                (product) => product._id === itemId
            );

            if (itemInfo && cartItems[itemId] > 0) {
                totalAmount += itemInfo.offerPrice * cartItems[itemId];
            }
        }

        return Math.round(totalAmount * 100) / 100;
    };

    // Load initial data when app loads
    useEffect(() => {
        fetchProducts();
        fetchUser();
        fetchSeller();
    }, []);

    // Persist cart updates to MongoDB for logged-in users
    useEffect(() => {
        if (!user) return;
        if (skipNextCartSyncRef.current) {
            skipNextCartSyncRef.current = false;
            return;
        }

        const updateCart = async () => {
            try {
                const { data } = await api.post('/api/cart/update', { cartItems });
                if (!data.success) {
                    toast.error(data.message || 'Could not sync cart');
                }
            } catch (error) {
                toast.error(error.response?.data?.message || 'Could not sync cart');
            }
        };

        updateCart();
    }, [cartItems, user]);

    const value = {
        navigate,
        user,
        setUser,
        isSeller,
        setIsSeller,
        showUserLogin,
        setShowUserLogin,
        products,
        setProducts,
        currency,
        addToCart,
        updateCartItem,
        removeFromCart,
        cartItems,
        setCartItems,
        searchQuery,
        setSearchQuery,
        getCartAmount,
        getCartCount,
        fetchProducts,
        fetchUser,
        theme,
        toggleTheme,
        axios: api,
    };

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    );
};

export const useAppContext = () => {
    return useContext(AppContext);
};
