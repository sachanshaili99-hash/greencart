import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import NewsLetter from '../components/NewsLetter';
import { assets } from '../assets/assets';
import { useAppContext } from '../context/AppContext';

const supportChannels = [
    {
        title: 'Orders & Delivery Help',
        description:
            'View your recent orders, check order statuses, and review payment details directly from your account.',
        actionLabel: 'Go to My Orders',
        to: '/my-orders',
        badge: 'Self-Service',
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
                <path d="M16.5 9.4 7.55 4.24" />
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                <polyline points="3.29 7 12 12 20.71 7" />
                <line x1="12" y1="22" x2="12" y2="12" />
            </svg>
        ),
    },
    {
        title: 'Delivery Address Updates',
        description:
            'Need to deliver somewhere new? Save and manage your delivery address before placing your next order.',
        actionLabel: 'Manage Address',
        to: '/add-address',
        badge: 'Account',
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
                <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
                <circle cx="12" cy="10" r="3" />
            </svg>
        ),
    },
    {
        title: 'Account & Password Support',
        description:
            'Sign in, create a new account, or request a password reset link through the Login dialog at any time.',
        actionLabel: 'Open User Login',
        actionType: 'login',
        badge: '24/7 Access',
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
                <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
        ),
    },
    {
        title: 'Seller Portal Support',
        description:
            'Sellers can sign in to add new products, manage stock availability, and track incoming customer orders.',
        actionLabel: 'Seller Login',
        to: '/seller',
        badge: 'For Sellers',
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
                <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
                <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
                <path d="M2 7h20" />
            </svg>
        ),
    },
];

const supportHighlights = [
    {
        title: 'Fast Local Delivery',
        description: 'Fresh groceries picked carefully and delivered straight to your doorstep.',
        icon: assets.delivery_truck_icon,
    },
    {
        title: 'Freshness Guaranteed',
        description: 'Quality fruits, vegetables, dairy, bakery, and pantry essentials you can trust.',
        icon: assets.leaf_icon,
    },
    {
        title: 'Flexible Checkout',
        description: 'Shop conveniently with Cash on Delivery (COD) or secure online payment.',
        icon: assets.coin_icon,
    },
    {
        title: 'Customer-First Experience',
        description: 'Simple browsing, instant cart syncing for signed-in users, and clear order history.',
        icon: assets.trust_icon,
    },
];

const faqs = [
    {
        question: 'How do I track my GreenCart order?',
        answer:
            'Sign in to your account and open My Orders from the profile menu in the top navbar (or use the Orders & Delivery Help card above) to view your placed orders, items, and payment details.',
    },
    {
        question: 'What payment methods are available at checkout?',
        answer:
            'GreenCart supports both Cash on Delivery (COD) and Online Payment during checkout. You can choose your preferred option right from the Shopping Cart page before placing your order.',
    },
    {
        question: 'How can I add or update my delivery address?',
        answer:
            'Navigate to the Add Address page from the Cart checkout panel or directly via the Manage Address link on this page. You can save your delivery details and select them when placing an order.',
    },
    {
        question: 'I forgot my password. How do I regain access?',
        answer:
            'Open the User Login dialog from the navbar, click "Forgot Password?", and enter your registered email address. If an account matches, you will receive a password reset link.',
    },
    {
        question: 'How do sellers sign in to manage products and orders?',
        answer:
            'Click the "Seller Login" option in the top navigation bar (or visit /seller) to sign in with your seller credentials and access the seller dashboard for product listings, stock updates, and orders.',
    },
    {
        question: 'Does GreenCart save my cart if I come back later?',
        answer:
            'Yes. When you are signed in to your GreenCart account, your cart updates are automatically saved so you can continue shopping seamlessly across visits.',
    },
];

