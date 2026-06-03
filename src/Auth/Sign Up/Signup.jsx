import React, { useState } from "react";
import { auth, db } from "../../firebase";
import { 
  createUserWithEmailAndPassword, 
  GoogleAuthProvider, 
  signInWithPopup 
} from "firebase/auth";
import { setDoc, doc, getDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";

const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleGoogleSignup = async () => {
    const provider = new GoogleAuthProvider();
    try {
      setLoading(true);
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const userRef = doc(db, "users", user.uid);
      const userDoc = await getDoc(userRef);

      const existingData = userDoc.exists() ? userDoc.data() : {};
      const userData = {
        uid: user.uid,
        name: existingData.name || user.displayName || "User",
        email: existingData.email || user.email || "",
        photoURL: existingData.photoURL || user.photoURL || "",
        role: existingData.role || "user",
        createdAt: existingData.createdAt || new Date()
      };

      await setDoc(userRef, userData, { merge: true });

      dispatch({ type: "SET_USER", payload: userData });
      navigate("/");
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await createUserWithEmailAndPassword(auth, email, password);
      const user = res.user;

      const userData = {
        uid: user.uid,
        name,
        email,
        photoURL: "", 
        role: "user",
        createdAt: new Date()
      };

      await setDoc(doc(db, "users", user.uid), userData);
      dispatch({ type: "SET_USER", payload: userData });
      
      alert("Account Created Successfully!");
      navigate("/");
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-full bg-[#F3F4F6] flex items-center justify-center p-4 font-sans overflow-hidden">
      
      <div className="bg-white w-full max-w-[420px] p-8 md:p-10 rounded-[2.5rem] shadow-sm border border-gray-100 relative">
        
       
        <button 
          onClick={() => navigate("/")}
          className="absolute top-7 left-7 p-2 hover:bg-gray-100 rounded-full transition-all group"
          title="Go to Home"
        >
          <svg 
            width="20" 
            height="20" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2.5" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            className="text-gray-400 group-hover:text-black"
          >
            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
            <polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
        </button>

        <h1 className="text-3xl font-black text-center tracking-tighter mb-1 italic uppercase">SHOP.CO</h1>
        <p className="text-gray-400 text-center font-bold text-[10px] uppercase tracking-widest mb-6">Create your account</p>
        
        <button 
          type="button"
          onClick={handleGoogleSignup}
          className="w-full flex items-center justify-center gap-3 py-3 border border-gray-200 rounded-2xl mb-5 hover:bg-gray-50 transition-all font-bold text-[13px] text-gray-700 shadow-sm"
        >
          <svg width="18" height="18" viewBox="0 0 18 18">
            <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4"/>
            <path d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853"/>
            <path d="M3.964 10.71a5.41 5.41 0 0 1 0-3.42V4.958H.957a8.997 8.997 0 0 0 0 8.084l3.007-2.332z" fill="#FBBC05"/>
            <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
          </svg>
          Sign up with Google
        </button>

        <div className="relative mb-5">
          <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-gray-100"></span></div>
          <div className="relative flex justify-center text-[9px] uppercase">
            <span className="bg-white px-2 text-gray-400 font-bold tracking-widest">Or use email</span>
          </div>
        </div>

        <form onSubmit={handleSignup} className="space-y-3">
          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase text-gray-400 ml-4 tracking-wider">Full Name</label>
            <input 
              type="text" className="w-full bg-gray-50 border-none rounded-xl p-3.5 text-sm outline-none focus:ring-1 focus:ring-black transition-all"
              placeholder="John Doe" value={name} onChange={(e) => setName(e.target.value)} required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase text-gray-400 ml-4 tracking-wider">Email Address</label>
            <input 
              type="email" className="w-full bg-gray-50 border-none rounded-xl p-3.5 text-sm outline-none focus:ring-1 focus:ring-black transition-all"
              placeholder="name@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase text-gray-400 ml-4 tracking-wider">Password</label>
            <input 
              type="password" className="w-full bg-gray-50 border-none rounded-xl p-3.5 text-sm outline-none focus:ring-1 focus:ring-black transition-all"
              placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required
            />
          </div>

          <button 
            disabled={loading}
            className="w-full py-4 bg-black text-white rounded-2xl font-bold text-sm shadow-lg mt-4 active:scale-95 transition-all disabled:bg-gray-400"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="text-center mt-6 text-xs font-bold text-gray-400">
          Already a member? <span onClick={() => navigate('/login')} className="text-black underline cursor-pointer">Login Now</span>
        </p>
      </div>
    </div>
  );
};

export default Signup;