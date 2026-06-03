import React, { useState, useEffect } from 'react';
import { db,storage } from '../../../firebase';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

import {
  Save, Layout, Truck, Briefcase, Info, Image as ImageIcon,
  ShieldCheck, FileText, Star, BookOpen, Settings, ShoppingBag,
  Zap, Heart, HelpCircle, CreditCard, Box, MapPin, Search, Plus, Trash2,
  Terminal, User,Youtube ,Package,AlertCircle,
} from 'lucide-react';

const PageContentEditor = () => {
  const [pageId, setPageId] = useState('about');
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState({featureList: []});

 
  const pages = [
    { id: 'about', name: 'About Us' },
    { id: 'features', name: 'Features' },
    { id: 'works', name: 'Works / Process' },
    { id: 'career', name: 'Career' },
    { id: 'support', name: 'Customer Support' },
    { id: 'delivery-details', name: 'Delivery Details' },
    { id: 'terms-conditions', name: 'Terms & Conditions' },
    { id: 'privacy-policy', name: 'Privacy Policy' },
    { id: 'account', name: 'Account Info' },
    { id: 'manage-deliveries', name: 'Manage Deliveries' },
    { id: 'orders', name: 'Orders History' },
    { id: 'payments', name: 'Payments' },
    { id: 'blog', name: 'Blog Page' },
    { id: 'ebook', name: 'E-Book / Resources' },
    { id: 'tutorials', name: 'Tutorial' },
    { id: 'playlist', name: 'Playlist' }
  ];

  useEffect(() => {
    const unsub = onSnapshot(doc(db, "site_content", pageId), (snap) => {
      if (snap.exists()) setContent(snap.data());
      else setContent({});
    });
    return () => unsub();
  }, [pageId]);
  const handleImageUpload = async (e, fieldName) => {
  const file = e.target.files[0];
  if (!file) return;

  setLoading(true); 
  try {
  
    const storageRef = ref(storage, `site_content/${pageId}/${file.name}`);
    
 
    const snapshot = await uploadBytes(storageRef, file);
   
    const downloadURL = await getDownloadURL(snapshot.ref);

  
    setContent(prev => ({ ...prev, [fieldName]: downloadURL }));
    
    alert("Image Uploaded Successfully! Ab 'Publish Changes' par click karein.");
  } catch (error) {
    console.error("Upload failed:", error);
    alert("Image Upload Failed!");
  }
  setLoading(false);
};

  const handleSave = async () => {
    setLoading(true);
    try {
      await setDoc(doc(db, "site_content", pageId), { ...content, lastUpdated: new Date() }, { merge: true });
      alert(` ${pageId.toUpperCase()} UI Updated Successfully!`);
    } catch {
      alert(" Firebase Error!");
    }
    setLoading(false);
  };


  const Label = ({ text }) => <label className="text-[10px] font-black uppercase text-gray-400 ml-1 mb-1 block">{text}</label>;
  const Input = ({ path, placeholder, type = "text" }) => (
    <input
      type={type}
      className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl font-bold text-sm focus:border-black outline-none transition-all"
      value={content[path] || ''}
      onChange={(e) => setContent({ ...content, [path]: e.target.value })}
      placeholder={placeholder}
    />
  );

const renderAboutUI = () => (
  <div className="space-y-8">
  
    <div className="bg-gray-50 p-6 rounded-[2rem] border border-gray-100">
      <div className="flex items-center gap-2 mb-4 text-blue-600 font-black text-[10px] uppercase italic">
        <ImageIcon size={14} /> Hero Section
      </div>
      <div className="grid grid-cols-1 gap-4">
        <div>
          <Label text="Hero Title" />
        
          <Input path="heroTitle" /> 
        </div>
        <div>
          <Label text="Hero Description" />
          <textarea
            className="w-full bg-white border border-gray-100 p-4 rounded-2xl font-bold text-sm focus:border-black outline-none"
            rows="3"
            value={content.description || ''}
            onChange={(e) => setContent({ ...content, description: e.target.value })}
          />
        </div>
      </div>
    </div>


    <div className="bg-gray-50 p-6 rounded-[2rem] border border-gray-100 space-y-4">
      <div className="flex items-center gap-2 mb-2 text-green-600 font-black text-[10px] uppercase italic">
        <FileText size={14} /> Our Story & Stats
      </div>
      
      <Label text="Story Title" />
      <Input path="storyTitle" />
      
      <Label text="Story Description" />
      <textarea
        className="w-full bg-white border border-gray-100 p-4 rounded-2xl font-bold text-sm focus:border-black outline-none"
        rows="4"
        value={content.storyDesc || ''}
        onChange={(e) => setContent({ ...content, storyDesc: e.target.value })}
      />

   
      <div className="bg-white p-4 rounded-2xl border border-gray-100">
        <Label text="Story Image" />
        <div className="flex flex-col md:flex-row gap-4 items-center mt-2">
          <input 
            type="file" 
            accept="image/*"
            onChange={(e) => handleImageUpload(e, "storyImage")}
            className="text-xs font-bold w-full file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-black file:text-white"
          />
       
          {content.storyImage && (
            <img 
              src={content.storyImage} 
              className="h-20 w-32 object-cover rounded-xl border border-gray-100 shadow-sm" 
              alt="Story Preview" 
            />
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-4">
        <div>
          <Label text="Brands Count" />
          <input
            className="w-full bg-white border border-gray-100 p-4 rounded-2xl font-bold text-sm outline-none"
            value={content.stats?.brands || ''}
            onChange={(e) => setContent({ ...content, stats: { ...content.stats, brands: e.target.value } })}
          />
        </div>
        <div>
          <Label text="Customers Count" />
          <input
            className="w-full bg-white border border-gray-100 p-4 rounded-2xl font-bold text-sm outline-none"
            value={content.stats?.customers || ''}
            onChange={(e) => setContent({ ...content, stats: { ...content.stats, customers: e.target.value } })}
          />
        </div>
      </div>
    </div>
  </div>
);

  const renderBlogUI = () => (
    <div className="space-y-8 animate-in fade-in duration-500">

      <div className="bg-orange-50 p-8 rounded-[2.5rem] space-y-6 border border-orange-100">
        <div className="flex items-center gap-3 text-orange-600 font-black text-[10px] uppercase italic">
          <BookOpen size={16} /> Journal Header Settings
        </div>

        <div className="space-y-2">
          <Label text="Main Blog Heading" />
          <Input path="blogHeading" placeholder="e.g., THE STYLE JOURNAL" />
        </div>

        <div className="space-y-2">
          <Label text="Blog Subtitle / Description" />
          <textarea
            className="w-full bg-white border border-orange-200 p-4 rounded-2xl font-bold text-sm outline-none focus:ring-2 ring-orange-400 transition-all"
            rows="3"
            value={content.blogSub || ''}
            onChange={(e) => setContent({ ...content, blogSub: e.target.value })}
            placeholder="Describe your blog content..."
          />
        </div>
      </div>


      <div className="bg-zinc-900 p-8 rounded-[2.5rem] space-y-6 text-black shadow-2xl">
        <div className="flex items-center gap-3 text-zinc-500 font-black text-[10px] uppercase italic">
          <Star size={16} className="text-yellow-400" /> Newsletter Section
        </div>

        <div className="space-y-2">
          <Label text="Newsletter Headline" />
          <Input path="newsletterTitle" placeholder="e.g., Never Miss a Guide" />
        </div>

        <div className="space-y-2">
          <Label text="Newsletter Body Text" />
          <Input path="newsletterDesc" placeholder="e.g., Get the latest fashion tutorials..." />
        </div>
      </div>
    </div>
  );
  const renderEbookUI = () => (
    <div className="space-y-8 animate-in fade-in duration-500">

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-yellow-50 p-6 rounded-3xl border border-yellow-100">
        <div>
          <h3 className="font-black uppercase italic tracking-tighter text-lg text-yellow-700">E-Book & Resources</h3>
          <p className="text-[10px] text-yellow-600 font-bold uppercase">Manage your lead magnet and free guides</p>
        </div>
        <div className="bg-white p-3 rounded-2xl shadow-sm">
          <BookOpen className="text-yellow-500" size={24} />
        </div>
      </div>


      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="space-y-2">
            <Label text="Ebook Main Title" />
            <Input path="ebookTitle" placeholder="e.g., The Art of Essential Style" />
          </div>

          <div className="space-y-2">
            <Label text="Download URL (PDF Link)" />
            <Input path="downloadUrl" placeholder="https://example.com/guide.pdf" />
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <Label text="Cover Background Image URL" />
            <Input path="coverImg" placeholder="https://images.unsplash.com/..." />
          </div>

          <div className="space-y-2">
            <Label text="Badge Text (Yellow Tag)" />
            <Input path="badge" placeholder="e.g., EXCLUSIVE RELEASE" />
          </div>
        </div>
      </div>

  
      <div className="space-y-2">
        <Label text="Ebook Short Description" />
        <textarea
          className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl font-bold text-sm outline-none focus:ring-2 ring-black transition-all"
          rows="3"
          value={content.ebookDesc || ''}
          onChange={(e) => setContent({ ...content, ebookDesc: e.target.value })}
          placeholder="Briefly describe what's inside the ebook..."
        />
      </div>
    </div>
  );

  const renderDeliveryUI = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-blue-50 p-6 rounded-[2.5rem] border border-blue-100">
        <div className="text-blue-600 font-black text-[10px] uppercase italic mb-4 flex items-center gap-2">
          <Truck size={14} /> 01. Shipping Costs
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div><Label text="Standard Cost" /><Input path="stdCost" placeholder="Free" /></div>
          <div><Label text="Express Cost" /><Input path="expCost" placeholder="$15.00" /></div>
          <div><Label text="Intl. Cost" /><Input path="intlCost" placeholder="$25.00" /></div>
        </div>
      </div>

      <div className="bg-gray-50 p-6 rounded-[2.5rem] border border-gray-100">
        <div className="text-black font-black text-[10px] uppercase italic mb-4">02. Header & Tracking</div>
        <div className="space-y-4">
          <div><Label text="Hero Title" /><Input path="heroTitle" placeholder="Fast. Reliable. To Your Door." /></div>
          <div><Label text="Tracking Instructions" /><Input path="trackText" placeholder="Enter your 12-digit number..." /></div>
        </div>
      </div>

      <div className="bg-yellow-50 p-6 rounded-[2.5rem] border border-yellow-100">
        <div className="text-yellow-700 font-black text-[10px] uppercase italic mb-4 flex items-center gap-2">
          <Info size={14} /> 03. Important Policy Note
        </div>
        <textarea
          className="w-full bg-white border border-yellow-200 p-6 rounded-[2rem] text-sm leading-relaxed outline-none focus:ring-2 ring-yellow-400"
          rows="6"
          value={content.info || ''}
          onChange={(e) => setContent({ ...content, info: e.target.value })}
          placeholder="Enter fine print, customs duties info, etc."
        />
      </div>
    </div>
  );

  const renderCareersUI = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
   
      <div className="bg-yellow-50 p-8 rounded-[2.5rem] border border-yellow-200 shadow-sm">
        <div className="flex items-center gap-3 text-yellow-700 font-black text-[10px] uppercase italic mb-6">
          <Layout size={16} /> 01. Career Hero Section
        </div>
        <div className="space-y-4">
          <div>
            <Label text="Hero Main Heading (Use \n for new line)" />
            <textarea
              className="w-full bg-white border border-yellow-100 p-4 rounded-2xl font-bold text-sm outline-none focus:border-yellow-400"
              rows="3"
              value={content.heroH1 || ''}
              onChange={(e) => setContent({ ...content, heroH1: e.target.value })}
              placeholder="SHAPE THE FUTURE OF FASHION"
            />
          </div>
          <div>
            <Label text="Hero Description Text" />
            <textarea
              className="w-full bg-white border border-yellow-100 p-4 rounded-2xl font-bold text-sm outline-none focus:border-yellow-400"
              rows="2"
              value={content.heroDesc || ''}
              onChange={(e) => setContent({ ...content, heroDesc: e.target.value })}
            />
          </div>
        </div>
      </div>


      <div className="bg-blue-50 p-8 rounded-[2.5rem] border border-blue-100 shadow-sm">
        <div className="flex items-center gap-3 text-blue-700 font-black text-[10px] uppercase italic mb-6">
          <Star size={16} /> 02. Culture & Values Text
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div><Label text="Section Title" /><Input path="valuesTitle" placeholder="Why Work With Us?" /></div>
          <div><Label text="Team Image URL" /><Input path="teamImg" placeholder="https://unsplash.com/..." /></div>
        </div>
        <div className="mt-4 p-4 bg-white rounded-2xl border border-blue-50">
          <p className="text-[9px] font-bold text-blue-400 uppercase mb-3 text-center tracking-widest">Values Content</p>
          <div className="grid grid-cols-1 gap-3">
            <Input path="val1" placeholder="Value 1: Growth Mindset..." />
            <Input path="val2" placeholder="Value 2: Global Impact..." />
            <Input path="val3" placeholder="Value 3: Wellness First..." />
          </div>
        </div>
      </div>


      <div className="bg-gray-900 p-8 rounded-[2.5rem] border border-black shadow-xl text-black">
        <div className="flex items-center gap-3 text-gray-400 font-black text-[10px] uppercase italic mb-6">
          <HelpCircle size={16} /> 03. Footer Application Section
        </div>
        <div className="space-y-4">
          <div>
            <Label text="No Role Found Title" />
            <Input path="noRoleTitle" placeholder="Don't see your role?" />
          </div>
          <div>
            <Label text="No Role Description" />
            <textarea
              className="w-full bg-white/10 border border-white/10 p-4 rounded-2xl font-bold text-sm outline-none focus:border-white text-white"
              rows="3"
              value={content.noRoleDesc || ''}
              onChange={(e) => setContent({ ...content, noRoleDesc: e.target.value })}
              placeholder="We are always looking for talent..."
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label text="Application Email" />
              <div className="relative">
                <Input path="applyEmail" placeholder="career@shop.co" />
              </div>
            </div>
            <div>
              <Label text="Recruitment Tagline" />
              <Input path="applyTagline" placeholder="Join our Rebel Team" />
            </div>
          </div>
        </div>
      </div>


      <div className="flex items-center gap-3 p-4 bg-orange-50 rounded-2xl border border-orange-100 text-orange-700">
        <Info size={18} />
        <p className="text-[10px] font-bold uppercase tracking-wider">
          Note: Individual job listings are managed in the "Open Positions" collection, not here.
        </p>
      </div>
    </div>
  );

 const renderManageDeliveriesUI = () => (
  <div className="space-y-6 animate-in fade-in duration-500">

    <div className="bg-black text-white p-8 rounded-[2.5rem] flex items-center justify-between shadow-xl">
      <div>
        <h4 className="text-xl font-black uppercase italic">Delivery Page Settings</h4>
        <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mt-1">
          Live Tracking UI Content
        </p>
      </div>
      <Truck size={32} className="opacity-20" />
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="space-y-2 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
        <Label text="Main Page Title" />
        <Input
          placeholder="e.g. Track & Manage"
          path="pageTitle" 
        />
        <p className="text-[9px] text-gray-400 font-bold uppercase italic">Headline on the tracking page</p>
      </div>

      <div className="space-y-2 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
        <Label text="Protection Plan Title" />
        <Input
          placeholder="e.g. Delivery Guard"
          path="guardTitle" 
        />
        <p className="text-[9px] text-gray-400 font-bold uppercase italic">Black sidebar card title</p>
      </div>
    </div>

  
    <div className="space-y-2 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
      <div className="flex items-center gap-2 mb-2">
        <Package size={16} className="text-yellow-500" />
        <Label text="Protection Plan Description" />
      </div>
      <textarea
        className="w-full bg-gray-50 border border-gray-200 p-5 rounded-2xl text-sm font-bold outline-none focus:border-black transition-all"
        rows="4"
        value={content.guardDesc || ''}
        onChange={(e) => setContent({ ...content, guardDesc: e.target.value })}
        placeholder="Enter protection policy details..."
      />
      <p className="text-[9px] text-gray-400 font-bold uppercase italic">Description inside the black protection card</p>
    </div>

 
    <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 flex items-center gap-3">
       <AlertCircle size={18} className="text-blue-500" />
       <p className="text-[10px] font-bold text-blue-700 uppercase">
         Changes will be saved to Firebase and updated live on the Manage Deliveries page.
       </p>
    </div>
  </div>
);

  const renderSupportUI = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
  
      <div className="bg-black p-6 rounded-[2.5rem] text-white space-y-4">
        <div className="text-[10px] font-black uppercase opacity-50">Hero & Contact Info</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          <textarea
            className="bg-white/10 p-4 rounded-2xl w-full outline-none focus:ring-2 ring-white/20,"
            placeholder="Hero Title (\n for break)"
            value={content.heroTitle || ''}
            onChange={(e) => setContent({ ...content, heroTitle: e.target.value })}
          />
          <textarea
            className="bg-white/10 p-4 rounded-2xl w-full outline-none focus:ring-2 ring-white/20"
            placeholder="Contact Title"
            value={content.contactTitle || ''}
            onChange={(e) => setContent({ ...content, contactTitle: e.target.value })}
          />
        </div>
      
      </div>

  
      <div className="bg-gray-50 p-6 rounded-[2.5rem] border border-gray-100 space-y-4">
        <div className="flex justify-between items-center">
          <div className="font-black text-[10px] uppercase">Frequently Asked Questions</div>
          <button
            onClick={() => setContent({ ...content, faqs: [...(content.faqs || []), { q: '', a: '' }] })}
            className="bg-black text-white text-[10px] px-4 py-2 rounded-full font-bold"
          >+ ADD FAQ</button>
        </div>
        <div className="space-y-3">
          {content.faqs?.map((faq, idx) => (
            <div key={idx} className="bg-white p-4 rounded-2xl border space-y-2 relative">
              <input className="w-full font-bold text-sm outline-none" placeholder="Question" value={faq.q} onChange={(e) => {
                const newFaqs = [...content.faqs];
                newFaqs[idx].q = e.target.value;
                setContent({ ...content, faqs: newFaqs });
              }} />
              <textarea className="w-full text-xs text-gray-500 outline-none" placeholder="Answer" value={faq.a} onChange={(e) => {
                const newFaqs = [...content.faqs];
                newFaqs[idx].a = e.target.value;
                setContent({ ...content, faqs: newFaqs });
              }} />
              <button onClick={() => setContent({ ...content, faqs: content.faqs.filter((_, i) => i !== idx) })} className="text-[10px] text-red-500 font-bold uppercase">Remove</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderAccountUI = () => (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="bg-black text-white p-8 rounded-[2.5rem] flex items-center justify-between shadow-xl">
        <div>
          <h4 className="text-xl font-black uppercase italic">User Dashboard Settings</h4>
          <div className="text-gray-400 text-[10px] font-bold uppercase tracking-[0.3em] mt-2 flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            Connected to Account Page
          </div>
        </div>
        <Settings size={32} className="opacity-20" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label text="Dashboard Main Heading" />
          <Input
            path="profileHeading"
            placeholder="e.g. Personal Information"
            value={content.profileHeading || ''}
            onChange={(e) => setContent({ ...content, profileHeading: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label text="Coming Soon Message" />
          <Input
            path="comingSoonText"
            placeholder="e.g. This section is coming soon."
            value={content.comingSoonText || ''}
            onChange={(e) => setContent({ ...content, comingSoonText: e.target.value })}
          />
        </div>
      </div>

      <div className="p-6 bg-blue-50 border border-blue-100 rounded-[2rem]">
        <p className="text-blue-600 text-xs font-bold uppercase tracking-wider">Note:</p>
        <p className="text-blue-800 text-sm mt-1">
          Yahan jo heading aap likhenge, wo user ke "My Profile" tab par nazar aayegi.
          "Coming Soon" text baki tamam empty tabs (Orders, Payments etc) par show hoga.
        </p>
      </div>
    </div>
  );

  const renderOrdersUI = () => (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="bg-black text-white p-8 rounded-[2.5rem] flex items-center justify-between shadow-xl">
        <div>
          <h4 className="text-xl font-black uppercase italic">Orders Page Settings</h4>
          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mt-1">History & Empty State UI</p>
        </div>
        <ShoppingBag size={32} className="opacity-20" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label text="Main Page Title" />
          <Input
            path="pageTitle"
            placeholder="e.g. Order History"
            value={content.pageTitle || ''}
            onChange={(e) => setContent({ ...content, pageTitle: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label text="Search Bar Placeholder" />
          <Input
            path="searchPlaceholder"
            placeholder="e.g. Search all orders..."
            value={content.searchPlaceholder || ''}
            onChange={(e) => setContent({ ...content, searchPlaceholder: e.target.value })}
          />
        </div>
      </div>

      <div className="bg-gray-50 p-6 rounded-[2rem] border border-gray-100 space-y-4">
        <div className="text-[10px] font-black uppercase text-blue-600 italic flex items-center gap-2">
          <Box size={14} /> Empty State (No Orders)
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label text="Empty State Heading" />
            <Input path="emptyHeading" placeholder="No orders yet" />
          </div>
          <div>
            <Label text="Empty State Button Text" />
            <Input path="emptyBtnText" placeholder="Start Shopping" />
          </div>
        </div>
        <Label text="Empty State Subtext" />
        <textarea
          className="w-full bg-white border p-4 rounded-2xl text-sm font-bold outline-none focus:border-black"
          rows="2"
          value={content.emptyDesc || ''}
          onChange={(e) => setContent({ ...content, emptyDesc: e.target.value })}
          placeholder="When you buy something, it will appear here."
        />
      </div>
    </div>
  );
  const renderPaymentsUI = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
    
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gray-50 p-6 rounded-3xl border border-dashed">
        <div>
          <h3 className="font-black uppercase italic tracking-tighter text-lg">Success Modal Settings</h3>
          <p className="text-[10px] text-gray-400 font-bold uppercase">Customize what user sees after a successful payment</p>
        </div>
        <div className="flex gap-2">
          {['Visa', 'Mastercard', 'Paypal', 'ApplePay'].map(p => (
            <div key={p} className="bg-white p-2 rounded-lg border shadow-sm text-gray-400"><CreditCard size={14} /></div>
          ))}
        </div>
      </div>

 
      <div className="grid grid-cols-1 gap-6">
        <div className="space-y-2">
          <Label text="Modal Main Heading" />
          <Input
            path="modalHeading"
            placeholder="e.g. Payment Successful!"
          />
        </div>

        <div className="space-y-2">
          <Label text="Success Message / Description" />
          <textarea
            className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl font-bold text-sm focus:border-black outline-none transition-all"
            rows="3"
            value={content.modalMessage || ''}
            onChange={(e) => setContent({ ...content, modalMessage: e.target.value })}
            placeholder="Thank you for your purchase..."
          />
        </div>

        <div className="space-y-2">
          <Label text="Order History Button Text" />
          <Input
            path="btnText"
            placeholder="e.g. VIEW ORDER HISTORY"
          />
        </div>
      </div>
    </div>
  );

  const renderLegalUI = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label text="Page Hero Title" />
          <Input path="pageTitle" placeholder="e.g. Your Privacy Matters" />
        </div>
        <div>
          <Label text="Hero Short Description" />
          <Input path="heroDesc" placeholder="Brief intro..." />
        </div>
      </div>
      <Label text="Main Legal Body Content" />
      <textarea
        className="w-full bg-gray-50 border p-6 rounded-[2rem] text-sm leading-relaxed font-bold outline-none focus:border-black"
        rows="15"
        value={content.body || ''}
        onChange={(e) => setContent({ ...content, body: e.target.value })}
        placeholder="Main legal text content..."
      />
    </div>
  );

  const renderFeaturesUI = () => (
    <div className="space-y-8 animate-in fade-in duration-500">

      <div className="bg-purple-50 p-6 rounded-[2.5rem] border border-purple-100 space-y-4">
        <div className="flex items-center gap-2 text-purple-600 font-black text-[10px] uppercase italic">
          <Layout size={14} /> Hero & Header
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label text="Hero Main Heading (Use \n for line break)" />
            <textarea
              className="w-full bg-white border border-purple-100 p-4 rounded-2xl font-bold text-sm outline-none"
              rows="3"
              value={content.heroTitle || ''}
              onChange={(e) => setContent({ ...content, heroTitle: e.target.value })}
            />
          </div>
          <div className="space-y-4">
            <div><Label text="Hero Description" /><Input path="heroDesc" /></div>
            <div><Label text="Black Badge Text" /><Input path="badgeText" /></div>
          </div>
        </div>
      </div>


      <div className="bg-gray-50 p-6 rounded-[2.5rem] border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2 text-black font-black text-[10px] uppercase italic">
            <Zap size={14} /> Main Features Grid (6 Items)
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
  {[0, 1, 2, 3, 4, 5].map((index) => {
   
    const item = content.featureList?.[index] || { title: '', desc: '', iconName: 'Wind' };

    const updateFeature = (field, value) => {
      const newList = [...(content.featureList || [])];
      
    
      newList[index] = { 
        title: item.title, 
        desc: item.desc, 
        iconName: item.iconName,
        [field]: value 
      };
      
      setContent({ ...content, featureList: newList });
    };

    return (
      <div key={`feature-box-${index}`} className="bg-white p-4 rounded-3xl border border-gray-200 space-y-2">
        <p className="text-[10px] font-black text-gray-400">FEATURE #{index + 1}</p>
        
      
        <input
          type="text"
          placeholder="Title"
          className="w-full bg-gray-50 p-3 rounded-xl text-xs font-bold outline-none border border-transparent focus:border-black"
          value={item.title}
          onChange={(e) => updateFeature('title', e.target.value)}
        />

     
        <textarea
          placeholder="Description"
          className="w-full bg-gray-50 p-3 rounded-xl text-xs font-bold outline-none border border-transparent focus:border-black"
          value={item.desc}
          rows={2}
          onChange={(e) => updateFeature('desc', e.target.value)}
        />

        {/* Icon Selector */}
        <select
          className="w-full bg-gray-100 p-2 rounded-lg text-[10px] font-bold uppercase outline-none"
          value={item.iconName}
          onChange={(e) => updateFeature('iconName', e.target.value)}
        >
          {['Wind', 'Droplets', 'Recycle', 'Sparkles', 'Smartphone', 'ShieldCheck'].map(icon => (
            <option key={icon} value={icon}>{icon} Icon</option>
          ))}
        </select>
      </div>
    );
  })}
</div>
      </div>

     
      <div className="bg-blue-50 p-6 rounded-[2.5rem] border border-blue-100 space-y-4">
        <div className="flex items-center gap-2 text-blue-600 font-black text-[10px] uppercase italic">
          <ImageIcon size={14} /> "The Core" Visual Section
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <Label text="Section Label" /><Input path="coreLabel" placeholder="Our Standard" />
            <Label text="Core Title" /><Input path="coreTitle" />
            <Label text="Core Description" /><textarea className="w-full bg-white border p-4 rounded-2xl text-sm font-bold" rows="3" value={content.coreDesc} onChange={(e) => setContent({ ...content, coreDesc: e.target.value })} />
          </div>
          <div className="space-y-3">
            <Label text="Large Image URL" /><Input path="coreImg" />
            <Label text="Image Badge Text" /><Input path="imgBadge" placeholder="Premium Grade" />
            <Label text="Checkpoints (Comma Separated)" />
            <textarea
              className="w-full bg-white border p-4 rounded-2xl text-sm font-bold"
              placeholder="Ethically Made, Carbon Neutral..."
              value={content.checkpoints?.join(', ') || ''}
              onChange={(e) => setContent({ ...content, checkpoints: e.target.value.split(',').map(s => s.trim()) })}
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderWorksUI = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
 
      <div className="bg-orange-50 p-6 rounded-[2.5rem] border border-orange-100 space-y-4">
        <div className="text-orange-600 font-black text-[10px] uppercase italic">Hero Section</div>
        <textarea
          className="w-full bg-white border border-orange-200 p-4 rounded-2xl font-bold text-sm"
          placeholder="Main Title (Use \n for break)"
          value={content.heroTitle || ''}
          onChange={(e) => setContent({ ...content, heroTitle: e.target.value })}
        />
        <textarea
          className="w-full bg-white border border-orange-200 p-4 rounded-2xl text-sm"
          placeholder="Hero Description"
          value={content.heroDesc || ''}
          onChange={(e) => setContent({ ...content, heroDesc: e.target.value })}
        />
      </div>

      <div className="bg-gray-50 p-6 rounded-[2.5rem] border border-gray-100 space-y-6">
        <div className="flex justify-between items-center">
          <div className="font-black text-[10px] uppercase italic">Portfolio Projects</div>
          <button
            onClick={() => setContent({ ...content, projects: [...(content.projects || []), { title: '', category: '', year: '', img: '', span: 'md:col-span-1' }] })}
            className="bg-black text-white text-[10px] px-4 py-2 rounded-full font-bold"
          >
            + ADD PROJECT
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {content.projects?.map((proj, idx) => (
            <div key={idx} className="bg-white p-5 rounded-3xl border border-gray-200 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Input placeholder="Project Title" value={proj.title} onChange={(e) => {
                  const items = [...content.projects];
                  items[idx].title = e.target.value;
                  setContent({ ...content, projects: items });
                }} />
                <Input placeholder="Category" value={proj.category} onChange={(e) => {
                  const items = [...content.projects];
                  items[idx].category = e.target.value;
                  setContent({ ...content, projects: items });
                }} />
              </div>
              <div className="space-y-2">
                <Input placeholder="Year (e.g. Winter 2024)" value={proj.year} onChange={(e) => {
                  const items = [...content.projects];
                  items[idx].year = e.target.value;
                  setContent({ ...content, projects: items });
                }} />
                <Input placeholder="Image URL" value={proj.img} onChange={(e) => {
                  const items = [...content.projects];
                  items[idx].img = e.target.value;
                  setContent({ ...content, projects: items });
                }} />
              </div>
              <div className="space-y-2">
                <select
                  className="w-full bg-gray-50 p-3 rounded-xl text-xs font-bold border"
                  value={proj.span}
                  onChange={(e) => {
                    const items = [...content.projects];
                    items[idx].span = e.target.value;
                    setContent({ ...content, projects: items });
                  }}
                >
                  <option value="md:col-span-1 md:row-span-1">Small (1x1)</option>
                  <option value="md:col-span-2 md:row-span-2">Large Featured (2x2)</option>
                  <option value="md:col-span-1 md:row-span-2">Tall (1x2)</option>
                </select>
                <button
                  onClick={() => {
                    const items = content.projects.filter((_, i) => i !== idx);
                    setContent({ ...content, projects: items });
                  }}
                  className="w-full py-2 bg-red-50 text-red-500 rounded-xl text-[10px] font-bold"
                >
                  REMOVE
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>


      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-red-50 p-6 rounded-[2.5rem] border border-red-100 space-y-3">
          <div className="text-red-600 font-black text-[10px] uppercase italic">Video Section</div>
          <Input path="videoLabel" placeholder="Video Label" />
          <Input path="videoTitle" placeholder="Video Title" />
          <Input path="videoPlaceholder" placeholder="Image URL for Video" />
        </div>
        <div className="bg-black p-6 rounded-[2.5rem] space-y-3">
          <div className="text-white/50 font-black text-[10px] uppercase italic">CTA Section</div>
          <Input path="ctaTitle" placeholder="CTA Title" />
          <Input path="ctaDesc" placeholder="CTA Description" />
          <Input path="ctaBtnText" placeholder="Button Text" />
        </div>
      </div>
    </div>
  );

  const renderTutorialUI = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
  
      <div className="bg-zinc-900 p-8 rounded-[2.5rem] space-y-6 text-white">
        <div className="flex items-center gap-3 text-zinc-500 font-black text-[10px] uppercase italic">

          <Terminal size={16} className="text-blue-400" /> Header & Hero Settings
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-black">
          
          <div className="space-y-2">
            <Label text="Tutorial Main Heading" />
            <Input path="tutorialHeading" placeholder="Building the Perfect E-commerce Button" />
          </div>
          <div className="space-y-2">
            <Label text="Read Time & Level" />
            <div className="flex gap-2">
              <Input path="readTime" placeholder="15 Min Read" />
              <Input path="difficulty" placeholder="Intermediate" />
            </div>
          </div>
        </div>
        <div className="space-y-2">
          <Label text="Hero Description" />
          <textarea
            className="w-full bg-zinc-800 border border-zinc-700 p-4 rounded-2xl text-sm outline-none focus:ring-2 ring-blue-500"
            rows="3"
            value={content.tutorialDesc || ''}
            onChange={(e) => setContent({ ...content, tutorialDesc: e.target.value })}
          />
        </div>
      </div>


      <div className="bg-blue-50 p-8 rounded-[2.5rem] space-y-4 border border-blue-100">
        <div className="flex items-center gap-3 text-blue-600 font-black text-[10px] uppercase italic">
          <User size={16} /> Instructor Details
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input path="instructorName" placeholder="Name" />
          <Input path="instructorRole" placeholder="Role (e.g. Senior UI Engineer)" />
          <Input path="instructorInitials" placeholder="Initials (JD)" />
        </div>
      </div>
    </div>
  );

  const renderVideoLibraryUI = () => (
  <div className="space-y-8 animate-in fade-in duration-500">
  
    <div className="bg-red-50 p-8 rounded-[2.5rem] border border-red-100 space-y-6">
      <div className="flex items-center gap-3 text-red-600 font-black text-[10px] uppercase italic">
        <Youtube size={16}/> Page Header & SEO
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label text="Main Heading" />
          <Input path="pageHeading" placeholder="Style Tutorials" />
        </div>
        <div className="space-y-2">
          <Label text="Sub-badge Text" />
          <Input path="badgeText" placeholder="SHOP.CO Originals" />
        </div>
      </div>
    </div>


    <div className="bg-gray-900 p-8 rounded-[2.5rem] text-black space-y-6">
      <div className="flex items-center gap-3 text-gray-500 font-black text-[10px] uppercase italic">
        <Info size={16}/> About Video Series
      </div>
      <div className="space-y-2">
        <Label text="Section Description" />
        <textarea 
          className="w-full bg-white/10 border border-white/10 p-4 rounded-2xl text-sm outline-none focus:ring-2 ring-white/20 text-white" 
          rows="4" 
          value={content.aboutText || ''} 
          onChange={(e)=>setContent({...content, aboutText: e.target.value})} 
          placeholder="Describe your video series..."
        />
      </div>
      <div className="space-y-2">
        <Label text="Tags (Comma Separated)" />
        <Input path="tagsString" placeholder="#styling, #minimalist, #guide" />
      </div>
    </div>


    <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 space-y-6 shadow-sm">
      <div className="flex justify-between items-center">
        <div className="font-black text-[10px] uppercase italic">Manage Playlist (YouTube IDs)</div>
        <button 
          onClick={() => setContent({...content, playlist: [...(content.playlist || []), {id: '', title: '', length: '', thumbnail: ''}]})}
          className="bg-black text-white text-[10px] px-4 py-2 rounded-full font-bold"
        >+ ADD VIDEO</button>
      </div>
      
      <div className="space-y-4">
        {content.playlist?.map((vid, idx) => (
          <div key={idx} className="bg-gray-50 p-6 rounded-3xl border border-dashed grid grid-cols-1 md:grid-cols-2 gap-4 relative">
            <button 
              onClick={() => setContent({...content, playlist: content.playlist.filter((_, i) => i !== idx)})}
              className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full hover:scale-110 transition-all"
            >
              <Trash2 size={14}/>
            </button>
            <div className="space-y-2">
              <Label text="YouTube Video ID" />
              <input className="w-full p-3 rounded-xl border text-xs font-bold text-black" placeholder="e.g. UubyOFwTrzI" value={vid.id} onChange={(e) => {
                const newList = [...content.playlist];
                newList[idx].id = e.target.value;
                setContent({...content, playlist: newList});
              }} />
              <Label text="Video Title" />
              <input className="w-full p-3 rounded-xl border text-xs font-bold text-black" placeholder="Title" value={vid.title} onChange={(e) => {
                const newList = [...content.playlist];
                newList[idx].title = e.target.value;
                setContent({...content, playlist: newList});
              }} />
            </div>
            <div className="space-y-2">
              <Label text="Duration" />
              <input className="w-full p-3 rounded-xl border text-xs font-bold text-black" placeholder="12:45" value={vid.length} onChange={(e) => {
                const newList = [...content.playlist];
                newList[idx].length = e.target.value;
                setContent({...content, playlist: newList});
              }} />
              <Label text="Thumbnail URL" />
              <input className="w-full p-3 rounded-xl border text-xs font-bold text-black" placeholder="https://images..." value={vid.thumbnail} onChange={(e) => {
                const newList = [...content.playlist];
                newList[idx].thumbnail = e.target.value;
                setContent({...content, playlist: newList});
              }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

  return (
    <div className="bg-white p-6 md:p-10 rounded-[3.5rem] shadow-sm border border-gray-100 max-w-6xl mx-auto mb-20">
 
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 mb-12">
        <div className="flex items-center gap-5">
          <div className="bg-black text-white p-4 rounded-[1.5rem] shadow-xl shadow-black/10">
            <Layout size={28} />
          </div>
          <div>
            <h2 className="text-3xl font-black uppercase italic tracking-tighter leading-none">
              {pages.find(p => p.id === pageId)?.name}
            </h2>
            <p className="text-gray-400 text-[10px] font-bold uppercase tracking-[0.3em] mt-2 flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" /> Editing Live Content
            </p>
          </div>
        </div>

        <div className="w-full lg:w-72 relative">
          <select
            value={pageId}
            onChange={(e) => setPageId(e.target.value)}
            className="w-full bg-gray-100 px-6 py-4 rounded-2xl font-black uppercase text-xs appearance-none outline-none border-2 border-transparent focus:border-black cursor-pointer"
          >
            {pages.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">▼</div>
        </div>
      </div>


      <div className="min-h-[450px] bg-white rounded-[2.5rem] border border-gray-50 p-2 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {pageId === 'about' && renderAboutUI()}
        {pageId === 'blog' && renderBlogUI()}
        {pageId === 'ebook' && renderEbookUI()}
        {pageId === 'delivery-details' && renderDeliveryUI()}
        {pageId === 'career' && renderCareersUI()}
        {pageId === 'support' && renderSupportUI()}
        {pageId === 'account' && renderAccountUI()}
        {pageId === 'orders' && renderOrdersUI()}
        {pageId === 'payments' && renderPaymentsUI()}
        {pageId === 'features' && renderFeaturesUI()}
        {pageId === 'works' && renderWorksUI()}
        {pageId === 'tutorials' && renderTutorialUI()}
        {pageId === 'playlist' && renderVideoLibraryUI()}
        {pageId === 'manage-deliveries' && renderManageDeliveriesUI()}
        {(['privacy-policy', 'terms-conditions',].includes(pageId)) && renderLegalUI()}
      </div>

   
      <div className="mt-12 pt-8 border-t border-gray-50 flex flex-col md:flex-row items-center justify-between gap-6">
        <p className="text-[10px] text-gray-400 font-bold uppercase italic">Last Updated: {content.lastUpdated?.toDate ? content.lastUpdated.toDate().toLocaleString() : 'Never'}</p>
        <button
          onClick={handleSave}
          disabled={loading}
          className="w-full md:w-auto bg-black text-white px-12 py-5 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-4 hover:bg-gray-800 transition-all active:scale-95 disabled:bg-gray-300 shadow-2xl shadow-black/20"
        >
          {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={18} />}
          {loading ? "SAVING DATA..." : "PUBLISH CHANGES"}
        </button>
      </div>
    </div>
  );
};

export default PageContentEditor;