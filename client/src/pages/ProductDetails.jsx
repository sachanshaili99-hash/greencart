import React, { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { assets } from '../assets/assets'
import { useAppContext } from '../context/AppContext'
import ProductCard from '../components/ProductCard'
import { resolveImage } from '../utils/resolveImage'

const ProductDetails = () => {

    const {
        products,
        navigate,
        currency,
        addToCart
    } = useAppContext()

    const { id } = useParams()

    const [thumbnail, setThumbnail] = useState(null)
    const [relatedProducts, setRelatedProducts] = useState([])

    const product = products.find((item) => item._id === id)

    useEffect(() => {
        if (product && products.length > 0) {

            const productsCopy = products.filter(
                (item) =>
                    item.category === product.category &&
                    item._id !== product._id
            )

            setRelatedProducts(productsCopy.slice(0, 5))
        }
    }, [products, product])

    useEffect(() => {
        if (product && product.image && product.image.length > 0) {
            setThumbnail(product.image[0])
        }
    }, [product])

    if (!product) return null

    return (
        <div className="mt-12">

            {/* Breadcrumb */}
            <p className="text-sm text-gray-500 dark:text-gray-400">
                <Link to="/">Home</Link> /
                <Link to="/products"> Products</Link> /
                <Link to={'/products/' + product.category.toLowerCase()}>
                    {' '}{product.category}
                </Link> /
                <span className="text-primary">
                    {' '}{product.name}
                </span>
            </p>

            {/* Product Details */}
            <div className="flex flex-col md:flex-row gap-16 mt-4">

                {/* Product Images */}
                <div className="flex flex-col gap-3">

                    <div className="flex flex-col-reverse md:flex-row gap-3">

                        <div className="flex md:flex-col gap-3">

                            {product.image.map((image, index) => (
                                <div
                                    key={index}
                                    onClick={() => setThumbnail(image)}
                                    className="border max-w-24 border-gray-500/30 dark:border-gray-700 rounded overflow-hidden cursor-pointer bg-white dark:bg-gray-900"
                                >
                                    <img
                                        src={resolveImage(image)}
                                        alt={'Thumbnail ' + (index + 1)}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            ))}

                        </div>

                        <div className="border border-gray-500/30 dark:border-gray-700 max-w-100 rounded overflow-hidden bg-white dark:bg-gray-900">
                            <img
                                src={resolveImage(thumbnail || product.image[0])}
                                alt="Selected product"
                                className="w-full h-full object-cover"
                            />
                        </div>

                    </div>

                </div>

                {/* Product Information */}
                <div className="text-sm w-full md:w-1/2">

                    <h1 className="text-3xl font-medium">
                        {product.name}
                    </h1>

                    {/* Rating */}
                    <div className="flex items-center gap-0.5 mt-1">

                        {Array(5).fill('').map((_, index) => (
                            <img
                                key={index}
                                src={
                                    index < 4
                                        ? assets.star_icon
                                        : assets.star_dull_icon
                                }
                                alt=""
                                className="md:w-4 w-3.5"
                            />
                        ))}

                        <p className="text-base ml-2">(4)</p>

                    </div>

                    {/* Price */}
                    <div className="mt-6">

                        <p className="text-gray-500/70 dark:text-gray-400 line-through">
                            MRP: {currency}{product.price}
                        </p>

                        <p className="text-2xl font-medium">
                            MRP: {currency}{product.offerPrice}
                        </p>

                        <span className="text-gray-500/70 dark:text-gray-400 text-sm">
                            (Inclusive of all taxes)
                        </span>

                    </div>

                    {/* Description */}
                    <p className="text-base font-medium mt-6">
                        About Product
                    </p>

                    <ul className="list-disc ml-4 text-gray-500/70 dark:text-gray-300">
                        {product.description.map((desc, index) => (
                            <li key={index}>{desc}</li>
                        ))}
                    </ul>

                    {/* Buttons */}
                    <div className="flex items-center mt-10 gap-4 text-base">

                        <button
                            onClick={() => addToCart(product._id)}
                            className="w-full py-3.5 cursor-pointer font-medium bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                        >
                            Add to Cart
                        </button>

                        <button
                            onClick={() => {
                                addToCart(product._id)
                                navigate('/cart')
                            }}
                            className="w-full py-3.5 cursor-pointer font-medium bg-primary text-white hover:bg-primary-dull transition"
                        >
                            Buy Now
                        </button>

                    </div>

                </div>

            </div>
            {/* ---------- related products ---------- */}
<div className="flex flex-col items-center mt-20">
    <div className="flex flex-col items-center w-max">
        <p className="text-3xl font-medium">Related Products</p>
        <div className="w-20 h-0.5 bg-primary rounded-full mt-2"></div>
    </div>
<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-6 lg:grid-cols-5 mt-6 w-full">
    {relatedProducts.filter((product) => product.inStock).map((product, index) => (
        <ProductCard key={index} product={product} />
    ))}
</div>

<button
    onClick={() => {
        navigate('/products');
        scrollTo(0, 0);
    }}
    className="mx-auto cursor-pointer px-12 my-16 py-2.5 border rounded text-primary hover:bg-primary/10 transition"
>
    See more
</button>
</div>
</div>
);
};

export default ProductDetails