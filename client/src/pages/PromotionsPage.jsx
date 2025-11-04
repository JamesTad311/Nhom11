import React, { useState, useEffect } from 'react';
import { FaGift, FaCalendarAlt, FaPercent, FaTag, FaCopy, FaCheck } from 'react-icons/fa';
import { voucherAPI2 } from '../api/api';
import { useAuth } from '../contexts/AuthContext';

const PromotionsPage = () => {
  const [vouchers, setVouchers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState('');
  const { isLoggedIn } = useAuth();

  useEffect(() => {
    fetchVouchers();
  }, []);

  const fetchVouchers = async () => {
    try {
      setLoading(true);
      const response = await voucherAPI2.getAvailable();
      setVouchers(response.vouchers || []);
    } catch (error) {
      console.error('Error fetching vouchers:', error);
      setVouchers([]);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN').format(price);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  const copyToClipboard = (code) => {
    navigator.clipboard.writeText(code).then(() => {
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(''), 2000);
    });
  };

  const getVoucherIcon = (type) => {
    switch (type) {
      case 'percentage':
        return <FaPercent className="text-orange-500" />;
      case 'fixed_amount':
        return <FaTag className="text-green-500" />;
      case 'free_shipping':
        return <FaGift className="text-blue-500" />;
      default:
        return <FaGift className="text-purple-500" />;
    }
  };

  const getDiscountText = (voucher) => {
    switch (voucher.discount_type) {
      case 'percentage':
        return `Giảm ${voucher.discount_value}%`;
      case 'fixed_amount':
        return `Giảm ${formatPrice(voucher.discount_value)}₫`;
      case 'free_shipping':
        return 'Miễn phí vận chuyển';
      default:
        return 'Khuyến mãi đặc biệt';
    }
  };  const isVoucherValid = (voucher) => {
    const now = new Date();    const startDate = new Date(voucher.start_date);
    const endDate = new Date(voucher.end_date);
    
    const isValid = now >= startDate && now <= endDate && voucher.used_count < voucher.usage_limit;
    
    return isValid;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải khuyến mãi...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-red-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center text-white">
            <h1 className="text-4xl md:text-6xl font-bold mb-4">
              🎉 Khuyến Mãi Hot
            </h1>
            <p className="text-xl md:text-2xl opacity-90 mb-8">
              Săn ngay các voucher giảm giá cực khủng!
            </p>
            <div className="flex justify-center items-center space-x-4 text-lg">
              <FaGift className="text-yellow-300" />
              <span>Giảm giá lên đến 70%</span>
              <FaGift className="text-yellow-300" />
            </div>
          </div>
        </div>
      </div>      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Vouchers Grid */}
        {vouchers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vouchers.map((voucher) => {
              const isValid = isVoucherValid(voucher);
              
              return (
                <div
                  key={voucher.id}
                  className={`bg-white rounded-lg shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg ${
                    !isValid ? 'opacity-60' : 'hover:scale-105'
                  }`}
                >
                  {/* Voucher Header */}
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-4 text-white">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="text-2xl">
                          {getVoucherIcon(voucher.discount_type)}
                        </div>
                        <div>
                          <h3 className="font-bold text-lg">{voucher.name}</h3>
                          <p className="text-sm opacity-90">{getDiscountText(voucher)}</p>
                        </div>
                      </div>
                      {!isValid && (
                        <span className="bg-red-500 text-white px-2 py-1 rounded text-xs font-bold">
                          Hết hạn
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Voucher Body */}
                  <div className="p-4">
                    {/* Description */}
                    {voucher.description && (
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                        {voucher.description}
                      </p>
                    )}

                    {/* Conditions */}
                    <div className="space-y-2 mb-4">
                      {voucher.min_order_amount > 0 && (
                        <div className="flex items-center text-sm text-gray-600">
                          <FaTag className="mr-2 text-green-500" />
                          <span>Đơn hàng tối thiểu: {formatPrice(voucher.min_order_amount)}₫</span>
                        </div>
                      )}
                      
                      {voucher.max_discount_amount && voucher.discount_type === 'percentage' && (
                        <div className="flex items-center text-sm text-gray-600">
                          <FaPercent className="mr-2 text-orange-500" />
                          <span>Giảm tối đa: {formatPrice(voucher.max_discount_amount)}₫</span>
                        </div>
                      )}

                      <div className="flex items-center text-sm text-gray-600">
                        <FaCalendarAlt className="mr-2 text-blue-500" />
                        <span>
                          HSD: {formatDate(voucher.start_date)} - {formatDate(voucher.end_date)}
                        </span>
                      </div>                      <div className="flex items-center text-sm text-gray-600">
                        <FaGift className="mr-2 text-purple-500" />
                        <span>
                          Còn lại: {voucher.usage_limit - voucher.used_count} lượt sử dụng
                        </span>
                      </div>
                    </div>

                    {/* Voucher Code */}
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-3 mb-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-xs text-gray-500 uppercase">Mã voucher</span>
                          <div className="font-mono font-bold text-lg text-gray-900">
                            {voucher.code}
                          </div>
                        </div>
                        <button
                          onClick={() => copyToClipboard(voucher.code)}
                          disabled={!isValid}
                          className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                            !isValid
                              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                              : copiedCode === voucher.code
                              ? 'bg-green-500 text-white'
                              : 'bg-blue-500 text-white hover:bg-blue-600'
                          }`}
                        >
                          {copiedCode === voucher.code ? (
                            <>
                              <FaCheck />
                              <span>Đã sao chép</span>
                            </>
                          ) : (
                            <>
                              <FaCopy />
                              <span>Sao chép mã</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Action Button */}
                    {isLoggedIn ? (
                      <button
                        disabled={!isValid}
                        className={`w-full py-2 px-4 rounded-lg font-medium transition-colors ${
                          !isValid
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600'
                        }`}
                        onClick={() => {
                          copyToClipboard(voucher.code);
                          // Navigate to shop
                          window.location.href = '/shop';
                        }}
                      >
                        {isValid ? 'Dùng ngay' : 'Voucher hết hạn'}
                      </button>
                    ) : (
                      <button
                        className="w-full py-2 px-4 bg-gray-500 text-white rounded-lg font-medium hover:bg-gray-600 transition-colors"
                        onClick={() => window.location.href = '/login'}
                      >
                        Đăng nhập để sử dụng
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="text-gray-400 text-8xl mb-6">🎁</div>
            <h3 className="text-2xl font-medium text-gray-900 mb-4">
              Hiện tại chưa có voucher nào
            </h3>
            <p className="text-gray-500 mb-6">
              Hãy quay lại sau để không bỏ lỡ các chương trình khuyến mãi hấp dẫn!
            </p>
            <button
              onClick={() => window.location.href = '/shop'}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Tiếp tục mua sắm
            </button>
          </div>        )}
      </div>
    </div>
  );
};

export default PromotionsPage;
