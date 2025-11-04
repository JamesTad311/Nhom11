import React, { useState, useEffect } from 'react';
import { adminAPI } from '../api/api';
import {
  FaChartLine,
  FaChartBar,
  FaChartPie,
  FaDollarSign,
  FaShoppingCart,
  FaUsers,
  FaBox,
  FaArrowUp as FaTrendingUp,
  FaArrowDown as FaTrendingDown,
  FaCalendarAlt,
  FaDownload,
  FaFilter,
  FaEye,
  FaPercent,
  FaTag,
  FaStar,
  FaMapMarkerAlt
} from 'react-icons/fa';
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  AreaChart, 
  Area,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend,
  RadialBarChart,
  RadialBar
} from 'recharts';
const AdminReportsPage = () => {
  // State với dữ liệu static để test
  const [reportData] = useState({
    revenueAnalysis: {
      totalRevenue: 15750000,
      totalCost: 9450000,
      grossProfit: 6300000,
      netProfit: 4725000,
      profitMargin: 30,
      revenueGrowth: 15.5,
      profitGrowth: 22.3,
      monthlyRevenue: [
        { month: 'T1', revenue: 1200000, profit: 360000, orders: 45 },
        { month: 'T2', revenue: 1350000, profit: 405000, orders: 52 },
        { month: 'T3', revenue: 1450000, profit: 435000, orders: 58 },
        { month: 'T4', revenue: 1600000, profit: 480000, orders: 64 },
        { month: 'T5', revenue: 1750000, profit: 525000, orders: 67 },
        { month: 'T6', revenue: 1850000, profit: 555000, orders: 72 }
      ]
    },
    salesPerformance: {
      totalOrders: 156,
      completedOrders: 142,
      cancelledOrders: 14,
      averageOrderValue: 101000,
      conversionRate: 3.2,
      customerRetentionRate: 68.5,
      topProducts: [
        { name: 'Áo thun nam', sales: 45, revenue: 2250000 },
        { name: 'Quần jeans nữ', sales: 38, revenue: 1900000 },
        { name: 'Giày sneaker', sales: 32, revenue: 1600000 },
        { name: 'Áo khoác', sales: 28, revenue: 1400000 },
        { name: 'Váy công sở', sales: 25, revenue: 1250000 }
      ]
    },
    customerAnalysis: {
      totalCustomers: 324,
      newCustomers: 45,
      returningCustomers: 89,
      customerGrowth: 18.5,
      segments: [
        { name: 'VIP', value: 25, color: '#8884d8' },
        { name: 'Thường xuyên', value: 35, color: '#82ca9d' },
        { name: 'Thỉnh thoảng', value: 40, color: '#ffc658' }
      ],
      ageGroups: [
        { age: '18-25', count: 89 },
        { age: '26-35', count: 126 },
        { age: '36-45', count: 78 },
        { age: '46+', count: 31 }
      ]
    },
    productAnalysis: {
      totalProducts: 89,
      bestSellers: 12,
      lowStock: 8,
      outOfStock: 3,
      categories: [
        { name: 'Áo thun', sales: 145, revenue: 7250000 },
        { name: 'Quần dài', sales: 98, revenue: 4900000 },
        { name: 'Giày dép', sales: 76, revenue: 3800000 },
        { name: 'Phụ kiện', sales: 54, revenue: 2700000 }
      ]
    },
    profitabilityAnalysis: {
      grossMargin: 40,
      netMargin: 30,
      operatingExpenses: 1575000,
      costBreakdown: [
        { name: 'Hàng hóa', value: 60, color: '#8884d8' },
        { name: 'Nhân viên', value: 25, color: '#82ca9d' },
        { name: 'Marketing', value: 10, color: '#ffc658' },
        { name: 'Khác', value: 5, color: '#ff7300' }
      ]
    }
  });
  const [loading] = useState(false);
  const [dateRange, setDateRange] = useState('30');
  const [reportType, setReportType] = useState('revenue');
  const [error] = useState(null);
  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN').format(price);
  };
  const MetricCard = ({ title, value, change, icon: Icon, color, suffix = '', prefix = '' }) => (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900">
            {prefix}{typeof value === 'number' ? formatPrice(value) : value}{suffix}
          </p>
          {change !== undefined && (
            <div className={`flex items-center mt-2 text-sm ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {change >= 0 ? <FaTrendingUp className="mr-1" /> : <FaTrendingDown className="mr-1" />}
              <span>{Math.abs(change)}% so với kỳ trước</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
        <p className="ml-4 text-gray-600">Đang tải báo cáo...</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-red-800 mb-2">Lỗi tải dữ liệu</h2>
        <p className="text-red-600">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
        >
          Thử lại
        </button>
      </div>
    );
  }
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <FaChartLine className="mr-3 text-blue-600" />
            Báo cáo chi tiết
          </h1>
          <p className="text-gray-600 mt-1">Phân tích doanh thu, lợi nhuận và hiệu suất kinh doanh</p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="revenue">Báo cáo doanh thu</option>
            <option value="profit">Báo cáo lợi nhuận</option>
            <option value="performance">Báo cáo hiệu suất</option>
          </select>
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="7">7 ngày qua</option>
            <option value="30">30 ngày qua</option>
            <option value="90">90 ngày qua</option>
            <option value="365">1 năm qua</option>
          </select>
          <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <FaDownload className="mr-2" />
            Xuất báo cáo
          </button>
        </div>
      </div>
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Tổng doanh thu"
          value={reportData?.revenueAnalysis?.totalRevenue}
          change={reportData?.revenueAnalysis?.revenueGrowth}
          icon={FaDollarSign}
          color="bg-green-500"
          suffix="₫"
        />
        <MetricCard
          title="Lợi nhuận ròng"
          value={reportData?.revenueAnalysis?.netProfit}
          change={reportData?.revenueAnalysis?.profitGrowth}
          icon={FaChartLine}
          color="bg-blue-500"
          suffix="₫"
        />
        <MetricCard
          title="Tỷ suất lợi nhuận"
          value={reportData?.revenueAnalysis?.profitMargin}
          icon={FaPercent}
          color="bg-purple-500"
          suffix="%"
        />
        <MetricCard
          title="Đơn hàng hoàn thành"
          value={reportData?.salesPerformance?.completedOrders}
          icon={FaShoppingCart}
          color="bg-orange-500"
        />
      </div>
      {/* Revenue Trend Chart */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
          <FaChartLine className="mr-2 text-blue-600" />
          Xu hướng doanh thu & lợi nhuận
        </h3>
        <ResponsiveContainer width="100%" height={400}>
          <AreaChart data={reportData?.revenueAnalysis?.monthlyRevenue}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip 
              formatter={(value, name) => [
                new Intl.NumberFormat('vi-VN').format(value) + '₫',
                name === 'revenue' ? 'Doanh thu' : 'Lợi nhuận'
              ]}
            />
            <Legend />
            <Area
              type="monotone"
              dataKey="revenue"
              stackId="1"
              stroke="#3b82f6"
              fill="#3b82f6"
              fillOpacity={0.6}
              name="Doanh thu"
            />
            <Area
              type="monotone"
              dataKey="profit"
              stackId="2"
              stroke="#10b981"
              fill="#10b981"
              fillOpacity={0.6}
              name="Lợi nhuận"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>      {/* Sales & Customer Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
          <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
            <FaBox className="mr-2 text-orange-600" />
            Sản phẩm bán chạy
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={reportData?.salesPerformance?.topProducts} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={100} />
              <Tooltip 
                formatter={(value, name) => [
                  name === 'sales' ? value + ' sản phẩm' : new Intl.NumberFormat('vi-VN').format(value) + '₫',
                  name === 'sales' ? 'Số lượng bán' : 'Doanh thu'
                ]}
              />
              <Bar dataKey="sales" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        {/* Customer Segments */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
          <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
            <FaUsers className="mr-2 text-purple-600" />
            Phân khúc khách hàng
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={reportData?.customerAnalysis?.segments}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {reportData?.customerAnalysis?.segments?.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
      {/* Product Category Performance */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
          <FaTag className="mr-2 text-green-600" />
          Hiệu suất theo danh mục
        </h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={reportData?.productAnalysis?.categories}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip 
              formatter={(value, name) => [
                name === 'sales' ? value + ' sản phẩm' : new Intl.NumberFormat('vi-VN').format(value) + '₫',
                name === 'sales' ? 'Số lượng bán' : 'Doanh thu'
              ]}
            />
            <Legend />
            <Bar yAxisId="left" dataKey="sales" fill="#10b981" name="Số lượng bán" />
            <Bar yAxisId="right" dataKey="revenue" fill="#3b82f6" name="Doanh thu" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      {/* Cost Breakdown & Age Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cost Breakdown */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
          <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
            <FaChartPie className="mr-2 text-red-600" />
            Cơ cấu chi phí
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={reportData?.profitabilityAnalysis?.costBreakdown}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {reportData?.profitabilityAnalysis?.costBreakdown?.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `${value}%`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
        {/* Customer Age Distribution */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
          <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
            <FaUsers className="mr-2 text-indigo-600" />
            Phân bố độ tuổi khách hàng
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={reportData?.customerAnalysis?.ageGroups}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="age" />
              <YAxis />
              <Tooltip formatter={(value) => [value + ' khách hàng', 'Số lượng']} />
              <Bar dataKey="count" fill="#6366f1" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      {/* Additional Metrics Summary */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
        <h3 className="text-xl font-semibold text-gray-900 mb-6">Tóm tắt chỉ số</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <FaBox className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">{reportData?.productAnalysis?.totalProducts}</p>
              <p className="text-sm text-gray-600">Tổng sản phẩm</p>
            </div>
          </div>
          <div className="text-center">
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <FaStar className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">{reportData?.productAnalysis?.bestSellers}</p>
              <p className="text-sm text-gray-600">Sản phẩm bán chạy</p>
            </div>
          </div>
          <div className="text-center">
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <FaUsers className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">{reportData?.customerAnalysis?.totalCustomers}</p>
              <p className="text-sm text-gray-600">Tổng khách hàng</p>
            </div>
          </div>
          <div className="text-center">
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <FaTrendingUp className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">{reportData?.customerAnalysis?.newCustomers}</p>
              <p className="text-sm text-gray-600">KH mới tháng này</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default AdminReportsPage;
