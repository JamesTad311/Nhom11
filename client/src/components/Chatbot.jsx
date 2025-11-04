import React, { useState, useRef, useEffect, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../contexts/AuthContext';

const Chatbot = () => {
  const { user } = useContext(AuthContext);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { 
      text: 'Xin chào! Tôi là trợ lý ảo thông minh của shop. Tôi có thể hiểu và trả lời các câu hỏi của bạn bằng ngôn ngữ tự nhiên!', 
      isBot: true 
    },
    {
      text: '💬 Bạn có thể hỏi tôi bất cứ điều gì như:\n• "Đơn hàng của tôi đến đâu rồi?"\n• "Có khuyến mãi gì sắp tới không?"\n• "Tôi muốn tìm áo thun màu đỏ"\n• "Chính sách đổi trả như thế nào?"\n\nHoặc chọn các tùy chọn bên dưới:',
      isBot: true,
      isOptions: true,
      options: [
        { text: '🛍️ Sản phẩm mới nhất', value: 'latest_products' },
        { text: '🎉 Khuyến mãi hiện tại', value: 'current_promotions' },
        { text: '📦 Theo dõi đơn hàng', value: 'order_tracking' },
        { text: '📱 Thông tin sản phẩm', value: 'product_info' },
        { text: '🚚 Chính sách giao hàng', value: 'shipping_policy' },
        { text: '💰 Phương thức thanh toán', value: 'payment_methods' },
        { text: '🔄 Chính sách đổi trả', value: 'return_policy' },
        { text: '📞 Liên hệ hỗ trợ', value: 'contact_support' }
      ]
    }
  ]);
  const [inputText, setInputText] = useState('');  const [isLoading, setIsLoading] = useState(false);  const messagesEndRef = useRef(null);
  const chatbotRef = useRef(null);
  const toggleButtonRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  // Xử lý click outside để đóng chatbot
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Kiểm tra nếu click không phải vào chatbot window hoặc toggle button
      if (
        chatbotRef.current && 
        !chatbotRef.current.contains(event.target) && 
        toggleButtonRef.current &&
        !toggleButtonRef.current.contains(event.target) &&
        isOpen
      ) {
        setIsOpen(false);
      }
    };

    // Chỉ thêm event listener khi chatbot mở
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    // Cleanup event listener
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const sendMessage = async (message = inputText, isOptionSelected = false) => {
    if (!message.trim() && !isOptionSelected) return;

    if (!isOptionSelected) {
      const userMessage = { text: message, isBot: false };
      setMessages(prev => [...prev, userMessage]);
      setInputText('');
    }

    setIsLoading(true);    try {
      const response = await axios.post('/api/chatbot', {
        message: message,
        sessionId: 'user-session-' + Date.now(),
        userId: user?.id || null
      });

      const botMessage = { 
        text: response.data.message, 
        isBot: true,
        isOptions: response.data.showOptions,
        options: response.data.options || []
      };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Chatbot error:', error);
      const errorMessage = { 
        text: 'Xin lỗi, tôi đang gặp sự cố. Vui lòng thử lại sau hoặc liên hệ hỗ trợ trực tiếp.', 
        isBot: true 
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOptionClick = (option) => {
    const userMessage = { text: option.text, isBot: false };
    setMessages(prev => [...prev, userMessage]);
    sendMessage(option.value, true);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };
  const resetChat = () => {
    setMessages([
      { 
        text: 'Xin chào! Tôi là trợ lý ảo thông minh của shop. Tôi có thể hiểu và trả lời các câu hỏi của bạn bằng ngôn ngữ tự nhiên!', 
        isBot: true 
      },
      {
        text: '💬 Bạn có thể hỏi tôi bất cứ điều gì như:\n• "Đơn hàng của tôi đến đâu rồi?"\n• "Có khuyến mãi gì sắp tới không?"\n• "Tôi muốn tìm áo thun màu đỏ"\n• "Chính sách đổi trả như thế nào?"\n\nHoặc chọn các tùy chọn bên dưới:',
        isBot: true,
        isOptions: true,
        options: [
          { text: '🛍️ Sản phẩm mới nhất', value: 'latest_products' },
          { text: '🎉 Khuyến mãi hiện tại', value: 'current_promotions' },
          { text: '📦 Theo dõi đơn hàng', value: 'order_tracking' },
          { text: '📱 Thông tin sản phẩm', value: 'product_info' },
          { text: '🚚 Chính sách giao hàng', value: 'shipping_policy' },
          { text: '💰 Phương thức thanh toán', value: 'payment_methods' },
          { text: '🔄 Chính sách đổi trả', value: 'return_policy' },
          { text: '📞 Liên hệ hỗ trợ', value: 'contact_support' }
        ]
      }
    ]);
  };

  return (
    <>      {/* Chatbot Toggle Button */}
      <div className="fixed bottom-4 right-4 z-50">
        <button
          ref={toggleButtonRef}
          onClick={() => setIsOpen(!isOpen)}
          className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white p-4 rounded-full shadow-lg transition-all duration-300 transform hover:scale-110"
          title="Hỗ trợ khách hàng"
        >
          {isOpen ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a8.955 8.955 0 01-4.126-.98L3 20l1.98-5.874A8.955 8.955 0 013 12c0-4.418 3.582-8 8-8s8 3.582 8 8z" />
            </svg>
          )}
        </button>
      </div>      {/* Chatbot Window */}
      {isOpen && (
        <div 
          ref={chatbotRef}
          className="fixed bottom-20 right-4 w-96 h-[500px] bg-white border border-gray-200 rounded-xl shadow-2xl z-50 flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-4 rounded-t-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                <h3 className="font-semibold">Hỗ trợ khách hàng</h3>
              </div>
              <button
                onClick={resetChat}
                className="text-white hover:text-gray-200 transition-colors"
                title="Làm mới cuộc trò chuyện"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.isBot ? 'justify-start' : 'justify-end'}`}
              >
                <div className="max-w-xs">
                  <div
                    className={`p-3 rounded-lg ${
                      message.isBot
                        ? 'bg-white text-gray-800 shadow-sm border'
                        : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                    }`}
                  >
                    {message.text}
                  </div>
                  
                  {/* Options */}
                  {message.isOptions && message.options && (
                    <div className="mt-2 space-y-1">
                      {message.options.map((option, optIndex) => (
                        <button
                          key={optIndex}
                          onClick={() => handleOptionClick(option)}
                          className="w-full text-left p-2 bg-white hover:bg-blue-50 border border-gray-200 rounded-lg transition-colors text-sm"
                        >
                          {option.text}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {/* Loading indicator */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white p-3 rounded-lg shadow-sm border">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t bg-white">
            <div className="flex space-x-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Nhập tin nhắn của bạn..."
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                disabled={isLoading}
              />
              <button
                onClick={() => sendMessage()}
                disabled={isLoading || !inputText.trim()}
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg transition-all duration-200"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;
