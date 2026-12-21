import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { assets, categories } from '../../assets/assets';
import { useAppContext } from '../../context/AppContext';

const AddProduct = () => {

    const { axios, fetchProducts } = useAppContext();

    const [files, setFiles] = useState([]);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('');
    const [price, setPrice] = useState('');
    const [offerPrice, setOfferPrice] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const onSubmitHandler = async (event) => {
        event.preventDefault();

        const selectedFiles = files.filter(Boolean);
        if (selectedFiles.length === 0) {
            toast.error('Please select at least one product image');
            return;
        }

        setSubmitting(true);
        try {
            const productData = {
                name,
                description: description.split('\n').map((s) => s.trim()).filter(Boolean),
                category,
                price: Number(price),
                offerPrice: Number(offerPrice),
            };

            const formData = new FormData();
            formData.append('productData', JSON.stringify(productData));
            selectedFiles.forEach((file) => {
                formData.append('images', file);
            });

            const { data } = await axios.post('/api/product/add', formData);

            if (data.success) {
                toast.success(data.message || 'Product added');
                setName('');
                setDescription('');
                setCategory('');
                setPrice('');
                setOfferPrice('');
                setFiles([]);
                fetchProducts();
            } else {
                toast.error(data.message || 'Failed to add product');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add product');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="no-scrollbar flex-1 h-[95vh] overflow-y-auto flex flex-col">

            <form
                onSubmit={onSubmitHandler}
                className="md:p-10 p-4 space-y-4 max-w-lg pb-10"
            >

                {/* Product Image */}
                <div>
                    <p className="text-base font-medium">Product Image</p>

                    <div className="flex flex-wrap items-center gap-3 mt-2">

                        {Array(4).fill('').map((_, index) => (
                            <label
                                key={index}
                                htmlFor={`image${index}`}
                            >
                                <input
                                    type="file"
                                    id={`image${index}`}
                                    accept="image/*"
                                    hidden
                                    onChange={(e) => {
                                        const updatedFiles = [...files];
                                        updatedFiles[index] = e.target.files[0];
                                        setFiles(updatedFiles);
                                    }}
                                />

                                <img
                                    src={
                                        files[index]
                                            ? URL.createObjectURL(files[index])
                                            : assets.upload_area
                                    }
                                    alt="uploadArea"
                                    width={100}
                                    height={100}
                                    className="max-w-24 cursor-pointer"
                                />
                            </label>
                        ))}

                    </div>
                </div>

                {/* Product Name */}
                <div className="flex flex-col gap-1 max-w-md">

                    <label
                        className="text-base font-medium"
                        htmlFor="product-name"
                    >
                        Product Name
                    </label>

                    <input
                        id="product-name"
                        type="text"
                        placeholder="Type here"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40 dark:border-gray-700 bg-white dark:bg-gray-900 dark:text-gray-100"
                        required
                    />

                </div>

                {/* Product Description */}
                <div className="flex flex-col gap-1 max-w-md">

                    <label
                        className="text-base font-medium"
                        htmlFor="product-description"
                    >
                        Product Description
                    </label>

                    <textarea
                        id="product-description"
                        rows={4}
                        placeholder="Type here"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40 dark:border-gray-700 bg-white dark:bg-gray-900 dark:text-gray-100 resize-none"
                    />

                </div>

                {/* Category */}
                <div className="w-full flex flex-col gap-1">

                    <label
                        className="text-base font-medium"
                        htmlFor="category"
                    >
                        Category
                    </label>

                    <select
                        id="category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40 dark:border-gray-700 bg-white dark:bg-gray-900 dark:text-gray-100"
                        required
                    >
                        <option value="">Select Category</option>

                        {categories.map((item, index) => (
                            <option key={index} value={item.path}>
                                {item.path}
                            </option>
                        ))}

                    </select>

                </div>

                {/* Product Price */}
                <div className="flex items-center gap-5 flex-wrap">

                    <div className="flex-1 flex flex-col gap-1 w-32">

                        <label
                            className="text-base font-medium"
                            htmlFor="product-price"
                        >
                            Product Price
                        </label>

                        <input
                            id="product-price"
                            type="number"
                            placeholder="0"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40 dark:border-gray-700 bg-white dark:bg-gray-900 dark:text-gray-100"
                            required
                        />

                    </div>

                    {/* Offer Price */}
                    <div className="flex-1 flex flex-col gap-1 w-32">

                        <label
                            className="text-base font-medium"
                            htmlFor="offer-price"
                        >
                            Offer Price
                        </label>

                        <input
                            id="offer-price"
                            type="number"
                            placeholder="0"
                            value={offerPrice}
                            onChange={(e) => setOfferPrice(e.target.value)}
                            className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40 dark:border-gray-700 bg-white dark:bg-gray-900 dark:text-gray-100"
                            required
                        />

                    </div>

                </div>

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={submitting}
                    className="px-8 py-2.5 bg-green-600 text-white font-medium rounded cursor-pointer"
                >
                    ADD
                </button>

            </form>

        </div>
    );
};

export default AddProduct;