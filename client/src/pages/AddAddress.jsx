import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import add_address_image from '../assets/add_address_image.svg';
import { useAppContext } from '../context/AppContext';

const InputField = ({ type, placeholder, name, handleChange, address }) => (
    <input
        type={type}
        placeholder={placeholder}
        name={name}
        value={address[name]}
        onChange={handleChange}
        required
        className="w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 dark:placeholder-gray-400 rounded px-3 py-2 outline-none focus:border-primary"
    />
);

const AddAddress = () => {
    const { axios, user, navigate, setShowUserLogin } = useAppContext();

    const [address, setAddress] = useState({
        firstName: '',
        lastName: '',
        email: '',
        street: '',
        city: '',
        state: '',
        zipcode: '',
        country: '',
        phone: '',
    });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!user) {
            toast.error('Please log in to add a delivery address');
            setShowUserLogin(true);
            navigate('/cart');
        }
    }, [user]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setAddress((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const onSubmitHandler = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const { data } = await axios.post('/api/address/add', { address });
            if (data.success) {
                toast.success(data.message || 'Address saved');
                navigate('/cart');
            } else {
                toast.error(data.message || 'Failed to save address');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to save address');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className='mt-16 pb-16'>
            <p className='text-2xl md:text-3xl text-gray-500 dark:text-gray-400'>
                Add Shipping{' '}
                <span className='font-semibold text-primary'>
                    Address
                </span>
            </p>

            <div className='flex flex-col-reverse md:flex-row justify-between mt-10'>
                <div className='flex-1 max-w-md'>
                    <form onSubmit={onSubmitHandler} className='space-y-4'>
                        <div className='flex gap-4'>
                            <InputField handleChange={handleChange} address={address} name='firstName' type='text' placeholder='First Name' />
                            <InputField handleChange={handleChange} address={address} name='lastName' type='text' placeholder='Last Name' />
                        </div>

                        <InputField handleChange={handleChange} address={address} name='email' type='email' placeholder='Email Address' />

                        <InputField handleChange={handleChange} address={address} name='street' type='text' placeholder='Street Address' />

                        <div className='flex gap-4'>
                            <InputField handleChange={handleChange} address={address} name='city' type='text' placeholder='City' />
                            <InputField handleChange={handleChange} address={address} name='state' type='text' placeholder='State' />
                        </div>

                        <div className='flex gap-4'>
                            <InputField handleChange={handleChange} address={address} name='zipcode' type='text' placeholder='Zip Code' />
                            <InputField handleChange={handleChange} address={address} name='country' type='text' placeholder='Country' />
                        </div>

                        <InputField handleChange={handleChange} address={address} name='phone' type='tel' placeholder='Phone Number' />

                        <button
                            type='submit'
                            disabled={submitting}
                            className='w-full bg-primary text-white py-3 rounded cursor-pointer'
                        >
                            SAVE ADDRESS
                        </button>
                    </form>
                </div>

                <img
                    className='md:mr-16 mb-16 md:mt-0'
                    src={add_address_image}
                    alt='Add Address'
                />
            </div>
        </div>
    );
};

export default AddAddress;
