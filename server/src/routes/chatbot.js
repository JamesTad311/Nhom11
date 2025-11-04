const express = require('express');
const router = express.Router();
const { Product, Category, Brand, Order } = require('../models');
const VietnameseNLP = require('../utils/VietnameseNLP');

// Khởi tạo NLP engine
const nlp = new VietnameseNLP();

// Hàm xử lý tin nhắn chatbot với NLP
const processChatbotMessage = async (message, userId = null) => {
  const msg = message.toLowerCase().trim();

  try {
    // Nếu là lựa chọn từ menu, xử lý trực tiếp
    if (isMenuOption(msg)) {
      return await handleMenuOption(msg);
    }    // Sử dụng NLP để phân tích tin nhắn
    const analysis = nlp.analyze(message);

    // Xử lý theo intent được phát hiện
    switch (analysis.intent) {
      case 'order_tracking':
        return await handleOrderTracking(analysis, userId);
      
      case 'promotion_inquiry':
        return await handlePromotionInquiry(analysis);
      
      case 'product_inquiry':
        return await handleProductInquiry(analysis);
      
      case 'latest_products':
        return await getLatestProducts();
      
      case 'shipping_inquiry':
        return await handleShippingInquiry(analysis);
      
      case 'payment_inquiry':
        return await handlePaymentInquiry(analysis);
      
      case 'return_inquiry':
        return await handleReturnInquiry(analysis);
      
      case 'contact_inquiry':
        return await handleContactInquiry(analysis);
      
      case 'greeting':
        return getGreetingResponse();
      
      case 'thanks':
        return getThanksResponse();
      
      default:
        // Nếu không hiểu, thử tìm kiếm sản phẩm
        if (analysis.confidence < 0.3) {
          return await handleProductSearch(message);
        }
        return getDefaultResponse();
    }
  } catch (error) {
    console.error('Chatbot processing error:', error);
    return {
      message: 'Xin lỗi, tôi đang gặp sự cố kỹ thuật. Vui lòng thử lại sau.',
      showOptions: true,
      options: getMainMenuOptions()
    };
  }
};

// Kiểm tra có phải là option menu không
const isMenuOption = (msg) => {
  const menuOptions = [
    'latest_products', 'current_promotions', 'upcoming_promotions', 
    'discount_promotions', 'shipping_promotions', 'birthday_promotions',
    'member_promotions', 'promotion_conditions', 'product_info', 
    'shipping_policy', 'payment_methods', 'return_policy', 'contact_support', 
    'men_clothing', 'women_clothing', 'shoes', 'accessories', 'main_menu'
  ];
  return menuOptions.includes(msg);
};

// Xử lý theo dõi đơn hàng
const handleOrderTracking = async (analysis, userId) => {
  const entities = analysis.entities;
  
  // Nếu có mã đơn hàng trong tin nhắn
  if (entities.order_id) {
    return await getOrderStatus(entities.order_id);
  }
  
  // Nếu có userId, lấy đơn hàng gần nhất
  if (userId) {
    return await getRecentOrders(userId);
  }
  
  // Yêu cầu cung cấp thông tin
  return {
    message: `Để kiểm tra tình trạng đơn hàng, bạn có thể:
    
1️⃣ Cung cấp mã đơn hàng (ví dụ: #ORD123456)
2️⃣ Cung cấp số điện thoại đặt hàng
3️⃣ Đăng nhập để xem đơn hàng của bạn

Bạn muốn làm cách nào?`,
    showOptions: true,
    options: [
      { text: '📱 Nhập số điện thoại', value: 'track_by_phone' },
      { text: '🔢 Nhập mã đơn hàng', value: 'track_by_code' },
      { text: '👤 Đăng nhập tài khoản', value: 'login_account' },
      { text: '🔙 Menu chính', value: 'main_menu' }
    ]
  };
};

// Lấy trạng thái đơn hàng
const getOrderStatus = async (orderId) => {
  try {
    // Sử dụng Sequelize syntax thay vì MongoDB
    const { Op } = require('sequelize');
    
    // Xử lý orderId có thể là ORD123 hoặc 123
    let searchId = orderId;
    if (typeof orderId === 'string' && orderId.toLowerCase().startsWith('ord')) {
      searchId = orderId.replace(/^ord/i, '');
    }
    if (typeof searchId === 'string' && searchId.startsWith('#')) {
      searchId = searchId.substring(1);
    }
    
    const order = await Order.findOne({ 
      where: {
        [Op.or]: [
          { id: searchId },
          { id: orderId }
        ]
      },
      include: [
        {
          model: require('../models').OrderStatus,
          as: 'OrderStatus'
        }
      ]
    });

    if (!order) {
      return {
        message: `❌ Không tìm thấy đơn hàng với mã: ${orderId}
        
Vui lòng kiểm tra lại mã đơn hàng hoặc liên hệ hotline để được hỗ trợ.`,
        showOptions: true,
        options: [
          { text: '📞 Liên hệ hỗ trợ', value: 'contact_support' },
          { text: '🔄 Thử lại', value: 'order_tracking' },
          { text: '🔙 Menu chính', value: 'main_menu' }
        ]
      };
    }

    // Tạo order code từ id
    const orderCode = `ORD${order.id.toString().padStart(6, '0')}`;
    const statusText = getOrderStatusText(order.OrderStatus?.name);
    const createdDate = new Date(order.created_at).toLocaleDateString('vi-VN');
    
    return {
      message: `📦 THÔNG TIN ĐƠN HÀNG: ${orderCode}

🏷️ Trạng thái: ${statusText}
📅 Ngày đặt: ${createdDate}
💰 Tổng tiền: ${order.total_amount?.toLocaleString('vi-VN')}đ
� Ghi chú: ${order.note || 'Không có'}

${getOrderProgressMessage(order.OrderStatus?.name)}`,
      showOptions: true,
      options: [
        { text: '📱 Liên hệ shipper', value: 'contact_shipper' },
        { text: '📞 Hỗ trợ khách hàng', value: 'contact_support' },
        { text: '🔙 Menu chính', value: 'main_menu' }
      ]
    };
  } catch (error) {
    console.error('Error in getOrderStatus:', error);
    return {
      message: 'Xin lỗi, không thể truy xuất thông tin đơn hàng lúc này. Vui lòng liên hệ hotline để được hỗ trợ.',
      showOptions: true,
      options: [
        { text: '📞 Liên hệ hỗ trợ', value: 'contact_support' },
        { text: '🔙 Menu chính', value: 'main_menu' }
      ]
    };
  }
};

