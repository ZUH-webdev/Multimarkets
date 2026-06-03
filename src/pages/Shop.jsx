import React, { useState, useEffect } from "react";
import { SlidersHorizontal, ChevronRight } from "lucide-react";
import ProductCard from "../components/ProductCard";
import FilterSidebar from "./ShopSidebar";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import {
  listenToProducts,
  stopProductsListener,
} from "../redux/products/productActions";

const Shop = () => {
  const { categoryName } = useParams();
  const navigate = useNavigate();

  const dispatch = useDispatch();
  const { products, loading } = useSelector((state) => state.products);

  const activeCategory = categoryName || "all";

  const [priceRange, setPriceRange] = useState({
    min: 0,
    max: 500,
  });

  const [showMobileFilter, setShowMobileFilter] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 12;

  useEffect(() => {
    dispatch(listenToProducts());

    return () => {
      dispatch(stopProductsListener());
    };
  }, [dispatch]);

  const handleCategoryChange = (category) => {
    if (category === "all") {
      navigate("/shop");
    } else {
      navigate(`/shop/${category.toLowerCase()}`);
    }
    setShowMobileFilter(false);
  };

  const filteredProducts = products.filter((product) => {
    const categoryMatch =
      activeCategory === "all" ||
      product.category?.toLowerCase() === activeCategory.toLowerCase();

    const priceMatch =
      product.price >= priceRange.min && product.price <= priceRange.max;

    return categoryMatch && priceMatch;
  });

  useEffect(() => {
    const timer = setTimeout(() => setCurrentPage(1), 0);
    return () => clearTimeout(timer);
  }, [activeCategory, priceRange]);

  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = filteredProducts.slice(
    indexOfFirstProduct,
    indexOfLastProduct
  );
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);

  return (
    <div className="bg-white min-h-screen pb-20 overflow-x-hidden">
      <hr className="border-gray-100" />
      <div className="max-w-[1400px] mx-auto px-3 sm:px-4 md:px-10 py-6">
        {/* Breadcrumbs */}
        <nav className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-gray-500 mb-6">
          <span className="cursor-pointer hover:text-black">Home</span>
          <ChevronRight size={14} />
          <span className="text-black font-medium">Shop</span>
        </nav>

        <div className="flex flex-col md:flex-row gap-4 sm:gap-6 md:gap-8">
          {/* Sidebar */}
          <aside className="hidden md:block w-full md:w-[295px] flex-shrink-0">
            <FilterSidebar
              setActiveCategory={handleCategoryChange}
              activeCategory={activeCategory}
              minPrice={priceRange.min}
              maxPrice={priceRange.max}
              setPriceRange={setPriceRange}
            />
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            {/* Heading and filter button */}
            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold uppercase font-display">
                {activeCategory === "all"
                  ? "All Products"
                  : activeCategory.charAt(0).toUpperCase() +
                    activeCategory.slice(1)}
              </h1>

              <div className="flex items-center gap-2 sm:gap-3">
                <p className="hidden md:block text-sm text-gray-500">
                  Showing {indexOfFirstProduct + 1}-
                  {Math.min(indexOfLastProduct, filteredProducts.length)} of{" "}
                  {filteredProducts.length} Products
                </p>

                <button
                  onClick={() => setShowMobileFilter(true)}
                  className="md:hidden p-2 bg-gray-100 rounded-full"
                >
                  <SlidersHorizontal size={18} />
                </button>
              </div>
            </div>

            {/* Mobile Filter Sidebar */}
            {showMobileFilter && (
              <div className="fixed inset-0 z-50 bg-black/40 md:hidden">
                <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl max-h-[85vh] overflow-y-auto px-4 pt-4 pb-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-lg">Filters</h3>
                    <button
                      onClick={() => setShowMobileFilter(false)}
                      className="text-sm font-medium"
                    >
                      Close
                    </button>
                  </div>

                  <FilterSidebar
                    isMobile
                    setActiveCategory={handleCategoryChange}
                    activeCategory={activeCategory}
                    minPrice={priceRange.min}
                    maxPrice={priceRange.max}
                    setPriceRange={setPriceRange}
                  />
                </div>
              </div>
            )}

            {/* Product Grid */}
            {loading ? (
              <p className="text-center text-gray-500 py-10">
                Loading products...
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-2 sm:gap-4 md:gap-6 lg:gap-8">
                {currentProducts.map((product) => (
                  <ProductCard key={product.id} data={product} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {filteredProducts.length > productsPerPage && (
              <div className="mt-12 pt-8 border-t border-gray-100 flex flex-wrap justify-between items-center gap-4">
                <button
                  className="px-4 py-2 border rounded-lg text-xs sm:text-sm hover:bg-gray-50"
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                >
                  Previous
                </button>

                <div className="flex gap-1 sm:gap-2 flex-wrap justify-center">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <span
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg text-xs sm:text-sm font-medium cursor-pointer hover:bg-gray-50 ${
                          currentPage === page ? "bg-gray-200 font-bold" : ""
                        }`}
                      >
                        {page}
                      </span>
                    )
                  )}
                </div>

                <button
                  className="px-4 py-2 border rounded-lg text-xs sm:text-sm hover:bg-gray-50"
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                >
                  Next
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Shop;
