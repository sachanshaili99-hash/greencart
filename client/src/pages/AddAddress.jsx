import React from 'react';
import add_address_image from'../assets/add_address_image.svg';

const inputField = (type, placeholder) => (
    <input
        type={type}
        placeholder={placeholder}
        required
        className="w-full border border-gray-300 rounded px-3 py-2 outline-none focus:border-primary"
    />
);

const AddAddress = () => {
    return (
        <div className='mt-16 pb-16'>
            <p className='text-2xl md:text-3xl text-gray-500'>
                Add Shipping{' '}
                <span className='font-semibold text-primary'>
                    Address
                </span>
            </p>

            <div className='flex flex-col-reverse md:flex-row justify-between mt-10'>
                <div className='flex-1 max-w-md'>
                    <form className='space-y-4'>
                        <div className='flex gap-4'>
                            {inputField('text', 'First Name')}
                            {inputField('text', 'Last Name')}
                        </div>

                        {inputField('email', 'Email Address')}

                        {inputField('text', 'Street Address')}

                        <div className='flex gap-4'>
                            {inputField('text', 'City')}
                            {inputField('text', 'State')}
                        </div>

                        <div className='flex gap-4'>
                            {inputField('text', 'Zip Code')}
                            {inputField('text', 'Country')}
                        </div>

                        {inputField('tel', 'Phone Number')}

                        <button
                            type='submit'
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