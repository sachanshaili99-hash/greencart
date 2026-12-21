import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { useAppContext } from "../context/AppContext";
import { assets } from "../assets/assets";
import { resolveImage } from "../utils/resolveImage";

const Cart = () => {
    const {
        products,
        currency,
        cartItems,
        setCartItems,
        getCartCount,
        updateCartItem,
        navigate,
        getCartAmount,
        user,
        setShowUserLogin,
        axios
    } = useAppContext();

    const [cartArray, setCartArray] = useState([]);
    const [addresses, setAddresses] = useState([]);
    const [showAddress, setShowAddress] = useState(false);
    const [selectedAddress, setSelectedAddress] = useState(null);
    const [paymentOption, setPaymentOption] = useState("COD");
    const [placingOrder, setPlacingOrder] = useState(false);

    // Fetch saved addresses for logged-in user
    const getUserAddresses = async () => {
        try {
            const { data } = await axios.get("/api/address/get");
            if (data.success) {
                setAddresses(data.addresses || []);
                if (data.addresses?.length > 0) {
                    setSelectedAddress(data.addresses[0]);
                } else {
                    setSelectedAddress(null);
                }
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to load addresses");
        }
    };

    useEffect(() => {
        if (user) {
            getUserAddresses();
        } else {
            setAddresses([]);
            setSelectedAddress(null);
        }
    }, [user]);

    // Get cart products
    useEffect(() => {
        if (!products || !cartItems) {
            setCartArray([]);
            return;
        }

        const tempArray = [];

        for (const key in cartItems) {
            const product = products.find(
                (item) =>
                    String(item._id ?? item.id) === String(key)
            );

            if (product && cartItems[key] > 0) {
                tempArray.push({
                    ...product,
                    quantity: cartItems[key]
                });
            }
        }

        setCartArray(tempArray);
    }, [products, cartItems]);

    const placeOrder = async () => {
        if (!user) {
            toast.error("Please log in to place an order");
            setShowUserLogin(true);
            return;
        }

        if (!selectedAddress) {
            toast.error("Please select a delivery address");
            return;
        }

        if (cartArray.length === 0) {
            toast.error("Your cart is empty");
            return;
        }

        setPlacingOrder(true);
        try {
            const items = cartArray.map((item) => ({
                product: item._id,
                quantity: item.quantity
            }));

            if (paymentOption === "COD") {
                const { data } = await axios.post("/api/order/cod", {
                    items,
                    address: selectedAddress._id
                });

                if (data.success) {
                    toast.success(data.message || "Order placed successfully");
                    setCartItems({});
                    navigate("/my-orders");
                } else {
                    toast.error(data.message || "Could not place order");
                }
            } else {
                const { data } = await axios.post("/api/order/stripe", {
                    items,
                    address: selectedAddress._id
                });

                if (data.success && data.url) {
                    window.location.replace(data.url);
                } else {
                    toast.error(data.message || "Could not start checkout");
                }
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to place order");
        } finally {
            setPlacingOrder(false);
        }
    };

    const totalAmount = getCartAmount() || 0;
    const tax = (totalAmount * 2) / 100;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-12 mb-20">

            <div className="flex flex-col md:flex-row gap-8">

                {/* LEFT SIDE */}

                <div className="flex-1 min-w-0">

                    <h1 className="text-2xl md:text-3xl font-medium mb-8">
                        Shopping Cart
                        <span className="text-sm text-primary ml-2">
                            {getCartCount()} Items
                        </span>
                    </h1>

                    <div className="grid grid-cols-[2fr_1fr_1fr] text-gray-500 dark:text-gray-400 text-sm md:text-base font-medium pb-4 border-b dark:border-gray-700">
                        <p>Product Details</p>
                        <p className="text-center">Subtotal</p>
                        <p className="text-center">Action</p>
                    </div>

                    {cartArray.length > 0 ? (

                        cartArray.map((product) => {
                            const productId = product._id ?? product.id;
                            const productImage = Array.isArray(product.image)
                                ? product.image[0]
                                : product.image;

                            return (
                                <div
                                    key={productId}
                                    className="grid grid-cols-[2fr_1fr_1fr] items-center text-sm md:text-base py-5 border-b dark:border-gray-700"
                                >

                                    {/* Product Details */}

                                    <div className="flex items-center gap-3 md:gap-5">

                                        <div
                                            onClick={() => {
                                                navigate(
                                                    "/products/" +
                                                    product.category.toLowerCase() +
                                                    "/" +
                                                    productId
                                                );
                                                window.scrollTo(0, 0);
                                            }}
                                            className="w-16 h-16 md:w-24 md:h-24 flex items-center justify-center border dark:border-gray-700 bg-white dark:bg-gray-900 rounded overflow-hidden cursor-pointer"
                                        >
                                            <img
                                                src={resolveImage(productImage)}
                                                alt={product.name}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>

                                        <div>
                                            <p className="font-medium text-gray-800 dark:text-gray-100">
                                                {product.name}
                                            </p>

                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                Weight: {product.weight || "N/A"}
                                            </p>

                                            <div className="flex items-center gap-2 mt-2">
                                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                                    Qty:
                                                </p>

                                                <select
                                                    value={cartItems[productId] || 1}
                                                    onChange={(e) =>
                                                        updateCartItem(
                                                            productId,
                                                            Number(e.target.value)
                                                        )
                                                    }
                                                    className="border dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 rounded px-2 py-1 outline-none"
                                                >
                                                    {Array.from(
                                                        {
                                                            length: Math.max(
                                                                9,
                                                                cartItems[productId] || 1
                                                            )
                                                        },
                                                        (_, index) => (
                                                            <option
                                                                key={index}
                                                                value={index + 1}
                                                            >
                                                                {index + 1}
                                                            </option>
                                                        )
                                                    )}
                                                </select>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Subtotal */}

                                    <p className="text-center font-medium">
                                        {currency}
                                        {product.offerPrice * product.quantity}
                                    </p>

                                    {/* Remove Button */}

                                    <div className="flex justify-center">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                updateCartItem(productId, 0)
                                            }
                                            className="cursor-pointer"
                                        >
                                            <img
                                                src={assets.remove_icon}
                                                alt="Remove"
                                                className="w-6 h-6 rounded-full dark:bg-white dark:p-0.5"
                                            />
                                        </button>
                                    </div>

                                </div>
                            );
                        })

                    ) : (
                        <p className="text-center text-gray-500 dark:text-gray-400 py-12">
                            Your cart is empty.
                        </p>
                    )}

                    {/* Continue Shopping */}

                    <button
                        onClick={() => {
                            navigate("/products");
                            window.scrollTo(0, 0);
                        }}
                        className="flex items-center mt-8 gap-2 text-primary font-medium cursor-pointer"
                    >
                        <img
                            src={assets.arrow_right_icon_colored}
                            alt="Arrow"
                            className="w-5 rotate-180"
                        />
                        Continue Shopping
                    </button>

                </div>

                {/* RIGHT SIDE - ORDER SUMMARY */}

                <div className="w-full md:max-w-[360px] md:min-w-[320px] h-fit bg-gray-50 dark:bg-gray-900 p-5 border border-gray-300 dark:border-gray-700">

                    <h2 className="text-xl font-medium">
                        Order Summary
                    </h2>

                    <hr className="border-gray-300 dark:border-gray-700 my-5" />

                    {/* Delivery Address */}

                    <div className="mb-6">
                        <p className="text-sm font-medium uppercase">
                            Delivery Address
                        </p>

                        <div className="relative flex justify-between items-start mt-2 gap-2">

                            <p className="text-gray-500 dark:text-gray-400 text-sm">
                                {selectedAddress
                                    ? [
                                        selectedAddress.street,
                                        selectedAddress.city,
                                        selectedAddress.state,
                                        selectedAddress.country
                                    ].filter(Boolean).join(", ")
                                    : "No address selected"}
                            </p>

                            <button
                                onClick={() =>
                                    setShowAddress(!showAddress)
                                }
                                className="text-primary hover:underline cursor-pointer text-sm"
                            >
                                Change
                            </button>

                            {showAddress && (
                                <div className="absolute z-20 top-8 left-0 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-sm w-full shadow-md">

                                    {(addresses || []).map((address, index) => (
                                        <p
                                            key={index}
                                            onClick={() => {
                                                setSelectedAddress(address);
                                                setShowAddress(false);
                                            }}
                                            className="text-gray-600 dark:text-gray-200 p-3 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
                                        >
                                            {[
                                                address.street,
                                                address.city,
                                                address.state
                                            ].filter(Boolean).join(", ")}
                                        </p>
                                    ))}

                                    <p
                                        onClick={() => navigate("/add-address")}
                                        className="text-primary text-center cursor-pointer p-3 hover:bg-primary/10"
                                    >
                                        + Add Address
                                    </p>

                                </div>
                            )}
                        </div>
                    </div>

                    {/* Payment Method */}

                    <div className="mb-6">
                        <p className="text-sm font-medium uppercase">
                            Payment Method
                        </p>

                        <select
                            value={paymentOption}
                            onChange={(e) =>
                                setPaymentOption(e.target.value)
                            }
                            className="w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 px-3 py-2 mt-2 outline-none"
                        >
                            <option value="COD">
                                Cash On Delivery
                            </option>

                            <option value="Online">
                                Online Payment
                            </option>
                        </select>
                    </div>

                    <hr className="border-gray-300 dark:border-gray-700" />

                    {/* Price Details */}

                    <div className="text-gray-500 dark:text-gray-400 mt-4 space-y-3">

                        <p className="flex justify-between">
                            <span>Price</span>
                            <span>{currency}{totalAmount}</span>
                        </p>

                        <p className="flex justify-between">
                            <span>Shipping Fee</span>
                            <span className="text-green-600 dark:text-green-400">Free</span>
                        </p>

                        <p className="flex justify-between">
                            <span>Tax (2%)</span>
                            <span>{currency}{tax.toFixed(2)}</span>
                        </p>

                        <hr className="border-gray-300 dark:border-gray-700" />

                        <p className="flex justify-between text-lg font-medium text-gray-800 dark:text-gray-100">
                            <span>Total Amount:</span>
                            <span>
                                {currency}
                                {(totalAmount + tax).toFixed(2)}
                            </span>
                        </p>

                    </div>

                    {/* Place Order */}

                    <button
                        onClick={placeOrder}
                        disabled={cartArray.length === 0 || placingOrder}
                        className="w-full py-3 mt-6 cursor-pointer bg-primary text-white font-medium hover:bg-primary-dull transition disabled:opacity-50"
                    >
                        {paymentOption === "COD"
                            ? "Place Order"
                            : "Proceed to Checkout"}
                    </button>

                </div>

            </div>
        </div>
    );
};

export default Cart;