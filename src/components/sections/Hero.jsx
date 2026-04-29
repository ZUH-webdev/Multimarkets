import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import { db } from "../../firebase";
import { doc, onSnapshot } from "firebase/firestore";

const DEFAULT_HERO_CONTENT = {
  heroHeadline: "Find Clothes that matches your style",
  heroDescription:
    "Browse the latest styles without waiting for the first network response.",
  heroBanner: "",
  brands: [],
};

const HeroBannerImage = ({ src }) => {
  const [imageLoading, setImageLoading] = useState(true);

  if (!src) {
    return null;
  }

  return (
    <div className="relative min-h-80 md:min-h-130">
      {imageLoading && (
        <div className="absolute inset-0 flex items-center justify-center rounded-3xl bg-black/5">
          <div className="h-10 w-10 rounded-full border-4 border-black/10 border-t-black animate-spin" />
        </div>
      )}

      <img
        src={src}
        alt="Hero Banner"
        loading="eager"
        fetchPriority="high"
        onLoad={() => setImageLoading(false)}
        onError={() => setImageLoading(false)}
        className={`w-full h-auto object-cover md:scale-125 md:translate-y-12 mix-blend-darken transition-opacity duration-300 ${
          imageLoading ? "opacity-0" : "opacity-100"
        }`}
      />
    </div>
  );
};

const Hero = () => {
  const [content, setContent] = useState(DEFAULT_HERO_CONTENT);

  useEffect(() => {
    const docRef = doc(db, "site_content", "home_page");

    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        setContent({
          ...DEFAULT_HERO_CONTENT,
          ...docSnap.data(),
        });
      } else {
        console.log("No such document!");
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <section className="bg-[#F2F0F1]">
      <div className="container mx-auto px-4 md:px-10 flex flex-col md:flex-row items-center pt-8 md:pt-16">
        <div className="flex-1 space-y-6 md:space-y-8 mb-10 md:mb-0">
          <h1 className="font-display text-4xl md:text-[64px] leading-none font-bold uppercase whitespace-pre-line">
            {content.heroHeadline || "Find Clothes that matches your style"}
          </h1>

          <p className="text-gray-500 text-sm md:text-base max-w-sm">
            {content.heroDescription}
          </p>

          <Link to="/shop">
            <button className="bg-black text-white w-full md:w-auto px-16 py-4 rounded-full text-base font-medium hover:bg-gray-900 transition-colors cursor-pointer">
              Shop Now
            </button>
          </Link>

          <div className="flex flex-wrap justify-center md:justify-start gap-6 md:gap-12 pt-6">
            <div>
              <h3 className="font-bold text-2xl md:text-4xl">200+</h3>
              <p className="text-gray-500 text-xs md:text-sm">
                International Brands
              </p>
            </div>
            <div>
              <h3 className="font-bold text-2xl md:text-4xl">2,000+</h3>
              <p className="text-gray-500 text-xs md:text-sm">
                High-Quality Products
              </p>
            </div>
            <div>
              <h3 className="font-bold text-2xl md:text-4xl">30,000+</h3>
              <p className="text-gray-500 text-xs md:text-sm">
                Happy Customers
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 relative overflow-hidden">
          <Star className="absolute top-10 right-4 text-black w-16 h-16 md:w-24 md:h-24 fill-black animate-pulse" />
          <Star className="absolute top-1/2 left-0 text-black w-8 h-8 md:w-12 md:h-12 fill-black" />

          <HeroBannerImage key={content.heroBanner || "empty"} src={content.heroBanner} />
        </div>
      </div>

      <div className="bg-black py-8">
        <div className="container mx-auto px-4 flex flex-wrap justify-center md:justify-between items-center gap-8 md:gap-0 opacity-80">
          {content.brands && content.brands.length > 0 ? (
            content.brands.map((brand, index) => (
              <span
                key={index}
                className="text-white text-2xl md:text-3xl font-serif font-bold uppercase"
              >
                {brand}
              </span>
            ))
          ) : (
            <span className="text-white/50 text-sm italic">
              Loading brands...
            </span>
          )}
        </div>
      </div>
    </section>
  );
};

export default Hero;
