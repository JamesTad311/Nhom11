import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FaCheckCircle, FaTimesCircle, FaSpinner } from 'react-icons/fa';

const PaymentResultPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  
  const success = searchParams.get('success') === 'true';
  const orderId = searchParams.get('orderId');
  const message = searchParams.get('message');
  const code = searchParams.get('code');

  useEffect(() => {
    // Simulate loading để hiển thị UI đẹp hơn
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);
  const getStatusMessage = () => {
    if (message === 'invalid') {
      return 'Chữ ký điện tử không hợp lệ';
    }
    if (message === 'order_not_found') {
      return 'Không tìm thấy đơn hàng';
    }
    if (message === 'error') {
      return 'Có lỗi xảy ra trong quá trình xử lý';
    }
    if (message === 'cancelled') {
      return 'Bạn đã hủy thanh toán';
    }
    if (message === 'failed') {
      return 'Thanh toán thất bại';
    }
    if (code && code !== '00') {
      // Các mã lỗi VNPay phổ biến
      const errorMessages = {
        '07': 'Trừ tiền thành công. Giao dịch bị nghi ngờ (liên quan tới lừa đảo, giao dịch bất thường)',
        '09': 'Giao dịch không thành công do: Thẻ/Tài khoản của khách hàng chưa đăng ký dịch vụ InternetBanking tại ngân hàng',
        '10': 'Giao dịch không thành công do: Khách hàng xác thực thông tin thẻ/tài khoản không đúng quá 3 lần',
        '11': 'Giao dịch không thành công do: Đã hết hạn chờ thanh toán. Xin quý khách vui lòng thực hiện lại giao dịch',
        '12': 'Giao dịch không thành công do: Thẻ/Tài khoản của khách hàng bị khóa',
        '13': 'Giao dịch không thành công do Quý khách nhập sai mật khẩu xác thực giao dịch (OTP)',
        '24': 'Giao dịch không thành công do: Khách hàng hủy giao dịch',
        '51': 'Giao dịch không thành công do: Tài khoản của quý khách không đủ số dư để thực hiện giao dịch',
        '65': 'Giao dịch không thành công do: Tài khoản của Quý khách đã vượt quá hạn mức giao dịch trong ngày',
        '75': 'Ngân hàng thanh toán đang bảo trì',
        '79': 'Giao dịch không thành công do: KH nhập sai mật khẩu thanh toán quá số lần quy định',
        '99': 'Các lỗi khác (lỗi còn lại, không có trong danh sách mã lỗi đã liệt kê)'
      };
      return errorMessages[code] || `Giao dịch thất bại với mã lỗi: ${code}`;
    }
    if (success) {
      return 'Thanh toán thành công!';
    }
    return 'Thanh toán thất bại!';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full mx-4">
          <div className="text-center">
            <FaSpinner className="text-6xl text-blue-600 mx-auto mb-4 animate-spin" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Đang xử lý kết quả thanh toán...
            </h2>
            <p className="text-gray-600">
              Vui lòng đợi trong giây lát
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full mx-4">
        <div className="text-center">
          {success ? (
            <FaCheckCircle className="text-6xl text-green-500 mx-auto mb-4" />
          ) : (
            <FaTimesCircle className="text-6xl text-red-500 mx-auto mb-4" />
          )}
          
          <h2 className={`text-2xl font-bold mb-4 ${
            success ? 'text-green-600' : 'text-red-600'
          }`}>
            {success ? 'Thanh toán thành công!' : 'Thanh toán thất bại!'}
          </h2>
          
          <p className="text-gray-600 mb-6">
            {getStatusMessage()}
          </p>

          {orderId && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <p className="text-sm text-gray-600">Mã đơn hàng</p>
              <p className="text-lg font-semibold text-gray-900">#{orderId}</p>
            </div>
          )}

          <div className="space-y-3">
            {success ? (
              <>
                <button
                  onClick={() => navigate('/my-orders')}
                  className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Xem đơn hàng của tôi
                </button>
                <button
                  onClick={() => navigate('/products')}
                  className="w-full bg-gray-200 text-gray-700 py-3 px-6 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                >
                  Tiếp tục mua sắm
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => navigate('/cart')}
                  className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Quay lại giỏ hàng
                </button>
                <button
                  onClick={() => navigate('/products')}
                  className="w-full bg-gray-200 text-gray-700 py-3 px-6 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                >
                  Tiếp tục mua sắm
                </button>
              </>
            )}
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-500 text-center">
              Cần hỗ trợ? Liên hệ{' '}
              <a href="mailto:support@example.com" className="text-blue-600 hover:underline">
                support@example.com
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentResultPage;
