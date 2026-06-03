import { clearCart } from '../../redux/reducer/cartReducer';
import PaymentModal from './PaymentModal';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate,Link } from 'react-router-dom';
import { useState } from 'react';

import { db } from '../../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const Checkout = () => {

  const user = useSelector((state) => state.user.user);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const countryData = {
    IND: "+91", PAK: "+92", USA: "+1", UAE: "+971", UK: "+44", CAN: "+1", AUS: "+61"
  };

  const initialFormState = {
    firstName: "", lastName: "", email: "", phone: "",
    country: "IND", countrycode: countryData.IND,
    city: "", state: "", zipcode: "", address: "", shipping: "express"
  };

  const [formData, setFormData] = useState(initialFormState);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [orderId, setOrderId] = useState("");

  const cartItems = useSelector((state) => state.cart.items);
  const subtotal = cartItems.reduce((acc, item) => acc + Number(item.price) * Number(item.qty), 0);
  const shippingCharge = cartItems.length > 0 ? (formData.shipping === "express" ? 9.0 : 0.0) : 0.0;
  const total = subtotal + shippingCharge;

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setFormData(initialFormState);
    dispatch(clearCart());
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === "country") {
      setFormData((prev) => ({ ...prev, country: value, countrycode: countryData[value] }));
      return;
    }
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleContinue = async () => {
    const { firstName, lastName, email, phone, city, state, zipcode, address } = formData;

   
    if (!firstName || !lastName || !email || !phone || !city || !state || !zipcode || !address) {
      alert("Please fill all required fields (*)");
      return;
    }

    const finalUserId = user?.uid || user?.id || user?._id;

    if (!finalUserId) {
      alert("Error: You must be logged in to place an order.");
      navigate("/login");
      return;
    }


    setIsModalOpen(true);

    try {
        const orderData = {
        userId: finalUserId,
        customerDetails: { ...formData },
        items: cartItems.map(item => ({
          title: item.title || "No Title",
          price: Number(item.price),
          qty: Number(item.qty),
          size: item.size || "N/A",
          color: item.color || "N/A",
          image: item.image || ""
        })),
        totalAmount: Number(total.toFixed(2)),
        status: "Processing",
        createdAt: serverTimestamp(),
      };

      const docRef = await addDoc(collection(db, "orders"), orderData);
      setOrderId(docRef.id);

    } catch (error) {
      console.error("Firebase Full Error:", error);
      alert("Order failed! Error: " + error.message);
      setIsModalOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-10 font-sans text-gray-800">

      <PaymentModal isOpen={isModalOpen} onClose={handleCloseModal} orderId={orderId} />

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <nav className="flex items-center space-x-2 text-sm text-gray-400 mb-8">
            <Link to="/cart">
              <span className="text-blue-600 font-medium cursor-pointer">Cart</span>
            </Link>
            <span>&gt;</span>
            <span className="text-gray-900 font-semibold">Shipping</span>
            <span>&gt;</span>
            <span>Payment</span>
          </nav>

          <h2 className="text-2xl font-bold mb-6">Shipping Address</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-semibold mb-2">First Name*</label>
              <input type="text" name='firstName' required value={formData.firstName} onChange={handleInputChange} placeholder="Enter First Name" className="w-full p-3 border rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Last Name*</label>
              <input type="text" name='lastName' required value={formData.lastName} onChange={handleInputChange} placeholder="Enter Last Name" className="w-full p-3 border rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Email*</label>
              <input type="email" name='email' required value={formData.email} onChange={handleInputChange} placeholder="user123@gmail.com" className="w-full p-3 border rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Phone number*</label>
              <div className="flex border rounded-lg bg-gray-50 overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 transition-all">
                <select name="country" value={formData.country} onChange={handleInputChange} className="bg-gray-100 p-3 border-r outline-none text-sm cursor-pointer font-medium text-gray-700 hover:bg-gray-200">
                  {Object.keys(countryData).map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <input type="text" name="countrycode" value={formData.countrycode} readOnly className="w-16 p-3 bg-transparent text-gray-500 border-r text-center outline-none text-sm" />
                <input type="text" name="phone" required value={formData.phone} onChange={handleInputChange} placeholder="300000000" className="flex-1 p-3 bg-transparent outline-none placeholder:text-gray-400" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4 md:col-span-2">
              <div className="col-span-1">
                <label className="block text-sm font-semibold mb-2">City*</label>
                <input type="text" required name='city' value={formData.city} onChange={handleInputChange} placeholder="Bahawalpur" className="w-full p-3 border rounded-lg bg-gray-50 outline-none" />
              </div>
              <div className="col-span-1">
                <label className="block text-sm font-semibold mb-2">State*</label>
                <input type="text" name='state' required value={formData.state} onChange={handleInputChange} placeholder="Punjab" className="w-full p-3 border rounded-lg bg-gray-50 outline-none" />
              </div>
              <div className="col-span-1">
                <label className="block text-sm font-semibold mb-2">Zip Code*</label>
                <input type="text" name='zipcode' required value={formData.zipcode} onChange={handleInputChange} placeholder="1243536" className="w-full p-3 border rounded-lg bg-gray-50 outline-none" />
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold mb-2">Full Address*</label>
              <textarea name='address' required value={formData.address} onChange={handleInputChange} placeholder="House No, Street Name, Area..." rows="3" className="w-full p-3 border rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"></textarea>
            </div>
          </div>

          <h2 className="text-xl font-bold mb-4">Shipping Method</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label onClick={() => setFormData(prev => ({ ...prev, shipping: "free" }))} className={`flex items-center justify-between p-4 border-2 rounded-xl cursor-pointer transition-all ${formData.shipping === "free" ? "border-black bg-gray-50" : "border-gray-200 hover:border-black"}`}>
              <div className="flex items-center">
                <input type="radio" checked={formData.shipping === "free"} readOnly className="w-4 h-4 text-black" />
                <div className="ml-3">
                  <p className="font-bold">Free Shipping</p>
                  <p className="text-sm text-gray-500">7-20 Days</p>
                </div>
              </div>
              <span className="font-bold">$0</span>
            </label>
            <label onClick={() => setFormData(prev => ({ ...prev, shipping: "express" }))} className={`flex items-center justify-between p-4 border-2 rounded-xl cursor-pointer transition-all ${formData.shipping === "express" ? "border-black bg-gray-50" : "border-gray-200 hover:border-black"}`}>
              <div className="flex items-center">
                <input type="radio" checked={formData.shipping === "express"} readOnly className="w-4 h-4 text-black" />
                <div className="ml-3">
                  <p className="font-bold">Express Shipping</p>
                  <p className="text-sm text-gray-500">1-3 Days</p>
                </div>
              </div>
              <span className="font-bold">$9</span>
            </label>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-fit">
          <h2 className="text-xl font-bold mb-6">Your Cart ({cartItems.length})</h2>
          <div className="space-y-4 mb-6 max-h-[300px] overflow-y-auto">
            {cartItems.length === 0 ? (
              <p className="text-gray-500 text-sm">Your cart is empty</p>
            ) : (
              cartItems.map((item) => (
                <div key={item.cartId} className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden">
                      <img src={item.image} className="object-cover w-full h-full" alt={item.title} />
                    </div>
                    <span className="absolute -top-2 -right-2 bg-black text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">{item.qty}</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold">{item.title}</p>
                    <p className="text-xs text-gray-500">{item.size} / {item.color}</p>
                  </div>
                  <p className="font-bold">${(Number(item.price) * Number(item.qty)).toFixed(2)}</p>
                </div>
              ))
            )}
          </div>
          <div className="space-y-2 text-sm border-b pb-4 mb-4">
            <div className="flex justify-between text-gray-600"><span>Subtotal</span><span className="font-bold text-gray-900">${subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between text-gray-600"><span>Shipping</span><span className="font-bold text-gray-900">${shippingCharge.toFixed(2)}</span></div>
          </div>
          <div className="flex justify-between items-center mb-6">
            <span className="text-lg font-bold">Total</span>
            <span className="text-2xl font-black">${total.toFixed(2)}</span>
          </div>
          <button onClick={handleContinue} type="button" disabled={cartItems.length === 0} className="w-full bg-black text-white py-4 rounded-xl font-bold hover:bg-gray-800 transition shadow-lg active:scale-95 disabled:bg-gray-300">
            Continue to Payment
          </button>
        </div>
      </div>
    </div>
  );
};

export default Checkout;