// Lấy đơn hàng gần nhất của user
const getRecentOrders = async (userId) => {  try {
    const orders = await Order.findAll({
      where: { user_id: userId },
      include: [
        {
          model: require('../models').OrderStatus,
          as: 'OrderStatus'
        }
      ],
      order: [['created_at', 'DESC']],
      limit: 3
    });

    if (orders.length === 0) {
      return {
        message: '📦 Bạn chưa có đơn hàng nào. Hãy mua sắm ngay!',
        showOptions: true,
        options: [
          { text: '🛍️ Xem sản phẩm', value: 'latest_products' },
          { text: '🎉 Khuyến mãi', value: 'current_promotions' },
          { text: '🔙 Menu chính', value: 'main_menu' }        ]
      };
    }

    let ordersList = '📦 CÁC ĐƠN HÀNG GẦN NHẤT:\n\n';
    orders.forEach((order, index) => {
      const statusText = getOrderStatusText(order.OrderStatus?.name);
      const date = new Date(order.created_at).toLocaleDateString('vi-VN');
      const orderCode = `ORD${order.id.toString().padStart(6, '0')}`;
      
      ordersList += `${index + 1}. ${orderCode}\n`;
      ordersList += `   📅 ${date} | ${statusText}\n`;
      ordersList += `   💰 ${order.total_amount?.toLocaleString('vi-VN')}đ\n\n`;
    });

    return {
      message: ordersList,
      showOptions: true,
      options: [
        { text: '📋 Xem chi tiết đơn', value: 'order_details' },
        { text: '📞 Liên hệ hỗ trợ', value: 'contact_support' },
        { text: '🔙 Menu chính', value: 'main_menu' }
      ]
    };
  } catch (error) {
    console.error('Error in getRecentOrders:', error);
    return {
      message: 'Xin lỗi, không thể truy xuất danh sách đơn hàng lúc này. Vui lòng liên hệ hotline để được hỗ trợ.',
      showOptions: true,
      options: [
        { text: '📞 Liên hệ hỗ trợ', value: 'contact_support' },
        { text: '🔙 Menu chính', value: 'main_menu' }
      ]
    };
  }
};

// Xử lý khuyến mãi
const handlePromotionInquiry = async (analysis) => {
  const questionType = analysis.questionType;
  const entities = analysis.entities;
  const normalizedText = analysis.normalizedText;
  
  // Kiểm tra loại khuyến mãi cụ thể
  if (normalizedText.includes('giảm giá') || normalizedText.includes('discount')) {
    return getDiscountPromotions();
  }
  
  if (normalizedText.includes('freeship') || normalizedText.includes('miễn phí ship')) {
    return getShippingPromotions();
  }
  
  if (normalizedText.includes('sinh nhật') || normalizedText.includes('birthday')) {
    return getBirthdayPromotions();
  }
  
  if (normalizedText.includes('thành viên') || normalizedText.includes('member')) {
    return getMemberPromotions();
  }
  
  if (questionType === 'when' || normalizedText.includes('sắp tới') || normalizedText.includes('tương lai')) {
    return getUpcomingPromotions();
  }
  
  if (normalizedText.includes('điều kiện') || normalizedText.includes('áp dụng')) {
    return getPromotionConditions();
  }
  
  // Nếu câu hỏi quá chung chung, hỏi ngược lại
  if (analysis.confidence < 0.5 || normalizedText.length < 10) {
    return askForPromotionDetails();
  }
  
  return getCurrentPromotions();
};

// Khuyến mãi sắp tới
const getUpcomingPromotions = () => {
  return {
    message: `🚀 KHUYẾN MÃI SẮP DIỄN RA

🌟 SUMMER SALE 2025
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📅 Thời gian: 15/07 - 31/07/2025
🔥 Ưu đãi:
• Giảm đến 50% toàn bộ sản phẩm hè
• Mua 2 tặng 1 cho áo thun  
• Free ship toàn quốc 0đ
🎯 Áp dụng: Tất cả khách hàng

📚 BACK TO SCHOOL
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📅 Thời gian: 01/08 - 15/08/2025
🎒 Ưu đãi:
• Giảm 30% đồng phục học sinh
• Giảm 25% túi xách, balo
• Flash sale 12h mỗi ngày
🎓 Đặc biệt: Tặng bút khi mua túi

🔔 Đăng ký nhận thông báo để không bỏ lỡ!
📱 Nhận mã giảm giá 50K khi đăng ký`,
    showOptions: true,
    options: [
      { text: '🔔 Đăng ký nhận thông báo', value: 'subscribe_promo' },
      { text: '🎉 Khuyến mãi hiện tại', value: 'current_promotions' },
      { text: '💰 Điều kiện áp dụng', value: 'promotion_conditions' },
      { text: '🔙 Menu chính', value: 'main_menu' }
    ]
  };
};

// Xử lý câu hỏi về sản phẩm
const handleProductInquiry = async (analysis) => {
  const entities = analysis.entities;
  
  // Nếu có tên sản phẩm cụ thể
  if (entities.product_name) {
    return await searchSpecificProduct(entities.product_name);
  }
  
  // Nếu hỏi về giá
  if (analysis.questionType === 'how_much') {
    return getPriceRangeInfo();
  }
  
  // Nếu hỏi về size/màu
  if (entities.size || entities.color) {
    return await getProductVariations(entities);
  }
  
  return getProductInfoOptions();
};

