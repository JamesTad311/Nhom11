import React, { useState, useEffect } from 'react';
import { ChevronUpIcon } from '@heroicons/react/24/outline';

const BackToTop = () => {
  const [isVisible, setIsVisible] = useState(false);

  // Hiển thị nút khi scroll xuống 300px
  useEffect(() => {
    const toggleVisibility = () => {
      if (window.pageYOffset > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', toggleVisibility);

    return () => {
      window.removeEventListener('scroll', toggleVisibility);
    };
  }, []);

  // Smooth scroll lên đầu trang
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };  return (
    <>
      {isVisible && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-24 right-6 z-40 bg-blue-500/80 hover:bg-blue-600 text-white p-3 rounded-full shadow-lg backdrop-blur-md border border-blue-400/50 transition-all duration-300 ease-in-out transform hover:scale-110 hover:shadow-xl animate-fade-in-up-btn back-to-top"
          aria-label="Back to top"
          title="Lên đầu trang"
        >
          <ChevronUpIcon className="h-5 w-5" />
        </button>
      )}
    </>
  );
};

export default BackToTop;
