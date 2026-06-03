import React, { useState, useEffect } from 'react';
import { ChevronRight, Package, ExternalLink, RefreshCw, X, MapPin, CreditCard, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { db, auth } from '../../firebase';
import { doc, onSnapshot, collection, query, where, orderBy, deleteDoc } from 'firebase/firestore';
import { useDispatch } from 'react-redux';
import { onAuthStateChanged } from 'firebase/auth';

import { addToCart, clearCart } from '../../redux/reducer/cartReducer'; 

const Orders = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const [siteData, setSiteData] = useState({
    pageTitle: "Order History",
    searchPlaceholder: "Search all orders...",
    emptyHeading: "No orders yet",
    emptyDesc: "When you buy something, it will appear here.",
    emptyBtnText: "Start Shopping"
  });

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const clearCartData = () => {
    
      dispatch(clearCart()); 
      localStorage.removeItem('cart');
    };


     clearCartData(); 

  }, [dispatch]);


  useEffect(() => {
    let unsubContent = () => {};
    let unsubOrders = () => {};

    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      unsubContent();
      unsubOrders();

      if (currentUser) {
      
        const contentRef = doc(db, "site_content", "orders");
        unsubContent = onSnapshot(contentRef, (snap) => {
          if (snap.exists()) setSiteData(prev => ({ ...prev, ...snap.data() }));
        });

       
        const q = query(
          collection(db, "orders"), 
          where("userId", "==", currentUser.uid), 
          orderBy("createdAt", "desc")
        );

        unsubOrders = onSnapshot(q, (snapshot) => {
          const ordersData = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            displayDate: doc.data().createdAt?.toDate 
              ? doc.data().createdAt.toDate().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) 
              : "Recent"
          }));
          setOrders(ordersData);
          setLoading(false);
        }, () => {
          console.error("Firestore Error");
          setLoading(false);
        });
      } else {
        setLoading(false);
        navigate('/login');
      }
    });

    return () => {
      unsubscribeAuth();
      unsubContent();
      unsubOrders();
    };
  }, [navigate]);

  // --- 3. ACTIONS ---
  const handleBuyAgain = (items) => {
    if (!items) return;
    items.forEach(item => {
      dispatch(addToCart({ ...item, qty: 1 }));
    });
    alert("Items added to cart!");
    navigate('/cart');
  };

  const handleDeleteHistory = async (orderId) => {
    if (window.confirm("Remove this order from history?")) {
      try {
        await deleteDoc(doc(db, "orders", orderId));
      } catch {
        alert("Error deleting order.");
      }
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center font-black italic text-2xl animate-pulse text-black uppercase">
      Loading History...
    </div>
  );

  return (
    <div className="bg-[#F2F0F1] min-h-screen pt-24 pb-20 font-sans">
      <div className="container mx-auto px-4 md:px-10 max-w-7xl">
        
    
        <div className="mb-10">
          <nav className="flex items-center gap-2 text-gray-400 text-[10px] font-black uppercase tracking-widest mb-4">
            <Link to="/account" className="hover:text-black">Account</Link>
            <ChevronRight size={14} />
            <span className="text-black underline underline-offset-4">My Orders</span>
          </nav>
          <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter italic leading-none">
            {siteData.pageTitle}
          </h1>
        </div>

  
        {orders.length > 0 ? (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-[32px] overflow-hidden shadow-sm border border-transparent hover:border-black transition-all group">
                
        
                <div className="bg-gray-50/80 px-8 py-5 flex flex-wrap items-center justify-between gap-6 border-b">
                  <div className="flex gap-10">
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Ordered On</p>
                      <p className="text-sm font-black italic">{order.displayDate}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total Bill</p>
                      <p className="text-sm font-black italic text-black">Rs. {order.totalAmount}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <span className={`px-5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                      order.status === 'Delivered' ? 'bg-green-50 text-green-600 border-green-100' : 'bg-orange-50 text-orange-600 border-orange-100'
                    }`}>
                      {order.status || 'Pending'}
                    </span>
                    <button onClick={() => handleDeleteHistory(order.id)} className="text-gray-300 hover:text-red-500 transition-colors p-2">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

     
                <div className="p-8 flex flex-col lg:flex-row justify-between items-center gap-10">
                  <div className="flex flex-wrap gap-4 items-center flex-1">
                    {order.items?.map((item, idx) => (
                      <div key={idx} className="relative group/item">
                        <img src={item.image} alt="" className="w-24 h-24 object-cover rounded-3xl bg-gray-50 border border-gray-100 group-hover/item:scale-105 transition-transform" />
                        <div className="absolute -top-2 -right-2 bg-black text-white w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black">
                          {item.qty}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
                    <button onClick={() => handleBuyAgain(order.items)} className="w-full sm:w-auto px-10 py-5 bg-black text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-neutral-800 transition-all flex items-center justify-center gap-3">
                      <RefreshCw size={14} /> Re-Order
                    </button>
                    <button onClick={() => { setSelectedOrder(order); setShowModal(true); }} className="w-full sm:w-auto px-10 py-5 border-2 border-gray-100 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:border-black transition-all flex items-center justify-center gap-3">
                      Details <ExternalLink size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-32 bg-white rounded-[40px] border-2 border-dashed border-gray-200">
             <Package className="mx-auto text-gray-100 mb-8" size={100} strokeWidth={1} />
             <h2 className="text-4xl font-black uppercase italic tracking-tighter mb-4">{siteData.emptyHeading}</h2>
             <p className="text-gray-400 text-sm mb-10 font-bold">{siteData.emptyDesc}</p>
             <Link to="/shop" className="inline-block px-16 py-6 bg-black text-white rounded-[24px] text-[10px] font-black uppercase tracking-widest shadow-lg">
               {siteData.emptyBtnText}
             </Link>
          </div>
        )}
      </div>


      {showModal && selectedOrder && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setShowModal(false)}></div>
          <div className="relative bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[48px] p-8 md:p-16 shadow-2xl">
            
            <button onClick={() => setShowModal(false)} className="absolute top-10 right-10 p-3 bg-gray-50 rounded-full hover:bg-black hover:text-white transition-all">
              <X size={24} />
            </button>

            <div className="mb-12">
              <h2 className="text-5xl font-black italic uppercase tracking-tighter mb-3">Order Receipt</h2>
              <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">ID: {selectedOrder.id}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
              <div className="p-8 bg-gray-50/50 rounded-[40px] border border-gray-100">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Shipping To</p>
                <p className="text-lg font-black italic uppercase">{selectedOrder.customerDetails?.firstName} {selectedOrder.customerDetails?.lastName}</p>
                <p className="text-xs text-gray-500 font-bold">{selectedOrder.customerDetails?.address}, {selectedOrder.customerDetails?.city}</p>
              </div>
              <div className="p-8 bg-gray-50/50 rounded-[40px] border border-gray-100">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Payment Method</p>
                <p className="text-lg font-black italic uppercase">{selectedOrder.paymentMethod || 'COD'}</p>
                <p className="text-xs text-gray-500 font-bold">Total Bill: Rs. {selectedOrder.totalAmount}</p>
              </div>
            </div>

            <div className="space-y-4">
              {selectedOrder.items?.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-6 bg-white border border-gray-100 rounded-[32px]">
                  <div className="flex items-center gap-6">
                    <img src={item.image} className="w-20 h-20 rounded-[20px] object-cover" alt="" />
                    <div>
                      <p className="text-sm font-black italic uppercase">{item.title}</p>
                      <p className="text-[10px] font-bold text-gray-400">Qty: {item.qty} • Size: {item.size}</p>
                    </div>
                  </div>
                  <p className="text-lg font-black italic">Rs. {item.price}</p>
                </div>
              ))}
            </div>

            <div className="pt-10 border-t-4 border-black mt-10 flex justify-between items-center">
               <p className="text-3xl font-black italic uppercase">Total</p>
               <p className="text-5xl font-black italic">Rs. {selectedOrder.totalAmount}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;