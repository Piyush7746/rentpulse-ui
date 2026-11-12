import React, { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'
import { DollarSign, TrendingUp, TrendingDown, Calendar, Download, RefreshCw } from 'lucide-react'
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns'

const ReportsView = ({ properties, leases, payments, expenses = [], maintenanceRequests, onRefresh }) => {
  const [dateRange, setDateRange] = useState('6months')
  const [reportData, setReportData] = useState({
    revenue: [],
    expenses: [],
    occupancy: [],
    maintenance: []
  })

  useEffect(() => {
    generateReportData()
  }, [dateRange, properties, leases, payments, expenses, maintenanceRequests])

  const generateReportData = () => {
    const months = dateRange === '6months' ? 6 : 12
    const endDate = endOfMonth(new Date())
    const startDate = startOfMonth(subMonths(new Date(), months - 1))

    // Initialize monthly data
    const monthlyData = []
    for (let i = 0; i < months; i++) {
      const date = subMonths(new Date(), months - 1 - i)
      monthlyData.push({
        month: format(date, 'MMM yyyy'),
        date: date,
        revenue: 0,
        expenses: 0,
        profit: 0,
        occupancy: 0,
        maintenance: 0
      })
    }

    // Calculate Revenue
    payments?.forEach(payment => {
      const paymentDate = new Date(payment.paid_date || payment.due_date)
      if (paymentDate >= startDate && paymentDate <= endDate && payment.status === 'paid') {
        const monthIndex = monthlyData.findIndex(d =>
          d.date.getMonth() === paymentDate.getMonth() &&
          d.date.getFullYear() === paymentDate.getFullYear()
        )
        if (monthIndex !== -1) {
          monthlyData[monthIndex].revenue += Number(payment.amount)
        }
      }
    })

    // Calculate Expenses
    expenses?.forEach(expense => {
      const expenseDate = new Date(expense.date)
      if (expenseDate >= startDate && expenseDate <= endDate) {
        const monthIndex = monthlyData.findIndex(d =>
          d.date.getMonth() === expenseDate.getMonth() &&
          d.date.getFullYear() === expenseDate.getFullYear()
        )
        if (monthIndex !== -1) {
          monthlyData[monthIndex].expenses += Number(expense.amount)
        }
      }
    })

    // Calculate Profit and Occupancy
    monthlyData.forEach(data => {
      data.profit = data.revenue - data.expenses

      if (leases && properties && properties.length > 0) {
        const activeLeases = leases.filter(lease => {
          const start = new Date(lease.startDate)
          const end = lease.endDate ? new Date(lease.endDate) : new Date('2099-12-31')
          return start <= endOfMonth(data.date) && end >= startOfMonth(data.date)
        })
        data.occupancy = (activeLeases.length / properties.length) * 100
      }
    })

    // Maintenance requests
    maintenanceRequests?.forEach(req => {
      const reqDate = new Date(req.createdAt || req.date)
      if (reqDate >= startDate && reqDate <= endDate) {
        const monthIndex = monthlyData.findIndex(d =>
          d.date.getMonth() === reqDate.getMonth() &&
          d.date.getFullYear() === reqDate.getFullYear()
        )
        if (monthIndex !== -1) {
          monthlyData[monthIndex].maintenance += 1
        }
      }
    })

    setReportData({
      revenue: monthlyData,
      expenses: monthlyData,
      occupancy: monthlyData,
      maintenance: monthlyData
    })
  }

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d']

  const totalRevenue = reportData.revenue.reduce((acc, curr) => acc + (curr.revenue || 0), 0)
  const totalExpenses = reportData.revenue.reduce((acc, curr) => acc + (curr.expenses || 0), 0)
  const netProfit = totalRevenue - totalExpenses
  const avgOccupancy = reportData.occupancy.length > 0
    ? reportData.occupancy.reduce((acc, curr) => acc + (curr.occupancy || 0), 0) / reportData.occupancy.length
    : 0

  const expenseCategories = {}
  expenses?.forEach(expense => {
    const expenseDate = new Date(expense.date)
    const months = dateRange === '6months' ? 6 : 12
    const startDate = startOfMonth(subMonths(new Date(), months - 1))

    if (expenseDate >= startDate) {
      const cat = expense.category || 'Other'
      expenseCategories[cat] = (expenseCategories[cat] || 0) + Number(expense.amount)
    }
  })

  const expensePieData = Object.entries(expenseCategories).map(([name, value]) => ({ name, value }))

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <h2 className="text-2xl font-bold text-gray-900">Financial Reports</h2>
        <div className="flex flex-col sm:flex-row gap-3 sm:space-x-4 w-full sm:w-auto">
          <button
            onClick={onRefresh}
            className="inline-flex items-center justify-center px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors w-full sm:w-auto"
            title="Refresh Data"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 w-full sm:w-auto"
          >
            <option value="6months">Last 6 Months</option>
            <option value="12months">Last 12 Months</option>
          </select>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center justify-center px-4 py-2 bg-primary-gradient text-white rounded-lg hover:brightness-110 transition-all w-full sm:w-auto shadow-lg shadow-green-900/20"
          >
            <Download className="h-4 w-4 mr-2" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-50 text-green-600">
              <DollarSign className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">${totalRevenue.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-red-50 text-red-600">
              <TrendingDown className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Expenses</p>
              <p className="text-2xl font-bold text-gray-900">${totalExpenses.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center">
            <div className={`p-3 rounded-lg ${netProfit >= 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
              {netProfit >= 0 ? <TrendingUp className="h-6 w-6" /> : <TrendingDown className="h-6 w-6" />}
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Net Profit</p>
              <p className={`text-2xl font-bold ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${Math.abs(netProfit).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-50 text-blue-600">
              <Calendar className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg Occupancy</p>
              <p className="text-2xl font-bold text-gray-900">{avgOccupancy.toFixed(1)}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Revenue vs Expenses Chart */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Revenue vs Expenses</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={reportData.revenue}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, '']} />
            <Bar dataKey="revenue" fill="#10B981" name="Revenue" />
            <Bar dataKey="expenses" fill="#EF4444" name="Expenses" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profit Trend */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Profit Trend</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={reportData.revenue}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, 'Profit']} />
              <Line type="monotone" dataKey="profit" stroke="#8884d8" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Expenses by Category */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Expenses by Category</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={expensePieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {expensePieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, '']} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Occupancy Rate */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Occupancy Rate</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={reportData.occupancy}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis domain={[0, 100]} />
            <Tooltip formatter={(value) => [`${value.toFixed(1)}%`, 'Occupancy Rate']} />
            <Line type="monotone" dataKey="occupancy" stroke="#10B981" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Maintenance Requests */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Maintenance Requests</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={reportData.maintenance}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="maintenance" fill="#F59E0B" name="Requests" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default ReportsView