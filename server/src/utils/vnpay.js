const crypto = require('crypto');
const qs = require('qs');
const moment = require('moment');

class VNPayService {
  constructor() {
    this.vnp_TmnCode = '63OJY9PS';
    this.vnp_HashSecret = 'NQZK0P1XV6D2DPYYPOL58PA9SMDVVZ14';
    this.vnp_Url = 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html';
    this.vnp_ReturnUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  }  createPaymentUrl(params) {
    try {
      // Set timezone like VNPay demo
      process.env.TZ = 'Asia/Ho_Chi_Minh';
      
      const {
        amount,
        orderInfo,
        orderId,
        returnUrl,
        ipAddr,
        bankCode
      } = params;

      console.log('🔍 VNPay createPaymentUrl params:', params);

      let date = new Date();
      let createDate = moment(date).format('YYYYMMDDHHmmss');
      
      // Get IP address exactly like VNPay demo
      let clientIpAddr = ipAddr;
      if (clientIpAddr === '::1' || clientIpAddr === '::ffff:127.0.0.1') {
        clientIpAddr = '127.0.0.1';
      }

      // Lấy phần orderId từ param gốc (ví dụ: "30_1750644963627" -> "30")
      let originalOrderId = orderId;
      if (typeof orderId === 'string' && orderId.includes('_')) {
        originalOrderId = orderId.split('_')[0];
      }
      
      // Locale
      let locale = 'vn';
      let currCode = 'VND';
      
      // Create vnp_Params object exactly like VNPay demo
      let vnp_Params = {};
      vnp_Params['vnp_Version'] = '2.1.0';
      vnp_Params['vnp_Command'] = 'pay';
      vnp_Params['vnp_TmnCode'] = this.vnp_TmnCode;
      vnp_Params['vnp_Locale'] = locale;
      vnp_Params['vnp_CurrCode'] = currCode;
      vnp_Params['vnp_TxnRef'] = originalOrderId; // Use original orderId
      vnp_Params['vnp_OrderInfo'] = 'Thanh toan cho ma GD:' + originalOrderId; // Simple format like demo
      vnp_Params['vnp_OrderType'] = 'other';
      vnp_Params['vnp_Amount'] = amount * 100; // Multiply by 100 like demo
      vnp_Params['vnp_ReturnUrl'] = returnUrl || `${this.vnp_ReturnUrl}/payment/vnpay-return`;
      vnp_Params['vnp_IpAddr'] = clientIpAddr;
      vnp_Params['vnp_CreateDate'] = createDate;
      
      // Chỉ thêm vnp_BankCode nếu có giá trị thực sự
      if(bankCode && bankCode !== null && bankCode !== '' && bankCode !== 'undefined'){
          vnp_Params['vnp_BankCode'] = bankCode;
      }

      console.log('🔧 VNPay params before sort:', vnp_Params);

      // Sort params exactly like VNPay demo
      vnp_Params = this.sortObject(vnp_Params);

      // Create signData exactly like VNPay demo
      let querystring = require('qs');
      let signData = querystring.stringify(vnp_Params, { encode: false });
      
      console.log('📝 VNPay signData:', signData);
      
      // Create secure hash exactly like VNPay demo
      let hmac = crypto.createHmac("sha512", this.vnp_HashSecret);
      let signed = hmac.update(Buffer.from(signData, 'utf-8')).digest("hex");
      
      console.log('🔐 VNPay secure hash:', signed);
      
      // Add secure hash to params
      vnp_Params['vnp_SecureHash'] = signed;
      
      // Create final URL exactly like VNPay demo
      let vnpUrl = this.vnp_Url + '?' + querystring.stringify(vnp_Params, { encode: false });

      console.log('🌐 Final VNPay URL:', vnpUrl);

      return {
        paymentUrl: vnpUrl,
        orderId: originalOrderId // Return original orderId for tracking
      };
    } catch (error) {
      console.error('❌ Error in createPaymentUrl:', error);
      throw error;
    }
  }verifyReturn(vnp_Params) {
    let secureHash = vnp_Params['vnp_SecureHash'];

    delete vnp_Params['vnp_SecureHash'];
    delete vnp_Params['vnp_SecureHashType'];

    vnp_Params = this.sortObject(vnp_Params);
      let querystring = require('qs');
    let signData = querystring.stringify(vnp_Params, { encode: false });
    let hmac = crypto.createHmac("sha512", this.vnp_HashSecret);
    let signed = hmac.update(Buffer.from(signData, 'utf-8')).digest("hex");

    if(secureHash === signed){
        return true;
    } else{
        return false;
    }
  }

  // sortObject function exactly like VNPay demo
  sortObject(obj) {
    let sorted = {};
    let str = [];
    let key;
    for (key in obj){
      if (obj.hasOwnProperty(key)) {
      str.push(encodeURIComponent(key));
      }
    }
    str.sort();
      for (key = 0; key < str.length; key++) {
          sorted[str[key]] = encodeURIComponent(obj[str[key]]).replace(/%20/g, "+");
      }      return sorted;
  }
}

module.exports = new VNPayService();
