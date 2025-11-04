import React, { useState } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import CategoryCard from './CategoryCard';

const CategorySlider = ({ categories, title }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const itemsPerPage = 6; // Hiển thị 6 danh mục mỗi slide

  const nextSlide = () => {
    if (currentIndex < categories.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setCurrentIndex(0); // Quay về đầu khi hết
    }
  };

  const prevSlide = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    } else {
      setCurrentIndex(categories.length - 1); // Quay về cuối
    }
  };

  if (!categories || categories.length === 0) {
    return (
      <div className="text-center text-gray-500 py-12">
        <div className="text-6xl mb-4">📂</div>
        <p>Không có danh mục nào</p>
      </div>
    );  }  // Tính toán danh mục hiển thị
  const getVisibleCategories = () => {
    const visible = [];
    for (let i = 0; i < itemsPerPage; i++) {
      const index = (currentIndex + i) % categories.length;
      visible.push(categories[index]);
    }
    return visible;
  };

  const visibleCategories = getVisibleCategories();

  return (
    <div className="relative">
      {/* Header */}
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-gray-900 mb-4">{title}</h2>
        <p className="text-gray-600 text-lg">Tìm kiếm theo danh mục yêu thích của bạn</p>
      </div>      {/* Slider Container */}
      <div className="relative">        {/* Categories Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 min-h-[300px] transition-all duration-[1100ms] ease-in-out">
          {visibleCategories.map((category, index) => (
            <CategoryCard key={`${category.id}-${currentIndex}`} category={category} />
          ))}
        </div>{/* Navigation Arrows */}
        {categories.length > 1 && (
          <>
            <button
              onClick={prevSlide}
              className="absolute -left-6 top-1/2 transform -translate-y-1/2 z-10 p-3 rounded-full shadow-lg bg-white text-gray-800 hover:opacity-70 transition-opacity duration-300"
              title="Danh mục trước"
            >
              <FaChevronLeft className="w-5 h-5" />
            </button>
            
            <button
              onClick={nextSlide}
              className="absolute -right-6 top-1/2 transform -translate-y-1/2 z-10 p-3 rounded-full shadow-lg bg-white text-gray-800 hover:opacity-70 transition-opacity duration-300"
              title="Danh mục tiếp theo"
            >
              <FaChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default CategorySlider;
