import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

const BannerSlider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  // Dữ liệu banner với ảnh thời trang
  const banners = [
    {
      id: 1,
      image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1920&h=800&fit=crop&crop=center',
      title: 'Bộ Sưu Tập Mùa Xuân 2025',
      subtitle: 'Khám phá xu hướng thời trang mới nhất',
      description: 'Những thiết kế tươi mới, năng động cho mùa xuân rực rỡ',
      buttonText: 'Khám Phá Ngay',
      buttonLink: '/shop',
      gradient: 'from-pink-500 to-rose-500'
    },
    {
      id: 2,
      image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1920&h=800&fit=crop&crop=center',
      title: 'Thời Trang Công Sở',
      subtitle: 'Lịch lãm & Chuyên nghiệp',
      description: 'Tự tin trong mọi cuộc họp với phong cách thời trang công sở hiện đại',
      buttonText: 'Xem Bộ Sưu Tập',
      buttonLink: '/shop',
      gradient: 'from-blue-600 to-indigo-600'
    },
    {
      id: 3,
      image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1920&h=800&fit=crop&crop=center',
      title: 'Thời Trang Dạo Phố',
      subtitle: 'Thoải mái & Phong cách',
      description: 'Những outfit trendy cho những buổi hẹn hò và dạo phố cuối tuần',
      buttonText: 'Mua Sắm Ngay',
      buttonLink: '/shop',
      gradient: 'from-purple-500 to-pink-500'
    },
    {
      id: 4,
      image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=1920&h=800&fit=crop&crop=center',
      title: 'Thời Trang Nam',
      subtitle: 'Mạnh mẽ & Sang trọng',
      description: 'Bộ sưu tập thời trang nam với phong cách hiện đại và lịch lãm',
      buttonText: 'Xem Ngay',
      buttonLink: '/shop',
      gradient: 'from-gray-800 to-gray-900'
    },
    {
      id: 5,
      image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=1920&h=800&fit=crop&crop=center',
      title: 'Phụ Kiện Thời Trang',
      subtitle: 'Hoàn thiện phong cách',
      description: 'Những món phụ kiện không thể thiếu để tôn lên vẻ đẹp của bạn',
      buttonText: 'Khám Phá',
      buttonLink: '/shop',
      gradient: 'from-emerald-500 to-teal-500'
    },
    {
      id: 6,
      image: 'https://images.unsplash.com/photo-1544441893-675973e31985?w=1920&h=800&fit=crop&crop=center',
      title: 'Sale Up To 50%',
      subtitle: 'Ưu đãi đặc biệt',
      description: 'Đừng bỏ lỡ cơ hội sở hữu những món đồ yêu thích với giá tốt nhất',
      buttonText: 'Mua Ngay',
      buttonLink: '/shop',
      gradient: 'from-red-500 to-orange-500'
    }
  ];

  // Auto slide
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % banners.length);
    }, 5000); // Chuyển slide mỗi 5 giây

    return () => clearInterval(interval);
  }, [banners.length]);

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  const goToPrevious = () => {
    setCurrentSlide((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const goToNext = () => {
    setCurrentSlide((prev) => (prev + 1) % banners.length);
  };  return (
    <div className="relative h-[60vh] min-h-[400px] sm:min-h-[450px] md:min-h-[500px] lg:min-h-[550px] xl:min-h-[600px] overflow-hidden bg-gray-900">
      {/* Slides */}
      <div className="relative h-full">
        {banners.map((banner, index) => (
          <div
            key={banner.id}
            className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
              index === currentSlide 
                ? 'opacity-100 transform translate-x-0' 
                : index < currentSlide 
                  ? 'opacity-0 transform -translate-x-full' 
                  : 'opacity-0 transform translate-x-full'
            }`}
          >            {/* Background Image - Không có overlay mờ */}
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{ backgroundImage: `url(${banner.image})` }}
            >
            </div>            {/* Content với text shadow để nổi bật */}
            <div className="relative h-full flex items-center justify-center">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <div className="text-white">
                  <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold mb-2 sm:mb-4 animate-fade-in-up leading-tight"
                      style={{ 
                        textShadow: '3px 3px 6px rgba(0,0,0,0.8), 0 0 20px rgba(0,0,0,0.5)',
                        WebkitTextStroke: '0.5px rgba(0,0,0,0.3)'
                      }}>
                    {banner.title}
                  </h1>
                  <h2 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-light mb-3 sm:mb-6 animate-fade-in-up delay-100"
                      style={{ 
                        textShadow: '2px 2px 4px rgba(0,0,0,0.7), 0 0 15px rgba(0,0,0,0.4)'
                      }}>
                    {banner.subtitle}
                  </h2>
                  <p className="text-sm sm:text-lg md:text-xl mb-6 sm:mb-8 max-w-xl lg:max-w-2xl mx-auto animate-fade-in-up delay-200 px-2"
                     style={{ 
                       textShadow: '2px 2px 4px rgba(0,0,0,0.7), 0 0 10px rgba(0,0,0,0.4)',
                       backgroundColor: 'rgba(0,0,0,0.15)',
                       padding: '8px 16px',
                       borderRadius: '12px',
                       backdropFilter: 'blur(2px)'
                     }}>
                    {banner.description}
                  </p>
                  <Link
                    to={banner.buttonLink}
                    className={`inline-block bg-gradient-to-r ${banner.gradient} text-white px-4 sm:px-6 md:px-8 py-2 sm:py-3 md:py-4 rounded-full font-bold text-sm sm:text-base md:text-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 animate-fade-in-up delay-300 shadow-lg border-2 border-white/30 backdrop-blur-sm`}
                    style={{ 
                      textShadow: '1px 1px 2px rgba(0,0,0,0.5)'
                    }}
                  >
                    {banner.buttonText}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>      {/* Navigation Arrows */}
      <button
        onClick={goToPrevious}
        className="absolute left-2 sm:left-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-20 hover:bg-opacity-30 text-white p-2 sm:p-3 rounded-full transition-all duration-300 backdrop-blur-sm"
        aria-label="Previous slide"
      >
        <ChevronLeftIcon className="h-4 w-4 sm:h-6 sm:w-6" />
      </button>
      
      <button
        onClick={goToNext}
        className="absolute right-2 sm:right-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-20 hover:bg-opacity-30 text-white p-2 sm:p-3 rounded-full transition-all duration-300 backdrop-blur-sm"
        aria-label="Next slide"
      >
        <ChevronRightIcon className="h-4 w-4 sm:h-6 sm:w-6" />
      </button>

      {/* Dots Indicator */}
      <div className="absolute bottom-4 sm:bottom-6 left-1/2 transform -translate-x-1/2">
        <div className="flex space-x-2 sm:space-x-3">
          {banners.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full transition-all duration-300 ${
                index === currentSlide 
                  ? 'bg-white scale-125' 
                  : 'bg-white bg-opacity-50 hover:bg-opacity-75'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="absolute bottom-0 left-0 w-full h-1 bg-white bg-opacity-20">
        <div 
          className="h-full bg-white transition-all duration-300 ease-linear"
          style={{ 
            width: `${((currentSlide + 1) / banners.length) * 100}%` 
          }}
        />
      </div>
    </div>
  );
};

export default BannerSlider;
