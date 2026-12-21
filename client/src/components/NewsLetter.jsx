import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../utils/api';

const NewsLetter = () => {
    const [email, setEmail] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const onSubmitHandler = async (event) => {
        event.preventDefault();
        if (!email.trim()) return;
        setSubmitting(true);
        try {
            const { data } = await api.post('/api/newsletter/subscribe', { email });
            if (data.success) {
                toast.success(data.message || 'Subscribed successfully!');
                setEmail('');
            } else {
                toast.error(data.message || 'Subscription failed');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Subscription failed');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center text-center space-y-2 mt-24 pb-14">
            <h1 className="md:text-4xl text-2xl font-semibold">Never Miss a Deal!</h1>
            <p className="md:text-lg text-gray-500/70 dark:text-gray-400 pb-8">
                Subscribe to get the latest offers, new arrivals, and exclusive discounts
            </p>
            <form onSubmit={onSubmitHandler} className="flex items-center justify-between max-w-2xl w-full md:h-13 h-12">
                <input
                    className="border border-gray-300 dark:border-gray-700 dark:bg-gray-900 rounded-md h-full border-r-0 outline-none w-full rounded-r-none px-3 text-gray-500 dark:text-gray-100 dark:placeholder-gray-400"
                    type="email"
                    placeholder="Enter your email id"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <button
                    type="submit"
                    disabled={submitting}
                    className="md:px-12 px-8 h-full text-white bg-primary hover:bg-primary-dull transition-all cursor-pointer rounded-md rounded-l-none"
                >
                    Subscribe
                </button>
            </form>
        </div>
    )
}

export default NewsLetter