const Contact = () => {
    const { setShowUserLogin } = useAppContext();
    const [openFaqIndex, setOpenFaqIndex] = useState(0);

    const toggleFaq = (index) => {
        setOpenFaqIndex((prev) => (prev === index ? -1 : index));
    };

    return (
        <div className="mt-8 pb-10 space-y-16">
            {/* Hero / Introduction */}
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0f172a] via-[#132a4a] to-[#0d3b32] text-white px-6 py-12 sm:px-10 md:px-14 md:py-16 shadow-lg">
                <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-primary/15 blur-3xl" />

                <div className="relative z-10 max-w-3xl space-y-5">
                    <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/15 px-3.5 py-1 text-xs font-medium tracking-wide text-green-200 uppercase">
                        <span className="h-2 w-2 rounded-full bg-primary" />
                        GreenCart Help &amp; Contact
                    </span>

                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight">
                        We&apos;re here to help with every{' '}
                        <span className="text-primary">fresh delivery</span>
                    </h1>

                    <p className="text-sm sm:text-base text-slate-200/90 max-w-2xl leading-relaxed">
                        Have a question about an order, delivery address, account access, or selling on GreenCart?
                        Use our quick self-service options below, browse frequently asked questions, or subscribe for
                        store updates.
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                        <Link
                            to="/products"
                            className="inline-flex items-center gap-2 rounded-full bg-primary hover:bg-primary-dull px-6 py-2.5 text-sm font-medium text-white transition-colors"
                        >
                            Browse Products
                        </Link>
                        <Link
                            to="/my-orders"
                            className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 hover:bg-white/20 px-6 py-2.5 text-sm font-medium text-white transition-colors"
                        >
                            View My Orders
                        </Link>
                    </div>
                </div>
            </section>

            {/* Contact & Quick Help Information Cards */}
            <section className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
                            Support Channels
                        </p>
                        <h2 className="mt-1 text-2xl sm:text-3xl font-semibold text-[#0f172a] dark:text-gray-100">
                            How can we assist you?
                        </h2>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md">
                        Direct email, phone, and office details will be posted here once published. In the meantime,
                        all account and order tools are ready to use below.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {supportChannels.map((channel) => (
                        <div
                            key={channel.title}
                            className="group flex flex-col justify-between rounded-xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm hover:shadow-md hover:border-primary/60 dark:hover:border-primary/60 transition-all"
                        >
                            <div className="space-y-4">
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0f172a]/5 dark:bg-primary/15 text-[#0f172a] dark:text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                                        {channel.icon}
                                    </div>
                                    <span className="rounded-full bg-primary/10 dark:bg-primary/20 px-2.5 py-1 text-[11px] font-medium text-primary">
                                        {channel.badge}
                                    </span>
                                </div>

                                <div className="space-y-2">
                                    <h3 className="text-lg font-semibold text-[#0f172a] dark:text-gray-100">
                                        {channel.title}
                                    </h3>
                                    <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                                        {channel.description}
                                    </p>
                                </div>
                            </div>

                            <div className="pt-5">
                                {channel.actionType === 'login' ? (
                                    <button
                                        type="button"
                                        onClick={() => setShowUserLogin(true)}
                                        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0f172a] dark:text-primary hover:text-primary dark:hover:text-green-300 transition-colors cursor-pointer"
                                    >
                                        {channel.actionLabel}
                                        <span aria-hidden="true">&rarr;</span>
                                    </button>
                                ) : (
                                    <Link
                                        to={channel.to}
                                        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0f172a] dark:text-primary hover:text-primary dark:hover:text-green-300 transition-colors"
                                    >
                                        {channel.actionLabel}
                                        <span aria-hidden="true">&rarr;</span>
                                    </Link>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Customer Support Section */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-5 rounded-2xl bg-[#0f172a] dark:bg-gray-900 border border-[#1e293b] dark:border-gray-800 text-white p-7 sm:p-9 flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                        <span className="inline-block rounded-full bg-primary/20 px-3 py-1 text-xs font-medium text-primary">
                            Customer Support
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-semibold leading-snug">
                            Reliable support built into your GreenCart account
                        </h2>
                        <p className="text-sm text-slate-300 leading-relaxed">
                            From checking past orders to keeping your delivery address up to date and managing your
                            account securely, everything you need for a smooth shopping experience is available in a few
                            clicks.
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-700/80 bg-slate-800/60 p-4 space-y-2">
                        <p className="text-xs uppercase tracking-wider text-primary font-semibold">
                            Direct Contact Notice
                        </p>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                            Official support email, phone number, and physical office address are not yet listed in this
                            storefront. Please use your account pages or the FAQ section below for immediate guidance.
                        </p>
                    </div>
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {supportHighlights.map((item) => (
                        <div
                            key={item.title}
                            className="rounded-xl border border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-gray-900/70 p-6 flex flex-col gap-3"
                        >
                            <div className="h-11 w-11 rounded-lg bg-primary/15 flex items-center justify-center p-2">
                                <img
                                    src={item.icon}
                                    alt={item.title}
                                    className="w-7 h-7 object-contain"
                                />
                            </div>
                            <h3 className="text-base font-semibold text-[#0f172a] dark:text-gray-100">
                                {item.title}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                                {item.description}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* FAQ Section */}
            <section className="space-y-6">
                <div className="text-center max-w-2xl mx-auto space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-widest text-primary">
                        FAQs
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-semibold text-[#0f172a] dark:text-gray-100">
                        Frequently Asked Questions
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Quick answers to common questions about ordering, payments, accounts, and selling on
                        GreenCart.
                    </p>
                </div>

                <div className="max-w-3xl mx-auto space-y-3">
                    {faqs.map((faq, index) => {
                        const isOpen = openFaqIndex === index;
                        return (
                            <div
                                key={faq.question}
                                className={`rounded-xl border transition-colors ${
                                    isOpen
                                        ? 'border-primary/70 bg-primary/5 dark:bg-primary/10'
                                        : 'border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900'
                                }`}
                            >
                                <button
                                    type="button"
                                    onClick={() => toggleFaq(index)}
                                    aria-expanded={isOpen}
                                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                                >
                                    <span className="font-medium text-sm sm:text-base text-[#0f172a] dark:text-gray-100">
                                        {faq.question}
                                    </span>
                                    <span
                                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-sm transition-transform ${
                                            isOpen
                                                ? 'rotate-180 border-primary bg-primary text-white'
                                                : 'border-slate-300 dark:border-gray-700 text-[#0f172a] dark:text-gray-300'
                                        }`}
                                        aria-hidden="true"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                                            <path d="m6 9 6 6 6-6" />
                                        </svg>
                                    </span>
                                </button>
                                {isOpen && (
                                    <div className="px-5 pb-5 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                                        {faq.answer}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Existing Functional Newsletter Section */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-gray-900/60 px-6 sm:px-10">
                <div className="-mt-12">
                    <NewsLetter />
                </div>
            </section>
        </div>
    );
};

export default Contact;
