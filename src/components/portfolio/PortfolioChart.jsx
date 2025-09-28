import React from 'react'
import { useSelector } from 'react-redux'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { selectWatchlist, selectHoldings, selectPrices } from '../../store/slices/portfolioSlice'
import { formatCurrency } from '../../utils/formatters'
import { CHART_COLORS } from '../../utils/constants'

const PortfolioChart = () => {
  const watchlist = useSelector(selectWatchlist)
  const holdings = useSelector(selectHoldings)
  const prices = useSelector(selectPrices)
  
  const chartData = watchlist
    .map((token, index) => {
      const holding = holdings[token.id] || 0
      const price = prices[token.id]?.current_price || 0
      const value = holding * price
      
      return {
        name: token.symbol?.toUpperCase() || token.name,
        value: value,
        color: CHART_COLORS[index % CHART_COLORS.length]
      }
    })
    .filter(item => item.value > 0)
  
  if (chartData.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Portfolio Allocation</h2>
        <div className="h-64 flex items-center justify-center text-gray-500">
          No holdings to display
        </div>
      </div>
    )
  }
  
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium">{data.name}</p>
          <p className="text-blue-600">{formatCurrency(data.value)}</p>
        </div>
      )
    }
    return null
  }
  
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Portfolio Allocation</h2>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              outerRadius={80}
              dataKey="value"
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default PortfolioChart