// Tìm sản phẩm cụ thể
const searchSpecificProduct = async (productName) => {
  try {
    const { Op } = require('sequelize');    const products = await Product.findAll({
      where: {
        status: 'active',
        name: { [Op.like]: `%${productName}%` }
      },
      include: [
        {
          model: require('../models').Category,
          attributes: ['name']
        },
        {
          model: require('../models').Brand,
          attributes: ['name']
        }
      ],
      limit: 3
    });

    if (products.length === 0) {
      return {
        message: `❌ Không tìm thấy sản phẩm "${productName}". Bạn có thể thử:`,
        showOptions: true,
        options: [
          { text: '🔍 Tìm sản phẩm khác', value: 'product_search' },
          { text: '🛍️ Sản phẩm mới nhất', value: 'latest_products' },
          { text: '📱 Xem theo danh mục', value: 'product_info' },
          { text: '🔙 Menu chính', value: 'main_menu' }
        ]
      };
    }

    let result = `🔍 TÌM THẤY SẢN PHẨM "${productName.toUpperCase()}":\n\n`;
    products.forEach((product, index) => {
      result += `${index + 1}. ${product.name}\n`;
      result += `   💰 ${product.sale_price ? product.sale_price.toLocaleString('vi-VN') : product.original_price.toLocaleString('vi-VN')}đ\n`;
      result += `   🏷️ ${product.Category?.name || 'N/A'}\n`;
      result += `   ⭐ ${product.Brand?.name || 'N/A'}\n\n`;
    });

    return {
      message: result,
      showOptions: true,
      options: [
        { text: '👀 Xem chi tiết', value: 'product_details' },
        { text: '🛒 Hướng dẫn mua hàng', value: 'how_to_order' },
        { text: '🔍 Tìm sản phẩm khác', value: 'product_search' },
        { text: '🔙 Menu chính', value: 'main_menu' }
      ]
    };
  } catch (error) {
    console.error('Error in searchSpecificProduct:', error);
    return {
      message: 'Xin lỗi, không thể tìm kiếm sản phẩm lúc này. Vui lòng thử lại sau.',
      showOptions: true,
      options: [
        { text: '🔄 Thử lại', value: 'product_search' },
        { text: '🔙 Menu chính', value: 'main_menu' }
      ]
    };
  }
};

// Lấy sản phẩm mới nhất
const getLatestProducts = async () => {
  try {
    const products = await Product.findAll({
      where: { status: 'active' },
      include: [
        {
          model: require('../models').Category,
          attributes: ['name']
        },
        {
          model: require('../models').Brand,
          attributes: ['name']
        }
      ],
      order: [['created_at', 'DESC']],
      limit: 5
    });

    if (products.length === 0) {
      return {
        message: 'Hiện tại chúng tôi đang cập nhật sản phẩm mới. Vui lòng quay lại sau!',
        showOptions: true,
        options: getMainMenuOptions()
      };
    }

    let productList = 'Các sản phẩm mới nhất của chúng tôi:\n\n';
    products.forEach((product, index) => {
      productList += `${index + 1}. ${product.name}\n`;
      productList += `   - Giá: ${product.sale_price ? product.sale_price.toLocaleString('vi-VN') : product.original_price.toLocaleString('vi-VN')}đ\n`;
      productList += `   - Danh mục: ${product.Category?.name || 'N/A'}\n`;
      productList += `   - Thương hiệu: ${product.Brand?.name || 'N/A'}\n\n`;
    });

    productList += 'Bạn có muốn xem chi tiết sản phẩm nào không?';

    return {
      message: productList,
      showOptions: true,
      options: getMainMenuOptions()
    };
  } catch (error) {
    console.error('Error in getLatestProducts:', error);
    return {
      message: 'Xin lỗi, không thể tải danh sách sản phẩm lúc này. Vui lòng thử lại sau.',
      showOptions: true,
      options: getMainMenuOptions()
    };
  }
};

