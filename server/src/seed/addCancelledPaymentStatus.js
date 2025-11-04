const { PaymentStatus } = require('../models');

async function addCancelledPaymentStatus() {
  try {
    // Kiểm tra xem Cancelled status đã tồn tại chưa
    const existingStatus = await PaymentStatus.findOne({ where: { name: 'Cancelled' } });
    
    if (!existingStatus) {
      await PaymentStatus.create({
        name: 'Cancelled',
        description: 'Thanh toán bị hủy',
        created_at: new Date(),
        updated_at: new Date()
      });
      console.log('✅ Added Cancelled payment status');
    } else {
      console.log('ℹ️ Cancelled payment status already exists');
    }
  } catch (error) {
    console.error('❌ Error adding Cancelled payment status:', error);
  }
}

module.exports = addCancelledPaymentStatus;

// Chạy nếu file được gọi trực tiếp
if (require.main === module) {
  const { sequelize } = require('../models');
  
  sequelize.authenticate()
    .then(() => {
      console.log('📦 Database connected');
      return addCancelledPaymentStatus();
    })
    .then(() => {
      console.log('✅ Script completed');
      process.exit(0);
    })
    .catch(error => {
      console.error('❌ Script error:', error);
      process.exit(1);
    });
}
