import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useAppContext } from '../../context/AppContext'

const SellerLogin = () => {
    const {isSeller, setIsSeller, navigate, axios} = useAppContext()
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const onSubmitHandler = async (event)=>{
        event.preventDefault();
        setSubmitting(true);
        try {
            const { data } = await axios.post('/api/seller/login', { email, password });
            if (data.success) {
                setIsSeller(true);
                toast.success(data.message || 'Seller logged in');
                navigate("/seller");
            } else {
                toast.error(data.message || 'Invalid credentials');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Seller login failed');
        } finally {
            setSubmitting(false);
        }
    }

    useEffect(()=>{
        if(isSeller){
            navigate("/seller")
        }
    },[isSeller])

    return !isSeller && (
      <form onSubmit={onSubmitHandler} className='min-h-screen flex items-center text-sm text-gray-600 dark:text-gray-300 dark:bg-gray-950'>

        <div className='flex flex-col gap-5 m-auto items-start p-8 py-12 min-w-80 sm:min-w-88 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900'>
            <p className='text-2xl font-medium m-auto dark:text-gray-100'><span className="text-primary">Seller</span> Login</p>
            <div className="w-full ">
                <p>Email</p>
                <input onChange={(e)=>setEmail(e.target.value)} value={email} 
                type="email" placeholder="enter you email"
                className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded w-full p-2 mt-1 outline-primary"
                required/>
            </div>
            <div className="w-full ">
                <p>Password</p>
                <input onChange={(e)=>setPassword(e.target.value)} value={password} 
                type="password" placeholder="enter your password"
                className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded w-full p-2 mt-1 outline-primary"
                required/>
            </div>
            <button disabled={submitting} className="bg-primary text-white w-full py-2 rounded-md 
            cursor-pointer">Login</button>
            </div>
            </form>
    )
}

        export default SellerLogin
