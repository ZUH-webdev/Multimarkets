import React, { useState, useEffect } from "react";
import { db, doc, onSnapshot, setDoc } from "../../../firebase";
import { Save, Plus, Trash2, Upload, Link as LinkIcon, Edit3 } from "lucide-react";

const NavbarEditor = () => {
  const [navData, setNavData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, "site_content", "navbar"), (snap) => {
      if (snap.exists()) {
        setNavData(snap.data());
      } else {
   
        setNavData({
          logoUrl: "",
          links: [
            { label: "Shop", path: "/shop" },
            { label: "On Sale", path: "/sale" },
            { label: "New Arrivals", path: "/new" }
          ]
        });
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "unsigned_preset"); 

    try {
      const res = await fetch("https://api.cloudinary.com/v1_1/dkjz9brjc/image/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.secure_url) {
        setNavData({ ...navData, logoUrl: data.secure_url });
      }
    } catch {
      alert("Logo upload failed!");
    } finally {
      setUploading(false);
    }
  };

  const addNavLink = () => {
    setNavData({
      ...navData,
      links: [...navData.links, { label: "NEW LINK", path: "/" }]
    });
  };

  const updateNavLink = (index, field, val) => {
    const newLinks = [...navData.links];
    newLinks[index][field] = val;
    setNavData({ ...navData, links: newLinks });
  };

  const deleteNavLink = (index) => {
    const newLinks = navData.links.filter((_, i) => i !== index);
    setNavData({ ...navData, links: newLinks });
  };

  const saveNavbar = async () => {
    try {
      await setDoc(doc(db, "site_content", "navbar"), navData, { merge: true });
      alert("Header Updated Successfully! 💎");
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  if (loading || !navData) return <div className="p-10 font-black italic uppercase text-gray-400 animate-pulse text-center">Loading Navbar...</div>;

  return (
    <div className="animate-in fade-in duration-700 max-w-5xl mx-auto pb-20">
      
    
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6 px-4">
        <div>
          <h2 className="text-6xl font-black text-gray-900 tracking-tighter italic uppercase leading-none">Header Editor</h2>
          <p className="text-gray-400 font-bold text-[10px] uppercase tracking-[0.4em] mt-3 ml-1">Dynamic Logo & Navigation Menu</p>
        </div>
        <button onClick={saveNavbar} className="bg-black text-white px-10 py-5 rounded-[2rem] font-black text-xs uppercase tracking-widest shadow-2xl hover:scale-105 transition-all active:scale-95">
          <Save size={18} /> Update Header
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 px-4">
        
        <div className="lg:col-span-4">
          <div className="bg-white p-10 rounded-[3.5rem] border border-gray-100 shadow-sm text-center sticky top-10">
            <h3 className="text-[10px] font-black uppercase text-gray-400 mb-8 italic tracking-widest">Website Logo</h3>
            <div className="w-32 h-32 bg-gray-50 rounded-[2.5rem] mx-auto mb-8 flex items-center justify-center overflow-hidden border border-gray-100 p-4">
              {navData.logoUrl ? (
                <img src={navData.logoUrl} className="w-full h-full object-contain" alt="logo" />
              ) : (
                <div className="text-[9px] font-black text-gray-300 uppercase italic">No Logo</div>
              )}
            </div>
            <label className="inline-flex items-center gap-2 bg-gray-900 text-white px-8 py-3 rounded-2xl text-[10px] font-black uppercase cursor-pointer hover:bg-black transition-all shadow-lg">
              {uploading ? "Uploading..." : <><Upload size={14}/> Change Logo</>}
              <input type="file" className="hidden" onChange={handleLogoUpload} accept="image/*" />
            </label>
          </div>
        </div>

    
        <div className="lg:col-span-8">
          <div className="bg-white p-10 rounded-[3.5rem] border border-gray-100 shadow-sm">
            <div className="flex justify-between items-center mb-8 px-2">
              <h3 className="text-[10px] font-black uppercase text-gray-400 italic tracking-widest flex items-center gap-2">
                <Edit3 size={14}/> Navigation Menu
              </h3>
              <button 
                onClick={addNavLink}
                className="w-10 h-10 bg-black text-white rounded-full flex items-center justify-center hover:scale-110 transition-all shadow-xl"
              >
                <Plus size={20} />
              </button>
            </div>

            <div className="space-y-4">
              {navData.links.map((link, idx) => (
                <div key={idx} className="flex flex-col md:flex-row gap-4 items-center bg-gray-50 p-4 rounded-3xl border border-transparent hover:border-gray-200 transition-all group">
                  <div className="w-full md:w-1/2">
                    <label className="text-[8px] font-black text-gray-300 ml-2 mb-1 block uppercase tracking-widest">Menu Label</label>
                    <input 
                      className="w-full bg-white border-none rounded-xl p-3 text-[11px] font-black uppercase italic outline-none shadow-sm focus:ring-1 focus:ring-black" 
                      placeholder="e.g. SHOP"
                      value={link.label} 
                      onChange={(e) => updateNavLink(idx, "label", e.target.value)} 
                    />
                  </div>
                  <div className="w-full md:w-1/2 relative">
                    <label className="text-[8px] font-black text-gray-300 ml-2 mb-1 block uppercase tracking-widest">Path (URL)</label>
                    <div className="flex items-center gap-2 bg-white px-3 py-3 rounded-xl shadow-sm border border-transparent focus-within:ring-1 focus-within:ring-black">
                      <LinkIcon size={12} className="text-gray-300" />
                      <input 
                        className="w-full bg-transparent border-none text-[10px] font-bold text-gray-500 outline-none" 
                        placeholder="/shop"
                        value={link.path} 
                        onChange={(e) => updateNavLink(idx, "path", e.target.value)} 
                      />
                    </div>
                  </div>
                  <button 
                    onClick={() => deleteNavLink(idx)}
                    className="md:mt-5 p-3 text-red-200 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
              
              {navData.links.length === 0 && (
                <div className="text-center py-20 border-2 border-dashed border-gray-100 rounded-[3rem] text-gray-300 font-black italic uppercase text-[10px]">
                  Menu is empty. Add links to show on website.
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default NavbarEditor;