// Lấy khuyến mãi hiện tại
const getCurrentPromotions = async () => {
  try {
    // Giả sử bạn có model Promotion, nếu không thì tạo dữ liệu mẫu
    const promotions = [
      {
        title: 'MEGA SALE THÁNG 6',
        description: 'Giảm 30% toàn bộ sản phẩm thời trang mùa hè',
        discountPercent: 30,
        validUntil: '2025-06-30',
        minOrder: 300000,
        code: 'SUMMER30'
      },
      {
        title: 'FREESHIP TOÀN QUỐC',
        description: 'Miễn phí giao hàng cho đơn từ 500.000đ',
        discountPercent: 0,
        validUntil: '2025-12-31',
        minOrder: 500000,
        code: 'FREESHIP500'
      },
      {
        title: 'FLASH SALE CUỐI TUẦN',
        description: 'Giảm 50% cho 100 sản phẩm đầu tiên',
        discountPercent: 50,
        validUntil: '2025-06-30',
        minOrder: 0,
        code: 'FLASH50'
      }
    ];

    if (promotions.length === 0) {
      return {
        message: `😔 Hiện tại chúng tôi chưa có chương trình khuyến mãi nào đang diễn ra.

🔔 Đăng ký nhận thông báo để được cập nhật sớm nhất về các ưu đãi mới!
📱 Hoặc theo dõi fanpage để không bỏ lỡ flash sale bất ngờ.`,
        showOptions: true,
        options: [
          { text: '🔔 Đăng ký thông báo', value: 'subscribe_promo' },
          { text: '📱 Theo dõi fanpage', value: 'follow_fanpage' },
          { text: '🚀 Khuyến mãi sắp tới', value: 'upcoming_promotions' },
          { text: '🔙 Menu chính', value: 'main_menu' }
        ]
      };
    }    let promotionText = `🎉 KHUYẾN MÃI ĐANG DIỄN RA

🔥 ƯU ĐÃI HOT NHẤT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

`;

    promotions.forEach((promo, index) => {
      promotionText += `🌟 ${promo.title}\n`;
      promotionText += `📝 ${promo.description}\n`;
      
      if (promo.discountPercent > 0) {
        promotionText += `💥 Giảm: ${promo.discountPercent}%\n`;
      }
      
      if (promo.minOrder > 0) {
        promotionText += `💰 Đơn tối thiểu: ${promo.minOrder.toLocaleString('vi-VN')}đ\n`;
      }
      
      if (promo.code) {
        promotionText += `🎫 Mã: ${promo.code}\n`;
      }
      
      promotionText += `⏰ Có hiệu lực đến: ${new Date(promo.validUntil).toLocaleDateString('vi-VN')}\n`;
        if (index < promotions.length - 1) {
        promotionText += `\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
      }
    });

    promotionText += `\n\n💡 CÁCH SỬ DỤNG MÃ:
1️⃣ Thêm sản phẩm vào giỏ hàng
2️⃣ Nhập mã tại trang thanh toán
3️⃣ Nhấn "Áp dụng" để nhận ưu đãi

🎯 Lưu ý: Mỗi mã chỉ sử dụng 1 lần/khách hàng`;

    return {
      message: promotionText,
      showOptions: true,
      options: [
        { text: '💰 Điều kiện áp dụng', value: 'promotion_conditions' },
        { text: '🛒 Mua ngay', value: 'shop_now' },
        { text: '🚀 Khuyến mãi sắp tới', value: 'upcoming_promotions' },
        { text: '🔙 Menu chính', value: 'main_menu' }
      ]
    };
  } catch (error) {
    console.error('Error in getCurrentPromotions:', error);
    return {
      message: 'Xin lỗi, không thể tải thông tin khuyến mãi lúc này. Vui lòng liên hệ hotline để được tư vấn trực tiếp.',
      showOptions: true,
      options: [
        { text: '📞 Liên hệ hotline', value: 'contact_support' },
        { text: '🔄 Thử lại', value: 'current_promotions' },
        { text: '🔙 Menu chính', value: 'main_menu' }
      ]
    };
  }
};

// Tùy chọn thông tin sản phẩm
const getProductInfoOptions = () => {
  return {
    message: 'Bạn muốn tìm hiểu về loại sản phẩm nào?',
    showOptions: true,
    options: [
      { text: '👔 Quần áo nam', value: 'men_clothing' },
      { text: '👗 Quần áo nữ', value: 'women_clothing' },
      { text: '👟 Giày dép', value: 'shoes' },
      { text: '👜 Phụ kiện', value: 'accessories' },
      { text: '🔙 Quay lại menu chính', value: 'main_menu' }
    ]
  };
};

// Chính sách giao hàng
const getShippingPolicy = () => {
  return {
    message: `📦 CHÍNH SÁCH GIAO HÀNG:

• Giao hàng toàn quốc
• Thời gian giao hàng: 2-5 ngày làm việc
• Phí ship: 30.000đ (Miễn phí cho đơn từ 500.000đ)
• Giao hàng nhanh trong ngày tại TP.HCM và Hà Nội
• Kiểm tra hàng trước khi thanh toán
• Hỗ trợ đổi/trả trong 7 ngày

Bạn có câu hỏi gì khác không?`,
    showOptions: true,
    options: getMainMenuOptions()
  };
};

// Phương thức thanh toán
const getPaymentMethods = () => {
  return {
    message: `💳 PHƯƠNG THỨC THANH TOÁN:

• Thanh toán khi nhận hàng (COD)
• Chuyển khoản ngân hàng
• Ví điện tử: MoMo, ZaloPay
• Thẻ tín dụng/ghi nợ
• VNPay, PayPal

Tất cả giao dịch đều được bảo mật tuyệt đối!`,
    showOptions: true,
    options: getMainMenuOptions()
  };
};

// Chính sách đổi trả
const getReturnPolicy = () => {
  return {
    message: `🔄 CHÍNH SÁCH ĐỔI TRẢ:

• Đổi/trả trong vòng 7 ngày kể từ khi nhận hàng
• Sản phẩm còn nguyên tem, mác, chưa qua sử dụng
• Miễn phí đổi size (1 lần/đơn hàng)
• Hoàn tiền 100% nếu lỗi từ shop
• Hỗ trợ đổi/trả tại tất cả cửa hàng

Liên hệ hotline để được hỗ trợ nhanh nhất!`,
    showOptions: true,
    options: getMainMenuOptions()
  };
};

// Thông tin liên hệ
const getContactSupport = () => {
  return {
    message: `📞 THÔNG TIN LIÊN HỆ:

• Hotline: 1900-1234 (8:00 - 22:00)
• Email: support@yourstore.com
• Facebook: fb.com/yourstore
• Zalo: 0901234567
• Website: yourstore.com

Đội ngũ chăm sóc khách hàng luôn sẵn sàng hỗ trợ 24/7!`,
    showOptions: true,
    options: getMainMenuOptions()
  };
};

// Tìm kiếm sản phẩm
const searchProducts = async (query) => {
  try {
    const { Op } = require('sequelize');
    const products = await Product.findAll({
      where: {
        status: 'active',
        [Op.or]: [
          { name: { [Op.like]: `%${query}%` } },
          { short_description: { [Op.like]: `%${query}%` } }
        ]
      },
      include: [
        {
          model: require('../models').Category,
          attributes: ['name']
        },
        {
          model: require('../models').Brand,
          attributes: ['name']
        }
      ],
      limit: 3
    });

    if (products.length === 0) {
      return {
        message: 'Không tìm thấy sản phẩm phù hợp. Bạn có thể thử từ khóa khác hoặc xem sản phẩm mới nhất.',
        showOptions: true,
        options: getMainMenuOptions()
      };
    }

    let result = `Tìm thấy ${products.length} sản phẩm:\n\n`;
    products.forEach((product, index) => {
      result += `${index + 1}. ${product.name}\n`;
      result += `   - Giá: ${product.sale_price ? product.sale_price.toLocaleString('vi-VN') : product.original_price.toLocaleString('vi-VN')}đ\n`;
      result += `   - Danh mục: ${product.Category?.name || 'N/A'}\n\n`;
    });

    return {
      message: result,
      showOptions: true,
      options: getMainMenuOptions()
    };
  } catch (error) {
    console.error('Error in searchProducts:', error);
    return {
      message: 'Xin lỗi, không thể tìm kiếm sản phẩm lúc này. Vui lòng thử lại sau.',
      showOptions: true,
      options: getMainMenuOptions()
    };
  }
};

// Phản hồi mặc định
const getDefaultResponse = () => {
  return {
    message: 'Tôi chưa hiểu câu hỏi của bạn. Hãy chọn một trong các tùy chọn bên dưới hoặc nhập từ khóa cụ thể để tìm sản phẩm.',
    showOptions: true,
    options: getMainMenuOptions()
  };
};

// Lấy sản phẩm theo danh mục
const getProductsByCategory = async (categoryType) => {
  try {
    const { Op } = require('sequelize');
    let categoryFilter = {};
    let categoryName = '';
    
    switch (categoryType) {
      case 'men':
        categoryFilter = { name: { [Op.like]: '%nam%' } };
        categoryName = 'nam';
        break;
      case 'women':
        categoryFilter = { name: { [Op.like]: '%nữ%' } };
        categoryName = 'nữ';
        break;
      case 'shoes':
        categoryFilter = { name: { [Op.like]: '%giày%' } };
        categoryName = 'giày dép';
        break;
      case 'accessories':
        categoryFilter = { name: { [Op.like]: '%phụ kiện%' } };
        categoryName = 'phụ kiện';
        break;
    }

    const categories = await Category.findAll({ where: categoryFilter });
    const categoryIds = categories.map(cat => cat.id);      const products = await Product.findAll({ 
      where: {
        status: 'active',
        category_id: { [Op.in]: categoryIds }
      },
      include: [
        {
          model: require('../models').Category,
          attributes: ['name']
        },
        {
          model: require('../models').Brand,
          attributes: ['name']
        }
      ],
      limit: 5
    });

    if (products.length === 0) {
      return {
        message: `Hiện tại chúng tôi chưa có sản phẩm ${categoryName}. Vui lòng xem các danh mục khác!`,
        showOptions: true,
        options: getMainMenuOptions()
      };
    }

    let productList = `Các sản phẩm ${categoryName} nổi bật:\n\n`;
    products.forEach((product, index) => {
      productList += `${index + 1}. ${product.name}\n`;
      productList += `   - Giá: ${product.sale_price ? product.sale_price.toLocaleString('vi-VN') : product.original_price.toLocaleString('vi-VN')}đ\n`;
      productList += `   - Thương hiệu: ${product.Brand?.name || 'N/A'}\n\n`;
    });

    return {
      message: productList,
      showOptions: true,
      options: [
        { text: '📱 Xem thêm danh mục', value: 'product_info' },
        { text: '🔙 Menu chính', value: 'main_menu' }
      ]
    };
  } catch (error) {
    console.error('Error in getProductsByCategory:', error);
    return {
      message: `Xin lỗi, không thể tải sản phẩm ${categoryType} lúc này. Vui lòng thử lại sau.`,
      showOptions: true,
      options: getMainMenuOptions()
    };
  }
};

// Menu chính
const getMainMenu = () => {
  return {
    message: 'Bạn muốn tìm hiểu điều gì?',
    showOptions: true,
    options: getMainMenuOptions()
  };
};

// Menu chính
const getMainMenuOptions = () => {
  return [
    { text: '🛍️ Sản phẩm mới nhất', value: 'latest_products' },
    { text: '🎉 Khuyến mãi hiện tại', value: 'current_promotions' },
    { text: '📱 Thông tin sản phẩm', value: 'product_info' },
    { text: '🚚 Chính sách giao hàng', value: 'shipping_policy' }
  ];
};

// API endpoint
router.post('/', async (req, res) => {
  try {
    const { message, sessionId, userId } = req.body;
    
    if (!message) {
      return res.status(400).json({ 
        message: 'Vui lòng nhập tin nhắn.',
        showOptions: true,
        options: getMainMenuOptions()
      });
    }    // Log để debug
    const response = await processChatbotMessage(message, userId);
    
    // Log response
    res.json(response);
  } catch (error) {
    console.error('Chatbot API error:', error);
    res.status(500).json({ 
      message: 'Xin lỗi, hệ thống đang gặp sự cố. Vui lòng thử lại sau hoặc liên hệ hotline 1900-1234 để được hỗ trợ trực tiếp.',
      showOptions: true,
      options: [
        { text: '📞 Liên hệ hotline', value: 'contact_support' },
        { text: '🔄 Thử lại', value: 'main_menu' }
      ]
    });
  }
});

module.exports = router;

// Helper functions for NLP responses

// Xử lý menu options
const handleMenuOption = async (option) => {
  switch (option) {
    case 'latest_products':
      return await getLatestProducts();
    case 'current_promotions':
      return await getCurrentPromotions();
    case 'upcoming_promotions':
      return getUpcomingPromotions();
    case 'discount_promotions':
      return getDiscountPromotions();
    case 'shipping_promotions':
      return getShippingPromotions();
    case 'birthday_promotions':
      return getBirthdayPromotions();
    case 'member_promotions':
      return getMemberPromotions();
    case 'promotion_conditions':
      return getPromotionConditions();
    case 'product_info':
      return getProductInfoOptions();
    case 'shipping_policy':
      return getShippingPolicy();
    case 'payment_methods':
      return getPaymentMethods();
    case 'return_policy':
      return getReturnPolicy();
    case 'contact_support':
      return getContactSupport();
    case 'men_clothing':
      return await getProductsByCategory('men');
    case 'women_clothing':
      return await getProductsByCategory('women');
    case 'shoes':
      return await getProductsByCategory('shoes');
    case 'accessories':
      return await getProductsByCategory('accessories');
    case 'main_menu':
      return getMainMenu();
    default:
      return getDefaultResponse();
  }
};

// Phản hồi chào hỏi
const getGreetingResponse = () => {
  const greetings = [
    'Xin chào! Tôi là trợ lý ảo của shop. Tôi có thể giúp bạn tìm hiểu về sản phẩm, đơn hàng, và các chính sách của shop.',
    'Chào bạn! Rất vui được hỗ trợ bạn hôm nay. Bạn cần tôi giúp gì?',
    'Hello! Chào mừng bạn đến với shop. Tôi có thể hỗ trợ bạn những vấn đề gì?'
  ];
  
  const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];
  
  return {
    message: randomGreeting,
    showOptions: true,
    options: getMainMenuOptions()
  };
};

// Phản hồi cảm ơn
const getThanksResponse = () => {
  const responses = [
    'Không có gì! Tôi luôn sẵn sàng hỗ trợ bạn. Còn cần giúp gì khác không?',
    'Rất vui được giúp đỡ bạn! Hãy liên hệ bất cứ khi nào cần hỗ trợ.',
    'Cảm ơn bạn! Chúc bạn có trải nghiệm mua sắm tuyệt vời.'
  ];
  
  const randomResponse = responses[Math.floor(Math.random() * responses.length)];
  
  return {
    message: randomResponse,
    showOptions: true,
    options: [
      { text: '🛍️ Tiếp tục mua sắm', value: 'latest_products' },
      { text: '📞 Liên hệ hỗ trợ', value: 'contact_support' },
      { text: '🔙 Menu chính', value: 'main_menu' }
    ]
  };
};

// Xử lý giao hàng
const handleShippingInquiry = (analysis) => {
  if (analysis.questionType === 'how_much') {
    return {
      message: `💰 PHÍ GIAO HÀNG:

🚚 Nội thành: 25.000đ
🚛 Ngoại thành: 35.000đ  
🛵 Giao nhanh 2H: 45.000đ
🆓 MIỄN PHÍ cho đơn từ 500.000đ

Thời gian giao hàng: 1-3 ngày làm việc`,
      showOptions: true,
      options: getMainMenuOptions()
    };
  }
  
  if (analysis.questionType === 'when') {
    return {
      message: `⏰ THỜI GIAN GIAO HÀNG:

🏃‍♂️ Giao nhanh 2H: Trong ngày (nội thành)
🚚 Giao tiêu chuẩn: 1-2 ngày (nội thành)
🚛 Liên tỉnh: 2-5 ngày làm việc

📞 Shipper sẽ gọi trước 30 phút khi giao hàng`,
      showOptions: true,
      options: getMainMenuOptions()
    };
  }
  
  return getShippingPolicy();
};

// Xử lý thanh toán
const handlePaymentInquiry = (analysis) => {
  if (analysis.normalizedText.includes('cod')) {
    return {
      message: `💰 THANH TOÁN KHI NHẬN HÀNG (COD):

✅ Thanh toán trực tiếp cho shipper
✅ Kiểm tra hàng trước khi trả tiền
✅ Áp dụng toàn quốc
✅ Phí COD: 0đ

⚠️ Lưu ý: Vui lòng chuẩn bị đủ tiền mặt khi nhận hàng`,
      showOptions: true,
      options: [
        { text: '💳 Xem phương thức khác', value: 'payment_methods' },
        { text: '🛒 Hướng dẫn đặt hàng', value: 'how_to_order' },
        { text: '🔙 Menu chính', value: 'main_menu' }
      ]
    };
  }
  
  return getPaymentMethods();
};

// Xử lý đổi trả
const handleReturnInquiry = (analysis) => {
  if (analysis.sentiment === 'negative') {
    return {
      message: `😔 Tôi hiểu bạn gặp vấn đề với sản phẩm. Chúng tôi sẽ hỗ trợ bạn ngay!

🔄 QUY TRÌNH ĐỔI TRẢ NHANH:

1️⃣ Liên hệ hotline: 1900-1234
2️⃣ Cung cấp mã đơn hàng
3️⃣ Mô tả vấn đề
4️⃣ Chúng tôi sẽ đến lấy hàng FREE

⏰ Xử lý trong 24h làm việc`,
      showOptions: true,
      options: [
        { text: '📞 Gọi hotline ngay', value: 'contact_support' },
        { text: '📧 Gửi email khiếu nại', value: 'send_complaint' },
        { text: '💬 Chat với tư vấn viên', value: 'live_chat' }
      ]
    };
  }
  
  return getReturnPolicy();
};

// Xử lý liên hệ
const handleContactInquiry = (analysis) => {
  if (analysis.questionType === 'when') {
    return {
      message: `⏰ GIỜ LÀM VIỆC:

📞 Hotline: 08:00 - 22:00 (Thứ 2 - CN)
💬 Chat online: 08:00 - 18:00 (T2 - T6)
📧 Email: Phản hồi trong 2-4h
🏪 Cửa hàng: 08:00 - 21:00 hằng ngày

🚨 KHẨN CẤP: Hotline 24/7 cho đơn hàng`,
      showOptions: true,
      options: [
        { text: '📞 Gọi ngay', value: 'call_hotline' },
        { text: '💬 Chat online', value: 'live_chat' },
        { text: '🔙 Menu chính', value: 'main_menu' }
      ]
    };
  }
  
  return getContactSupport();
};

// Tìm kiếm sản phẩm thông minh
const handleProductSearch = async (query) => {
  try {
    const { Op } = require('sequelize');
    const products = await Product.findAll({
      where: {
        status: 'active',
        [Op.or]: [
          { name: { [Op.like]: `%${query}%` } },
          { short_description: { [Op.like]: `%${query}%` } }
        ]
      },
      include: [
        {
          model: require('../models').Category,
          attributes: ['name']
        },
        {
          model: require('../models').Brand,
          attributes: ['name']
        }
      ],
      limit: 3
    });

    if (products.length === 0) {
      return {
        message: `🔍 Không tìm thấy sản phẩm với từ khóa "${query}".

Bạn có thể thử:
• Từ khóa khác (ví dụ: áo, quần, giày...)
• Tên thương hiệu cụ thể
• Hoặc xem sản phẩm theo danh mục`,
        showOptions: true,
        options: [
          { text: '🛍️ Sản phẩm mới nhất', value: 'latest_products' },
          { text: '📱 Xem theo danh mục', value: 'product_info' },
          { text: '🎉 Khuyến mãi hiện tại', value: 'current_promotions' },
          { text: '🔙 Menu chính', value: 'main_menu' }
        ]
      };
    }

    let result = `🔍 TÌM KIẾM: "${query}"\n\n`;
    products.forEach((product, index) => {
      result += `${index + 1}. ${product.name}\n`;
      result += `   💰 ${product.sale_price ? product.sale_price.toLocaleString('vi-VN') : product.original_price.toLocaleString('vi-VN')}đ\n`;
      result += `   🏷️ ${product.Category?.name || 'N/A'}\n\n`;
    });

    return {
      message: result,
      showOptions: true,
      options: [
        { text: '👀 Xem chi tiết', value: 'product_details' },
        { text: '🔍 Tìm sản phẩm khác', value: 'product_search' },
        { text: '🔙 Menu chính', value: 'main_menu' }
      ]
    };
  } catch (error) {
    console.error('Error in handleProductSearch:', error);
    return {
      message: 'Xin lỗi, không thể tìm kiếm sản phẩm lúc này. Vui lòng thử lại sau.',
      showOptions: true,
      options: getMainMenuOptions()
    };
  }
};

// Lấy thông tin khoảng giá
const getPriceRangeInfo = () => {
  return {
    message: `💰 KHOẢNG GIÁ SẢN PHẨM:

👕 Áo thun: 150.000đ - 350.000đ
👔 Áo sơ mi: 250.000đ - 600.000đ  
👖 Quần jeans: 300.000đ - 800.000đ
👗 Váy đầm: 200.000đ - 1.200.000đ
👟 Giày sneaker: 400.000đ - 1.500.000đ
👜 Túi xách: 180.000đ - 900.000đ

🎉 Thường xuyên có khuyến mãi 10-50%!`,
    showOptions: true,
    options: [
      { text: '🎉 Xem khuyến mãi', value: 'current_promotions' },
      { text: '🛍️ Xem sản phẩm', value: 'latest_products' },
      { text: '🔙 Menu chính', value: 'main_menu' }
    ]
  };
};

// Lấy biến thể sản phẩm
const getProductVariations = async (entities) => {
  let message = '📏 THÔNG TIN SIZE & MÀU SẮC:\n\n';
  
  if (entities.size) {
    message += `📏 SIZE ${entities.size.toUpperCase()}:\n`;
    message += `• Có sẵn tại hầu hết sản phẩm\n`;
    message += `• Bảng size chi tiết trên từng sản phẩm\n`;
    message += `• Hỗ trợ đổi size miễn phí 1 lần\n\n`;
  }
  
  if (entities.color) {
    message += `🎨 MÀU ${entities.color.toUpperCase()}:\n`;
    message += `• Kiểm tra tình trạng còn hàng theo sản phẩm\n`;
    message += `• Màu sắc có thể chênh lệch nhẹ so với ảnh\n`;
    message += `• Hỗ trợ xem ảnh thật qua chat\n\n`;
  }
  
  message += '💡 Mẹo: Liên hệ tư vấn viên để được tư vấn size và màu phù hợp!';
  
  return {
    message,
    showOptions: true,
    options: [
      { text: '💬 Chat tư vấn', value: 'live_chat' },
      { text: '📏 Bảng size', value: 'size_chart' },
      { text: '🔙 Menu chính', value: 'main_menu' }
    ]
  };
};

// Helper functions for order status
const getOrderStatusText = (status) => {
  const statusMap = {
    'Pending': '⏳ Chờ xử lý',
    'Confirmed': '✅ Đã xác nhận',
    'Processing': '📦 Đang xử lý',
    'Shipping': '🚚 Đang giao hàng',
    'Delivered': '✅ Đã giao hàng',
    'Cancelled': '❌ Đã hủy',
    'Returned': '🔄 Đã trả hàng'
  };
  
  return statusMap[status] || '❓ Không xác định';
};

const getOrderProgressMessage = (status) => {
  const progressMap = {
    'Pending': '⏳ Đơn hàng đang chờ xử lý. Chúng tôi sẽ xác nhận trong 30 phút.',
    'Confirmed': '✅ Đơn hàng đã được xác nhận. Đang chuẩn bị hàng.',
    'Processing': '📦 Đang đóng gói sản phẩm. Sẽ giao trong 1-2 ngày.',
    'Shipping': '🚚 Đơn hàng đang trên đường giao đến bạn!',
    'Delivered': '🎉 Đơn hàng đã được giao thành công. Cảm ơn bạn!',
    'Cancelled': '❌ Đơn hàng đã bị hủy. Liên hệ để biết thêm chi tiết.',
    'Returned': '🔄 Đơn hàng đã được trả. Hoàn tiền trong 3-5 ngày.'
  };
  
  return progressMap[status] || '';
};

// Hỏi chi tiết về khuyến mãi khi thông tin chưa đầy đủ
const askForPromotionDetails = () => {
  return {
    message: `🤔 Tôi muốn hỗ trợ bạn tốt nhất về khuyến mãi! 

Bạn muốn biết cụ thể về:`,
    showOptions: true,
    options: [
      { text: '💰 Khuyến mãi giảm giá', value: 'discount_promotions' },
      { text: '🚚 Khuyến mãi freeship', value: 'shipping_promotions' },
      { text: '🎂 Ưu đãi sinh nhật', value: 'birthday_promotions' },
      { text: '👑 Ưu đãi thành viên', value: 'member_promotions' },
      { text: '🚀 Khuyến mãi sắp tới', value: 'upcoming_promotions' },
      { text: '📋 Tất cả khuyến mãi', value: 'current_promotions' }
    ]
  };
};

// Khuyến mãi giảm giá
const getDiscountPromotions = () => {
  return {
    message: `💰 KHUYẾN MÃI GIẢM GIÁ

🔥 MEGA DISCOUNT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎯 Giảm 30% toàn bộ sản phẩm
📝 Mã: SUMMER30
💰 Đơn tối thiểu: 300.000đ
⏰ Đến 30/06/2025

⚡ FLASH SALE 50%
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎯 Giảm 50% - Chỉ 100 sản phẩm đầu
📝 Mã: FLASH50
💰 Không giới hạn đơn hàng
⏰ Chỉ cuối tuần (T7-CN)

💡 CÁCH NHẬN MÃ GIẢM GIÁ:
• Đăng ký thành viên: Tặng mã 100K
• Sinh nhật: Tặng mã 200K (30 ngày)
• Mời bạn: Cả 2 nhận mã 50K`,
    showOptions: true,
    options: [
      { text: '🛒 Mua ngay', value: 'shop_now' },
      { text: '🎁 Nhận mã miễn phí', value: 'get_free_code' },
      { text: '📋 Điều kiện áp dụng', value: 'promotion_conditions' },
      { text: '🔙 Menu chính', value: 'main_menu' }
    ]
  };
};

// Khuyến mãi freeship
const getShippingPromotions = () => {
  return {
    message: `🚚 KHUYẾN MÃI FREESHIP

🆓 FREESHIP TOÀN QUỐC
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎯 Miễn phí ship cho đơn từ 500K
📝 Mã: FREESHIP500
🌍 Áp dụng: Toàn quốc
⏰ Đến 31/12/2025

🚀 FREESHIP VIP (Thành viên)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎯 Freeship từ đơn 300K
👑 Chỉ dành cho thành viên VIP
🌟 Tự động áp dụng
⏰ Vĩnh viễn

💡 QUY ĐỊNH FREESHIP:
• Áp dụng cho đơn hàng đủ điều kiện
• Không áp dụng với giao hàng nhanh 2H
• Có thể kết hợp với mã giảm giá khác`,
    showOptions: true,
    options: [
      { text: '👑 Đăng ký VIP', value: 'register_vip' },
      { text: '📍 Kiểm tra khu vực', value: 'check_shipping_area' },
      { text: '💰 Xem ưu đãi khác', value: 'current_promotions' },
      { text: '🔙 Menu chính', value: 'main_menu' }
    ]
  };
};

// Ưu đãi sinh nhật
const getBirthdayPromotions = () => {
  return {
    message: `🎂 ƯU ĐÃI SINH NHẬT ĐẶC BIỆT

🎉 HAPPY BIRTHDAY!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎁 Voucher 200.000đ
🛍️ Giảm 50% sản phẩm yêu thích
🚚 Freeship không giới hạn
🎈 Quà tặng bất ngờ
⏰ Có hiệu lực 30 ngày từ sinh nhật

🎯 CÁCH NHẬN ƯU ĐÃI:
1️⃣ Cập nhật ngày sinh trong tài khoản
2️⃣ Xác minh qua email/SMS
3️⃣ Nhận mã trong ngày sinh nhật
4️⃣ Sử dụng trong vòng 30 ngày

🎁 QUÀ TẶNG THÊM:
• Tích điểm x2 trong tháng sinh nhật
• Ưu tiên mua sản phẩm limited
• Tư vấn style cá nhân miễn phí`,
    showOptions: true,
    options: [
      { text: '📝 Cập nhật ngày sinh', value: 'update_birthday' },
      { text: '🎁 Kiểm tra ưu đãi', value: 'check_birthday_offer' },
      { text: '📱 Đăng ký nhận thông báo', value: 'subscribe_promo' },
      { text: '🔙 Menu chính', value: 'main_menu' }
    ]
  };
};

// Ưu đãi thành viên
const getMemberPromotions = () => {
  return {
    message: `👑 ƯU ĐÃI THÀNH VIÊN

🥉 BRONZE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
💎 Tích điểm: 1 điểm/1.000đ
🎁 Giảm 5% đơn hàng
🚚 Freeship từ 800K
📞 Hỗ trợ ưu tiên

🥈 SILVER
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
💎 Tích điểm: 1.2 điểm/1.000đ
🎁 Giảm 10% đơn hàng
🚚 Freeship từ 500K
🎂 Voucher sinh nhật 150K

🥇 GOLD
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
💎 Tích điểm: 1.5 điểm/1.000đ
🎁 Giảm 15% đơn hàng
🚚 Freeship từ 300K
🎂 Voucher sinh nhật 250K
👗 Ưu tiên mua hàng limited

📈 ĐIỀU KIỆN THĂNG HẠNG:
• Bronze: Đăng ký tài khoản
• Silver: Chi tiêu 5 triệu/năm
• Gold: Chi tiêu 15 triệu/năm`,
    showOptions: true,
    options: [
      { text: '📊 Kiểm tra hạng hiện tại', value: 'check_member_rank' },
      { text: '🎯 Cách thăng hạng', value: 'rank_up_guide' },
      { text: '💎 Đổi điểm thưởng', value: 'redeem_points' },
      { text: '🔙 Menu chính', value: 'main_menu' }
    ]
  };
};

// Điều kiện áp dụng khuyến mãi
const getPromotionConditions = () => {
  return {
    message: `📋 ĐIỀU KIỆN ÁP DỤNG KHUYẾN MÃI

📝 QUY ĐỊNH CHUNG
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Mỗi mã chỉ sử dụng 1 lần/khách
• Không áp dụng với sản phẩm sale
• Không đổi lại thành tiền mặt
• Không kết hợp với ưu đãi khác
• Áp dụng cho sản phẩm còn hàng

🚫 KHÔNG ÁP DỤNG CHO:
• Thẻ gift card, voucher
• Phí giao hàng (trừ mã freeship)
• Sản phẩm limited edition
• Đơn hàng đã thanh toán

✅ ÁP DỤNG CHO:
• Tất cả sản phẩm regular price
• Đơn hàng mới chưa thanh toán
• Khách hàng đủ điều kiện

💡 MẸO SỬ DỤNG MÃ HIỆU QUẢ:
1️⃣ Kiểm tra điều kiện trước khi mua
2️⃣ Kết hợp với sale để tối ưu giá
3️⃣ Theo dõi thời hạn sử dụng`,
    showOptions: true,
    options: [
      { text: '❓ Câu hỏi thường gặp', value: 'promotion_faq' },
      { text: '💬 Chat với tư vấn viên', value: 'live_chat' },
      { text: '🎉 Xem khuyến mãi', value: 'current_promotions' },
      { text: '🔙 Menu chính', value: 'main_menu' }
    ]
  };
};
