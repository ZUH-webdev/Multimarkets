import { useState, useEffect } from "react";
import { ChevronRight, ChevronDown, Filter } from "lucide-react";
import ProductCard from "../components/ProductCard";
import { useSelector } from "react-redux";

const NewArrivals = () => {
 
  const { newArrivals } = useSelector((state) => state.home);

  const [sortBy, setSortBy] = useState("Latest");
  const [showMobileFilter, setShowMobileFilter] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const productsPerPage = 12;

 
  const products = newArrivals || [];

  
  const sortedProducts = [...products].sort((a, b) => {
    if (sortBy === "Price Low→High") return a.price - b.price;
    if (sortBy === "Price High→Low") return b.price - a.price;
    if (sortBy === "Rating") return (b.rating || 0) - (a.rating || 0);
    return (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
  });

  
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = sortedProducts.slice(
    indexOfFirstProduct,
    indexOfLastProduct
  );

  const totalPages = Math.ceil(sortedProducts.length / productsPerPage);

  useEffect(() => {
    const timer = setTimeout(() => setCurrentPage(1), 0);
    return () => clearTimeout(timer);
  }, [sortBy]);

  return (
    <div className="bg-white min-h-screen pb-20">
      {/* Hero */}
      <div className="bg-gray-100 py-10 sm:py-14 md:py-20 text-center">
        <div className="container mx-auto px-4">
          <nav className="flex justify-center items-center gap-2 text-gray-500 text-xs sm:text-sm mb-4">
            <span className="hover:text-black cursor-pointer">Home</span>
            <ChevronRight size={14} />
            <span className="text-black font-medium">New Arrivals</span>
          </nav>

          <h1 className="font-display text-3xl sm:text-4xl md:text-6xl font-bold uppercase tracking-tighter">
            New Arrivals
          </h1>

          <p className="text-gray-500 mt-4 max-w-lg mx-auto text-sm sm:text-base">
            Fresh drops just for you. Explore the latest trends.
          </p>
        </div>
      </div>

      {/* Filters & Sort */}
      <div className="container mx-auto px-4 sm:px-6 md:px-10 py-8 md:py-10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-10">
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => setShowMobileFilter(true)}
              className="flex items-center justify-center gap-2 border px-6 py-2.5 rounded-full font-medium hover:bg-black hover:text-white transition"
            >
              <Filter size={18} />
              Filters
            </button>

            <p className="text-sm text-gray-500">
              Showing {currentProducts.length} of {products.length} products
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <span className="text-gray-500">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border px-3 py-1 rounded outline-none"
            >
              <option>Latest</option>
              <option>Price Low→High</option>
              <option>Price High→Low</option>
              <option>Rating</option>
            </select>
            <ChevronDown size={16} />
          </div>
        </div>

        {/* Mobile Filter */}
        {showMobileFilter && (
          <div className="fixed inset-0 z-50 bg-black/40 md:hidden">
            <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl px-4 pt-4 pb-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-lg">Filters</h3>
                <button
                  onClick={() => setShowMobileFilter(false)}
                  className="font-medium text-sm"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Products */}
        {products.length === 0 ? (
          <p className="text-center text-gray-500 py-10">
            Loading products...
          </p>
        ) : currentProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
            {currentProducts.map((product) => (
              <div key={product.id} className="relative">
                <div className="absolute top-3 left-3 z-10 bg-black text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase">
                  {product.tag || "new"}
                </div>
                <ProductCard data={product} />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-gray-400 italic">
            No new arrivals found.
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-12 flex justify-between items-center">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              className="px-4 py-2 border rounded text-sm"
            >
              Previous
            </button>

            <div className="flex gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <span
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-8 h-8 flex items-center justify-center rounded cursor-pointer ${
                      currentPage === page
                        ? "bg-gray-200 font-bold"
                        : "hover:bg-gray-100"
                    }`}
                  >
                    {page}
                  </span>
                )
              )}
            </div>

            <button
              onClick={() =>
                setCurrentPage((p) => Math.min(p + 1, totalPages))
              }
              className="px-4 py-2 border rounded text-sm"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default NewArrivals;
