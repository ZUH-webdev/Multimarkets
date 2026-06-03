import React, { useState, useEffect } from 'react';
import {
  User, Package, MapPin, CreditCard,
  Settings, LogOut, ChevronRight, Edit2, Save, Plus, Trash2
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { auth, db } from '../../firebase';
import { doc, getDoc, updateDoc, setDoc, onSnapshot, collection, query, where, getDocs } from 'firebase/firestore';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { useDispatch } from 'react-redux';
import Orders from '../../pages/FooterPages/Orders';

const Account = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [userPayments, setUserPayments] = useState([]);
  const [checkoutAddress, setCheckoutAddress] = useState(null); // Latest Order Address

  const [siteSettings, setSiteSettings] = useState({
    profileHeading: 'Personal Information',
  });

  const [userData, setUserData] = useState({
    name: '', email: '', phone: '', photoURL: '', uid: '', joinDate: ''
  });

  // Fetch Site Settings
  useEffect(() => {
    const unsubSettings = onSnapshot(doc(db, "site_content", "account"), (snap) => {
      if (snap.exists()) setSiteSettings(snap.data());
    });
    return () => unsubSettings();
  }, []);

  // --- Fetch Payments & Latest Shipping Address from Orders ---
  async function fetchPaymentsAndAddress(uid) {
    try {
      // Simple query (ziyada stable hai index issues ke baghair)
      const q = query(
        collection(db, "orders"), 
        where("userId", "==", uid)
      );
      
      const querySnapshot = await getDocs(q);
      const orders = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      // Sort manually in JS to avoid Firebase Index requirements
      const sortedOrders = orders.sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds);

      setUserPayments(sortedOrders);

      if (sortedOrders.length > 0) {
        const latestOrder = sortedOrders[0];
        // Dono paths check karein jo aapke checkout form mein ho sakte hain
        const addr = latestOrder.customerDetails || latestOrder.shippingAddress;
        setCheckoutAddress(addr);
        console.log("Found Address:", addr); // Debugging ke liye
      }
    } catch {
      console.log("Error fetching data");
    }
  }

  // Auth and User Data
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);
        let dataToSet = {
          uid: user.uid,
          name: user.displayName || 'User',
          email: user.email || '',
          photoURL: user.photoURL || '',
          phone: '',
          joinDate: new Date().toLocaleDateString()
        };
        if (docSnap.exists()) {
          dataToSet = { ...dataToSet, ...docSnap.data() };
        } else {
          await setDoc(docRef, dataToSet);
        }
        setUserData(dataToSet);
        
        // Fetch logic for Orders and Address from checkout
        fetchPaymentsAndAddress(user.uid);
      } else {
        navigate("/login");
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [navigate]);
  const handleLogout = async () => {
    if(window.confirm("Are you sure?")) {
        try {
          await signOut(auth);
          dispatch({ type: 'LOGOUT' });
          navigate('/login');
        } catch {
          alert("Error logging out.");
        }
    }
  };

  const handleUpdate = async () => {
    try {
      const userRef = doc(db, "users", userData.uid);
      await updateDoc(userRef, { 
        name: userData.name, 
        phone: userData.phone
      });
      setIsEditing(false);
      alert("Profile Updated!");
    } catch {
      alert("Error updating profile.");
    }
  };

  if (loading) return <div className="h-screen flex items-center justify-center font-black italic text-xl animate-pulse">LOADING ACCOUNT...</div>;

  const menuItems = [
    { id: 'profile', label: 'My Profile', icon: <User size={20} /> },
    { id: 'orders', label: 'My Orders', icon: <Package size={20} /> },
    { id: 'addresses', label: 'Addresses', icon: <MapPin size={20} /> },
    { id: 'payments', label: 'Payments', icon: <CreditCard size={20} /> },
    { id: 'settings', label: 'Settings', icon: <Settings size={20} /> },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="flex justify-between items-center mb-10 pb-4 border-b">
              <h3 className="text-2xl font-black italic uppercase tracking-tighter">
                {siteSettings.profileHeading}
              </h3>
              <button
                onClick={() => isEditing ? handleUpdate() : setIsEditing(true)}
                className="flex items-center gap-2 text-xs font-black uppercase border-2 border-black px-6 py-2.5 rounded-full hover:bg-black hover:text-white transition-all"
              >
                {isEditing ? <><Save size={14}/> Save Changes</> : <><Edit2 size={14}/> Edit Profile</>}
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Full Name</p>
                {isEditing ? (
                  <input className="w-full bg-gray-50 p-3 rounded-xl border focus:border-black font-bold outline-none" value={userData.name} onChange={(e) => setUserData({...userData, name: e.target.value})} />
                ) : (
                  <p className="font-bold text-gray-900 text-lg">{userData.name}</p>
                )}
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Email Address</p>
                <p className="font-bold text-gray-500 text-lg">{userData.email}</p>
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Phone Number</p>
                {isEditing ? (
                  <input className="w-full bg-gray-50 p-3 rounded-xl border focus:border-black font-bold outline-none" value={userData.phone} onChange={(e) => setUserData({...userData, phone: e.target.value})} />
                ) : (
                  <p className="font-bold text-gray-900 text-lg">{userData.phone || "Not set"}</p>
                )}
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Joined On</p>
                <p className="font-bold text-gray-900 text-lg">{userData.joinDate || "N/A"}</p>
              </div>
            </div>
          </div>
        );

      case 'orders':
        return <Orders />;

      case 'addresses':
        return (
          <div className="animate-in fade-in duration-500">
            <h3 className="text-2xl font-black italic uppercase mb-8">Shipping Address</h3>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Last used address from checkout</p>
            {checkoutAddress ? (
              <div className="bg-white p-6 rounded-[32px] border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                <div className="flex justify-between items-start mb-4">
                   <h4 className="font-black uppercase italic">{checkoutAddress.firstName} {checkoutAddress.lastName}</h4>
                   <MapPin size={20} className="text-black" />
                </div>
                <p className="font-bold text-gray-600 leading-relaxed">
                  {checkoutAddress.address}<br />
                  {checkoutAddress.city}, {checkoutAddress.phone}
                </p>
                <div className="mt-4 pt-4 border-t border-gray-100">
                    <span className="text-[9px] font-black bg-green-100 text-green-600 px-2 py-1 rounded uppercase">Verified from Last Order</span>
                </div>
              </div>
            ) : (
              <div className="text-center py-20 bg-gray-50 rounded-[32px] border-2 border-dashed border-gray-200">
                <p className="font-bold text-gray-400 italic">No address found. Your address will appear here after your first order.</p>
              </div>
            )}
          </div>
        );

      case 'payments':
        return (
          <div className="animate-in fade-in duration-500">
            <h3 className="text-2xl font-black italic uppercase mb-8">Payment History</h3>
            {userPayments.length > 0 ? (
              <div className="space-y-4">
                {userPayments.map((pay) => (
                  <div key={pay.id} className="flex justify-between items-center p-5 bg-gray-50 rounded-2xl border hover:border-black transition-all">
                    <div>
                      <p className="font-black text-sm uppercase">Order #{pay.id.slice(-6)}</p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase">{pay.createdAt?.toDate().toLocaleDateString() || "Recent"}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-black text-lg italic">Rs. {pay.totalAmount}</p>
                      <p className="text-[10px] font-black text-green-500 uppercase">{pay.paymentMethod || 'COD'}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 opacity-30 font-black italic text-xl uppercase">No history found</div>
            )}
          </div>
        );

      case 'settings':
        return (
          <div className="animate-in fade-in duration-500">
            <h3 className="text-2xl font-black italic uppercase mb-8">Account Settings</h3>
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                <div>
                  <p className="font-bold text-sm">Email Notifications</p>
                  <p className="text-xs text-gray-400">Receive updates about your orders</p>
                </div>
                <input type="checkbox" className="w-5 h-5 accent-black" defaultChecked />
              </div>
              <div className="p-4 border-2 border-red-100 rounded-2xl bg-red-50/30">
                <p className="font-bold text-red-500 text-sm">Danger Zone</p>
                <p className="text-[10px] text-red-400 mb-3 font-bold uppercase">This action cannot be undone</p>
                <button className="text-xs font-black bg-red-500 text-white px-6 py-2 rounded-full hover:bg-red-600 transition-colors shadow-sm">
                  DELETE ACCOUNT
                </button>
              </div>
            </div>
          </div>
        );

      default: return null;
    }
  };

  return (
    <div className="bg-[#F2F0F1] min-h-screen pt-24 pb-20 font-sans">
      <div className="container mx-auto px-4 md:px-10">
        <nav className="flex items-center gap-2 text-gray-400 text-xs mb-8 uppercase tracking-widest font-bold">
          <Link to="/" className="hover:text-black">Home</Link>
          <ChevronRight size={14} />
          <span className="text-black">My Account</span>
        </nav>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <aside className="w-full lg:w-1/4">
            <div className="bg-white rounded-[32px] p-6 shadow-sm border border-gray-100">
              <div className="flex items-center gap-4 mb-8 pb-6 border-b">
                <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center overflow-hidden border-2 border-gray-100">
                  {userData.photoURL ? (
                    <img src={userData.photoURL} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-white text-xl font-bold uppercase">{userData.name?.charAt(0)}</span>
                  )}
                </div>
                <div>
                  <h2 className="font-bold text-lg truncate w-32">{userData.name}</h2>
                  <p className="text-gray-400 text-[10px] font-bold uppercase tracking-wider">Verified Member</p>
                </div>
              </div>

              <nav className="space-y-1">
                {menuItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => { setActiveTab(item.id); setIsEditing(false); }}
                    className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all font-bold text-[13px] ${
                      activeTab === item.id ? 'bg-black text-white' : 'text-gray-500 hover:bg-gray-50'
                    }`}
                  >
                    {item.icon} {item.label}
                  </button>
                ))}
                <button onClick={handleLogout} className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 font-bold text-[13px] mt-4">
                  <LogOut size={20} /> Logout
                </button>
              </nav>
            </div>
          </aside>

          {/* Content */}
          <main className="flex-1">
            <div className="bg-white rounded-[32px] p-8 md:p-10 shadow-sm min-h-[550px] border border-gray-100">
              {renderTabContent()}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default Account;