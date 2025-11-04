// Simple NLP service for Vietnamese chatbot
class VietnameseNLP {
  constructor() {
    // Intent patterns - mẫu nhận dạng ý định
    this.intentPatterns = {
      // Tracking đơn hàng
      order_tracking: [
        'đơn hàng', 'đơn của tôi', 'tracking', 'theo dõi', 'kiểm tra đơn',
        'đến đâu', 'giao đến đâu', 'ship đến đâu', 'order', 'tra cứu',
        'tình trạng đơn', 'đơn hàng đã giao', 'đơn đã ship'
      ],
      
      // Khuyến mãi
      promotion_inquiry: [
        'khuyến mãi', 'giảm giá', 'promotion', 'voucher', 'coupon',
        'sale', 'ưu đãi', 'discount', 'mã giảm', 'chương trình',
        'sắp tới', 'tháng này', 'tuần này', 'hôm nay'
      ],
        // Sản phẩm
      product_inquiry: [
        'sản phẩm', 'product', 'hàng', 'đồ', 'mặt hàng',
        'có gì', 'bán gì', 'loại nào', 'size', 'màu',
        'giá', 'price', 'cost', 'bao nhiêu tiền'
      ],
      
      // Sản phẩm mới nhất
      latest_products: [
        'mới nhất', 'latest', 'sản phẩm mới', 'hàng mới',
        'mới về', 'vừa có', 'mới cập nhật', 'mới ra',
        'sản phẩm mới nhất', 'hàng mới nhất', 'đồ mới'
      ],
      
      // Giao hàng
      shipping_inquiry: [
        'giao hàng', 'ship', 'delivery', 'vận chuyển',
        'phí ship', 'free ship', 'miễn phí', 'nhanh',
        'bao lâu', 'khi nào', 'mấy ngày'
      ],
      
      // Thanh toán
      payment_inquiry: [
        'thanh toán', 'payment', 'pay', 'trả tiền',
        'cod', 'chuyển khoản', 'thẻ', 'ví điện tử',
        'momo', 'zalopay', 'vnpay'
      ],
      
      // Đổi trả
      return_inquiry: [
        'đổi', 'trả', 'return', 'hoàn', 'lỗi',
        'không vừa', 'không đúng', 'sai size', 'sai màu'
      ],
      
      // Liên hệ
      contact_inquiry: [
        'liên hệ', 'contact', 'hotline', 'support',
        'hỗ trợ', 'tư vấn', 'help', 'giúp đỡ',
        'số điện thoại', 'email', 'chat'
      ],
      
      // Greeting
      greeting: [
        'xin chào', 'hello', 'hi', 'chào', 'hey'
      ],
      
      // Thanks
      thanks: [
        'cảm ơn', 'thank', 'thanks', 'cám ơn', 'tks'
      ]
    };    // Entity patterns - nhận dạng thực thể
    this.entityPatterns = {
      order_id: /^(?:#?)(?:ord|order|đh)?([0-9a-zA-Z]{5,})$/i,
      phone: /(?:sđt|số điện thoại|phone)?\s*[:\s]*([0-9]{10,11})/,
      email: /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/,
      product_name: /(?:sản phẩm|product|đồ|hàng)\s+([a-záàảạãăắằẳặẵâấầẩậẫéèẻẹẽêếềểệễíìỉịĩóòỏọõôốồổộỗơớờởợỡúùủụũưứừửựữýỳỷỵỹđ\s]+)/i,
      size: /size\s*([xslm]|[0-9]{2,3})/i,
      color: /màu\s+([a-záàảạãăắằẳặẵâấầẩậẫéèẻẹẽêếềểệễíìỉịĩóòỏọõôốồổộỗơớờởợỡúùủụũưứừửựữýỳỷỵỹđ]+)/i
    };

    // Question types - loại câu hỏi
    this.questionTypes = {
      what: ['gì', 'what', 'cái gì', 'thế nào'],
      when: ['khi nào', 'when', 'bao giờ', 'mấy giờ', 'ngày nào'],
      where: ['đâu', 'where', 'ở đâu', 'chỗ nào'],
      how: ['như thế nào', 'how', 'làm sao', 'ra sao'],
      why: ['tại sao', 'why', 'vì sao', 'tại vì'],
      how_much: ['bao nhiêu', 'how much', 'giá', 'cost']
    };
  }

  // Phân tích intent chính
  analyzeIntent(text) {
    const normalizedText = this.normalizeText(text);
    const words = normalizedText.split(' ');
    
    let maxScore = 0;
    let detectedIntent = 'unknown';
    
    // Tính điểm cho mỗi intent
    for (const [intent, patterns] of Object.entries(this.intentPatterns)) {
      let score = 0;
      
      patterns.forEach(pattern => {
        if (normalizedText.includes(pattern.toLowerCase())) {
          score += pattern.length; // Độ dài pattern = độ ưu tiên
        }
      });
      
      if (score > maxScore) {
        maxScore = score;
        detectedIntent = intent;
      }
    }
    
    return {
      intent: detectedIntent,
      confidence: Math.min(maxScore / normalizedText.length, 1),
      originalText: text,
      normalizedText
    };
  }

  // Trích xuất entities
  extractEntities(text) {
    const entities = {};
    
    for (const [entityType, pattern] of Object.entries(this.entityPatterns)) {
      const matches = text.match(pattern);
      if (matches) {
        entities[entityType] = matches[1] || matches[0];
      }
    }
    
    return entities;
  }

  // Phân loại câu hỏi
  classifyQuestion(text) {
    const normalizedText = this.normalizeText(text);
    
    for (const [type, patterns] of Object.entries(this.questionTypes)) {
      for (const pattern of patterns) {
        if (normalizedText.includes(pattern)) {
          return type;
        }
      }
    }
    
    return 'statement';
  }

  // Chuẩn hóa text
  normalizeText(text) {
    return text
      .toLowerCase()
      .replace(/[.,!?;:"'()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Phân tích cảm xúc đơn giản
  analyzeSentiment(text) {
    const positiveWords = [
      'tốt', 'hay', 'đẹp', 'ok', 'được', 'thích', 'yêu', 'tuyệt', 'excellent', 'good', 'great'
    ];
    
    const negativeWords = [
      'tệ', 'dở', 'xấu', 'không', 'chán', 'ghét', 'bad', 'terrible', 'hate', 'awful'
    ];
    
    const normalizedText = this.normalizeText(text);
    const words = normalizedText.split(' ');
    
    let score = 0;
    words.forEach(word => {
      if (positiveWords.includes(word)) score += 1;
      if (negativeWords.includes(word)) score -= 1;
    });
    
    if (score > 0) return 'positive';
    if (score < 0) return 'negative';
    return 'neutral';
  }
  // Phân tích toàn diện
  analyze(text) {
    const intent = this.analyzeIntent(text);
    const entities = this.extractEntities(text);
    const questionType = this.classifyQuestion(text);
    const sentiment = this.analyzeSentiment(text);
    
    // Ưu tiên order tracking nếu phát hiện order ID
    let finalIntent = intent.intent;
    if (entities.order_id && !intent.intent.includes('order')) {
      finalIntent = 'order_tracking';
      intent.confidence = 0.9; // Tăng độ tin cậy
    }
    
    return {
      ...intent,
      intent: finalIntent,
      entities,
      questionType,
      sentiment,
      timestamp: new Date().toISOString()
    };
  }
}

module.exports = VietnameseNLP;
