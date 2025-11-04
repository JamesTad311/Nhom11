const { Order, PaymentStatus, PaymentMethod } = require('../models');
const vnPayService = require('../utils/vnpay');

const paymentController = {
  // Tạo payment URL thật với VNPay
  async createVNPayPayment(req, res) {
    try {
      const { orderId } = req.body;
      
      console.log('🚀 Creating VNPay payment for order:', orderId);

      // Tìm đơn hàng
      const order = await Order.findByPk(orderId, {
        include: [{ model: PaymentStatus, as: 'PaymentStatus' }]
      });
      
      if (!order) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy đơn hàng'
        });
      }

      if (order.PaymentStatus?.name === 'Paid') {
        return res.status(400).json({
          success: false,
          message: 'Đơn hàng đã được thanh toán'
        });
      }

      // Cập nhật payment method thành VNPay
      const vnpayMethod = await PaymentMethod.findOne({ where: { name: 'VNPay' } });
      if (vnpayMethod) {
        await order.update({ payment_method_id: vnpayMethod.id });
      }      // Tạo thông tin thanh toán
      const amount = Math.round(order.total_amount);
      const orderInfo = `Thanh toan don hang ${order.id}`;
      const returnUrl = `${process.env.SERVER_URL || 'http://localhost:5000'}/api/payment/vnpay/return`;
      const ipAddr = req.headers['x-forwarded-for'] || 
                    req.connection.remoteAddress || 
                    req.socket.remoteAddress ||
                    (req.connection.socket ? req.connection.socket.remoteAddress : null) || 
                    '127.0.0.1';// Tạo URL thanh toán VNPay
      const vnpayResult = vnPayService.createPaymentUrl({
        amount,
        orderInfo,
        orderId: `${order.id}_${Date.now()}`,
        returnUrl,
        ipAddr
      });

      console.log('✅ VNPay Payment URL created:', vnpayResult);

      res.json({
        success: true,
        paymentUrl: vnpayResult.paymentUrl,
        orderId: vnpayResult.orderId,
        message: 'Tạo URL thanh toán thành công'
      });

    } catch (error) {
      console.error('❌ Error creating VNPay payment:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi tạo thanh toán VNPay',
        error: error.message
      });
    }
  },

  // Xử lý callback từ VNPay
  async handleVNPayReturn(req, res) {
    try {
      console.log('🔄 Processing VNPay return:', req.query);

      // Verify return data từ VNPay
      const isValid = vnPayService.verifyReturn(req.query);
      
      if (!isValid) {
        console.log('❌ Invalid VNPay return signature');
        return res.redirect(`${process.env.CLIENT_URL || 'http://localhost:5173'}/payment/result?success=false&message=invalid`);
      }      const { vnp_TxnRef, vnp_ResponseCode, vnp_TransactionNo, vnp_Amount } = req.query;
      
      // vnp_TxnRef chính là orderId gốc của chúng ta
      const orderId = vnp_TxnRef;
      
      console.log(`🔍 Looking for order with ID: ${orderId}`);
      
      // Tìm đơn hàng
      const order = await Order.findByPk(orderId);
      if (!order) {
        console.log('❌ Order not found:', orderId);
        return res.redirect(`${process.env.CLIENT_URL || 'http://localhost:5173'}/payment/result?success=false&message=order_not_found`);
      }

      console.log(`✅ Found order: ${order.id}, Amount: ${order.total_amount}`);// Kiểm tra response code
      const isSuccess = vnp_ResponseCode === '00';
      
      if (isSuccess) {
        // Tìm payment status "Paid"
        const paidStatus = await PaymentStatus.findOne({ where: { name: 'Paid' } });
          // Cập nhật trạng thái đơn hàng thành công
        await order.update({
          payment_status_id: paidStatus ? paidStatus.id : null,
          vnpay_transaction_ref: vnp_TxnRef,
          vnpay_transaction_no: vnp_TransactionNo,
          vnpay_response_code: vnp_ResponseCode,
          vnpay_pay_date: new Date().toISOString()
        });

        console.log('✅ Payment successful for order:', orderId);
        
        // Redirect về trang thành công
        return res.redirect(`${process.env.CLIENT_URL || 'http://localhost:5173'}/payment/result?success=true&orderId=${orderId}`);
      } else {
        // Thanh toán thất bại hoặc bị hủy
        let failedStatus;
        let redirectMessage = '';
        
        // Xác định loại lỗi dựa trên response code
        if (vnp_ResponseCode === '24') {
          // Giao dịch bị hủy bởi người dùng
          failedStatus = await PaymentStatus.findOne({ where: { name: 'Cancelled' } });
          redirectMessage = 'cancelled';
          console.log('🚫 Payment cancelled by user for order:', orderId);
        } else {
          // Các lỗi khác (thanh toán thất bại)
          failedStatus = await PaymentStatus.findOne({ where: { name: 'Failed' } });
          redirectMessage = 'failed';
          console.log('❌ Payment failed for order:', orderId, 'Response code:', vnp_ResponseCode);
        }
        
        // Cập nhật trạng thái đơn hàng
        await order.update({
          payment_status_id: failedStatus ? failedStatus.id : null,
          vnpay_transaction_ref: vnp_TxnRef,
          vnpay_response_code: vnp_ResponseCode,
          note: `Thanh toán thất bại. Mã lỗi: ${vnp_ResponseCode}`
        });
        
        // Redirect về trang thất bại với thông tin chi tiết
        return res.redirect(`${process.env.CLIENT_URL || 'http://localhost:5173'}/payment/result?success=false&orderId=${orderId}&code=${vnp_ResponseCode}&message=${redirectMessage}`);
      }

    } catch (error) {
      console.error('❌ Error processing VNPay return:', error);
      return res.redirect(`${process.env.CLIENT_URL || 'http://localhost:5173'}/payment/result?success=false&message=error`);
    }
  }
};

module.exports = paymentController;