





import React, { useState, useEffect, useRef } from "react";
import { ShoppingCart, Search, Menu, CircleUserRound, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { db } from "../firebase";
import { collection, getDocs, doc, onSnapshot } from "firebase/firestore";

const Navbar = () => {
  const cartCount = useSelector((state) => state.cart.cartCount);
  const user = useSelector((state) => state.user.user);
  
  
  const [navSettings, setNavSettings] = useState(null); 
  
  const [isOpen, setIsOpen] = useState(false);
  const [showBanner, setShowBanner] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const searchRef = useRef(null);
  const navigate = useNavigate();

 
  useEffect(() => {
    const unsubNav = onSnapshot(doc(db, "site_content", "navbar"), (snap) => {
      if (snap.exists()) {
        setNavSettings(snap.data());
      }
    });
    return () => unsubNav();
  }, []);


  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "products"));
        const data = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setAllProducts(data);
      } catch (err) {
        console.error("Fetch Error:", err);
      }
    };
    fetchProducts();
  }, []);

  
  useEffect(() => {
    const handleClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "auto";
    return () => { document.body.style.overflow = "auto"; };
  }, [isOpen]);

  const handleSearch = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (val.trim().length > 0) {
      const filtered = allProducts.filter((p) => {
        const pTitle = (p.title || "").toLowerCase();
        const pCat = (p.category || "").toLowerCase();
        return pTitle.includes(val.toLowerCase()) || pCat.includes(val.toLowerCase());
      });
      setSearchResults(filtered.slice(0, 5));
      setShowDropdown(true);
    } else {
      setShowDropdown(false);
    }
  };

  return (
    <>
      <div className={`bg-black text-white text-xs md:text-sm h-10 md:h-12 flex items-center justify-center relative z-[60] transition-all duration-300 ${showBanner ? "max-h-12 opacity-100" : "max-h-0 opacity-0 overflow-hidden"}`}>
        <span>Sign up and get 20% off. <Link to="/signup" className="font-bold underline ml-1">Sign Up Now</Link></span>
        <span onClick={() => setShowBanner(false)} className="absolute right-4 cursor-pointer"><X size={18} /></span>
      </div>

      <nav className="bg-white sticky top-0 z-50 border-b border-gray-100 py-4 md:py-6">
        <div className="container mx-auto px-4 md:px-10 flex items-center justify-between gap-4">
          
          <div className="flex items-center gap-4">
            <button className="md:hidden" onClick={() => setIsOpen(!isOpen)}><Menu /></button>
            
      
            <h1 className="font-bold text-2xl md:text-3xl tracking-tighter uppercase italic">
              <Link to="/">
                {navSettings?.logoUrl ? (
                  <img src={navSettings.logoUrl} alt="Logo" className="h-6 md:h-8 object-contain" />
                ) : (
                  "SHOP.CO"
                )}
              </Link>
            </h1>
          </div>


          <div className="hidden md:flex gap-6 text-base font-medium text-gray-700">
            {navSettings?.links?.map((link, i) => (
              <Link key={i} to={link.path} className="hover:text-black uppercase text-sm tracking-tight font-bold">
                {link.label}
              </Link>
            )) || (
              <>
                <Link to="/shop" className="hover:text-black">Shop</Link>
                <Link to="/on-sale" className="hover:text-black">On Sale</Link>
              </>
            )}
          </div>


          <div className="hidden md:flex flex-1 relative max-w-lg" ref={searchRef}>
            <div className="flex w-full bg-[#F0F0F0] rounded-full px-5 py-3 items-center gap-3">
              <Search className="text-gray-400" size={20} />
              <input type="text" value={searchQuery} onChange={handleSearch} onFocus={() => searchQuery && setShowDropdown(true)} placeholder="Search products..." className="bg-transparent outline-none w-full text-sm font-medium" />
            </div>
            {showDropdown && (
              <div className="absolute top-full left-0 w-full mt-2 bg-white border border-gray-200 shadow-2xl rounded-2xl overflow-hidden z-[100]">
                {searchResults.map((p) => (
                  <Link key={p.id} to={`/productpages/${p.id}`} onClick={() => setShowDropdown(false)} className="flex items-center gap-4 p-4 hover:bg-gray-50 border-b last:border-0">
                    <img src={p.image} className="w-12 h-12 object-cover rounded-lg" />
                    <div className="flex-1 truncate text-sm font-bold uppercase">{p.title}</div>
                    <div className="font-black">${p.price}</div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            <Search className="md:hidden cursor-pointer" />
            <div className="relative cursor-pointer" onClick={() => navigate('/cart')}>
              <ShoppingCart size={24} />
              {cartCount > 0 && <span className="absolute -top-2 -right-2 bg-black text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">{cartCount}</span>}
            </div>
            <div onClick={() => user ? navigate("/account") : navigate("/login")} className="w-9 h-9 rounded-full overflow-hidden border border-gray-200 flex items-center justify-center cursor-pointer">
              {user?.photoURL ? <img src={user.photoURL} alt="User" className="w-full h-full object-cover" /> : <CircleUserRound size={24} />}
            </div>
          </div>
        </div>
      </nav>

      <div className={`fixed inset-0 z-[1000] ${isOpen ? "visible" : "invisible"}`}>
        <div onClick={() => setIsOpen(false)} className={`absolute inset-0 bg-black/40 transition-opacity ${isOpen ? "opacity-100" : "opacity-0"}`} />
        <div className={`absolute top-0 left-0 h-full w-[85%] max-w-sm bg-white shadow-2xl transform transition-transform ${isOpen ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="flex items-center justify-between px-6 py-6 border-b">
            <h2 className="text-xl font-black uppercase italic tracking-tighter">
              {navSettings?.logoUrl ? <img src={navSettings.logoUrl} className="h-5" /> : "SHOP.CO"}
            </h2>
            <X onClick={() => setIsOpen(false)} />
          </div>
          <div className="p-6 flex flex-col gap-6">
            {navSettings?.links?.map((link, i) => (
              <Link key={i} onClick={() => setIsOpen(false)} to={link.path} className="text-xl font-black uppercase italic tracking-tighter border-b border-gray-50 pb-2">
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;