import React, { useState } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import ProductCard from './ProductCard';

const ProductSlider = ({ products, title, viewAllLink }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const itemsPerPage = 4; // Hiển thị 4 sản phẩm mỗi slide

  const nextSlide = () => {
    if (currentIndex < products.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setCurrentIndex(0); // Quay về đầu khi hết
    }
  };

  const prevSlide = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    } else {
      setCurrentIndex(products.length - 1); // Quay về cuối
    }
  };

  if (!products || products.length === 0) return null;

  // Tính toán sản phẩm hiển thị
  const getVisibleProducts = () => {
    const visible = [];
    for (let i = 0; i < itemsPerPage; i++) {
      const index = (currentIndex + i) % products.length;
      visible.push(products[index]);
    }
    return visible;
  };

  return (
    <div className="relative">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-gray-900">{title}</h2>
        {viewAllLink && (
          <a 
            href={viewAllLink}
            className="text-blue-600 hover:text-blue-800 font-medium flex items-center group"
          >
            Xem tất cả
            <span className="ml-1 group-hover:translate-x-1 transition-transform">→</span>
          </a>
        )}      </div>

      {/* Slider Container */}
      <div className="relative">
        {/* Navigation Arrows */}
        {products.length > 1 && (
          <>
            <button
              onClick={prevSlide}
              className="absolute -left-6 top-1/2 transform -translate-y-1/2 z-10 p-3 rounded-full shadow-lg bg-white text-gray-800 hover:opacity-70 transition-opacity duration-300"
              title="Sản phẩm trước"
            >
              <FaChevronLeft className="w-5 h-5" />
            </button>
            
            <button
              onClick={nextSlide}
              className="absolute -right-6 top-1/2 transform -translate-y-1/2 z-10 p-3 rounded-full shadow-lg bg-white text-gray-800 hover:opacity-70 transition-opacity duration-300"
              title="Sản phẩm tiếp theo"
            >
              <FaChevronRight className="w-5 h-5" />
            </button>
          </>
        )}        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 min-h-[400px] transition-all duration-[1100ms] ease-in-out">
          {getVisibleProducts().map((product, index) => (
            <ProductCard key={`${product.id}-${currentIndex}`} product={product} />
          ))}</div>
      </div>
    </div>
  );
};

export default ProductSlider;