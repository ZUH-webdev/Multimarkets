import React, { useState, useEffect, useMemo } from "react";
import {
  ChevronRight,
  Search,
  Truck,
  RotateCcw,
  CreditCard,
  UserCircle,
  MessageSquare,
  Mail,
  X,
  Send,
} from "lucide-react";
import { Link } from "react-router-dom";
import { db } from "../../firebase";
import { doc, onSnapshot, collection, addDoc, serverTimestamp } from "firebase/firestore";

const ICON_MAP = {
  Truck: <Truck className="w-8 h-8" />,
  RotateCcw: <RotateCcw className="w-8 h-8" />,
  CreditCard: <CreditCard className="w-8 h-8" />,
  UserCircle: <UserCircle className="w-8 h-8" />,
};

const Support = () => {
  const [content, setContent] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [formData, setFormData] = useState({ name: "", email: "", subject: "Order Tracking", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, "site_content", "support"), (snap) => {
      if (snap.exists()) setContent(snap.data());
    });
    return () => unsub();
  }, []);

  const filteredFaqs = useMemo(() => {
    if (!content?.faqs) return [];
    return content.faqs.filter((faq) =>
      faq.q.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, content]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, "support_tickets"), {
        ...formData,
        createdAt: serverTimestamp(),
      });
      alert("Message sent successfully!");
      setFormData({ name: "", email: "", subject: "Order Tracking", message: "" });
    } catch {
      alert("Error sending message.");
    }
    setIsSubmitting(false);
  };

  if (!content) return <div className="h-screen flex items-center justify-center font-bold">Loading...</div>;

  return (
    <div className="bg-white min-h-screen">

      <section className="bg-black text-white pt-16 pb-24 md:pt-24 md:pb-32 rounded-b-[40px] md:rounded-b-[80px]">
        <div className="container mx-auto px-4 md:px-10 text-center">
          <nav className="flex items-center justify-center gap-2 text-gray-400 text-xs md:text-sm mb-8">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight size={14} />
            <span className="text-white font-medium">Support</span>
          </nav>

          <h1 className="font-display text-4xl md:text-6xl font-bold uppercase tracking-tighter mb-8 whitespace-pre-line">
            {content.heroTitle || "How can we \n help?"}
          </h1>

          <div className="max-w-2xl mx-auto relative group">
            <Search className={`absolute left-6 top-1/2 -translate-y-1/2 ${searchQuery ? "text-black" : "text-gray-400"}`} size={20} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={content.searchPlaceholder || "Search for questions..."}
              className="w-full pl-14 pr-12 py-4 md:py-5 rounded-2xl bg-[#111] text-white outline-none focus:ring-4 ring-white/20 transition-all"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2 bg-gray-100 p-1 rounded-full text-black">
                <X size={16} />
              </button>
            )}
          </div>
        </div>
      </section>

 
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-10">
       
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {content.categories?.map((cat, i) => (
              <div key={i} className="p-6 md:p-8 border border-gray-100 rounded-[30px] group transition-all">
                <div className="bg-gray-50 w-12 h-12 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-black group-hover:text-white transition-colors">
                
                  {ICON_MAP[cat.iconName] || <MessageSquare />}
                </div>
                <h3 className="font-bold text-sm md:text-lg mb-1">{cat.title}</h3>
                <p className="text-gray-500 text-[10px] md:text-sm">{cat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      
      <section className="py-16 bg-[#F2F0F1] rounded-[40px] mx-4 overflow-hidden">
        <div className="container mx-auto px-4 md:px-10 max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl md:text-4xl font-bold uppercase tracking-tight">
              {searchQuery ? `Results for "${searchQuery}"` : (content.faqSectionTitle || "Popular Questions")}
            </h2>
          </div>

          <div className="space-y-4">
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq, i) => (
                <details key={i} className="group bg-white rounded-2xl p-6 border border-gray-100 cursor-pointer shadow-sm hover:shadow-md transition-shadow">
                  <summary className="flex items-center justify-between font-bold list-none text-sm md:text-base">
                    {faq.q}
                    <span className="transition-transform duration-300 group-open:rotate-180 text-gray-400">
                      <ChevronRight size={18} />
                    </span>
                  </summary>
                  <p className="mt-4 text-gray-500 text-xs md:text-sm leading-relaxed border-t pt-4 whitespace-pre-line">{faq.a}</p>
                </details>
              ))
            ) : (
              <div className="text-center py-10 text-gray-500">No matching questions found.</div>
            )}
          </div>
        </div>
      </section>

  
      <section className="py-20 md:py-32">
        <div className="container mx-auto px-4 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            <div className="space-y-8">
              <h2 className="font-display text-4xl md:text-5xl font-bold uppercase leading-tight whitespace-pre-line">
                {content.contactTitle || "Still need help? \n Reach out to us."}
              </h2>
              <p className="text-gray-500 max-w-md">{content.contactDesc}</p>

              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 border rounded-2xl">
                  <div className="bg-black text-white p-3 rounded-xl"><MessageSquare size={20} /></div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase">Live Chat</p>
                    <p className="font-bold">{content.chatStatus || "Available 24/7"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 border rounded-2xl">
                  <div className="bg-black text-white p-3 rounded-xl"><Mail size={20} /></div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase">Email</p>
                    <p className="font-bold">{content.supportEmail || "support@shop.co"}</p>
                  </div>
                </div>
              </div>
            </div>

            <form className="bg-white border p-8 rounded-[32px] shadow-sm space-y-4" onSubmit={handleSubmit}>
              <div className="grid grid-cols-2 gap-4">
                <input required placeholder="Name" className="w-full bg-gray-50 p-3 rounded-xl border outline-none focus:border-black" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                <input required type="email" placeholder="Email" className="w-full bg-gray-50 p-3 rounded-xl border outline-none focus:border-black" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
              </div>
              <select className="w-full bg-gray-50 p-3 rounded-xl border outline-none focus:border-black" value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })}>
                <option>Order Tracking</option>
                <option>Return Request</option>
                <option>Product Inquiry</option>
              </select>
              <textarea required rows="4" placeholder="How can we help?" className="w-full bg-gray-50 p-3 rounded-xl border outline-none focus:border-black resize-none" value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} />
              <button disabled={isSubmitting} className="w-full bg-black text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-gray-900 transition-all disabled:opacity-50">
                {isSubmitting ? "Sending..." : "Send Message"} <Send size={18} />
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Support;