import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAppContext } from '../../context/AppContext';
import { assets } from '../../assets/assets';

const Orders = () => {
  const { currency, axios } = useAppContext()
  const [orders, setOrders] = useState([])

  const fetchorders = async () =>{
    try {
      const { data } = await axios.get('/api/order/seller')
      if (data.success) {
        setOrders(data.orders || [])
      } else {
        toast.error(data.message || 'Failed to load orders')
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load orders')
    }
  };

  useEffect(() => {
    fetchorders();
  },[]);

  return (
    <div className='no-scrollbar flex-1 h-[95vh] overflow-y-scroll'> 
    <div className="md:p-10 p-4 space-y-4"> 
            <h2 className="text-lg font-medium">Orders List</h2>
            {orders.map((order, index) => (
                <div key={order._id || index} className="flex flex-col md:item.center md:flex-row gap-5 justify-between p-5 max-w-4xl rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900">
                    <div className="flex gap-5 max-w-80">
                        <img className="w-12 h-12 object-cover" src={assets.box_icon} alt="boxIcon" />
                        <div>
                            {(order.items || []).map((item, index) => (
                                <div key={item._id || index} className="flex flex-col">
                                    <p className="font-medium dark:text-gray-100">
                                        {item.product?.name || 'Product unavailable'}{" "}
                                         <span className= "text-primary">x {item.quantity}</span>
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="text-sm md:text-base text-black/60 dark:text-gray-400">
                        <p className='text-black/80 dark:text-gray-200'>
                          {order.address?.firstName} {order.address?.lastName}</p>

                        <p>{order.address?.street}, {order.address?.city}</p> 
                        <p>{order.address?.state}, {order.address?.zipcode}, {order.address?.country}</p>
                        <p></p>
                        <p>{order.address?.phone}</p>
                    </div>

                    <p className="font-medium text-lg my-auto">
                    {currency}{order.amount}</p>

                    <div className="flex flex-col text-sm">
                        <p>Method: {order.paymentType}</p>
                        <p>Date: {new Date(order.createdAt).toLocaleDateString()}</p>
                        <p>Payment: {order.isPaid ? "Paid" : "Pending"}</p>
                    </div>
                </div>
            ))}
        </div>
        </div>
  )
}

export default Orders
