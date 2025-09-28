import React, { useState } from 'react'
import { useDispatch } from 'react-redux'
import { updateHoldings, removeFromWatchlist } from '../../store/slices/portfolioSlice'
import { formatCurrency, formatPercentage } from '../../utils/formatters'
import { LineChart, Line, ResponsiveContainer } from 'recharts'

const TokenRow = ({ token, holding, priceData, loading }) => {
  const dispatch = useDispatch()
  const [editingHoldings, setEditingHoldings] = useState(false)
  const [holdingValue, setHoldingValue] = useState(holding.toString())
  const [showMenu, setShowMenu] = useState(false)
  
  // Debug logging
  console.log('TokenRow Debug:', {
    tokenId: token.id,
    tokenName: token.name,
    currentPrice: token.current_price,
    image: token.image,
    marketCap: token.market_cap,
    sparklineData: token.sparkline_in_7d?.price?.length || 0
  })
  
  // Use priceData if available, otherwise fall back to token's built-in data
  const currentPrice = priceData?.current_price || token.current_price || 0
  const priceChange = priceData?.price_change_percentage_24h || token.price_change_percentage_24h || 0
  const value = holding * currentPrice
  
  // Create sparkline data from price history
  const sparklinePrices = token.sparkline_in_7d?.price || []
  let sparklineData = sparklinePrices.map((price, index) => ({
    x: index,
    y: price || 0
  }))
  
  // If no sparkline data, create dummy data based on current price
  if (sparklineData.length === 0 && currentPrice > 0) {
    const basePrice = currentPrice
    sparklineData = Array.from({ length: 7 }, (_, index) => ({
      x: index,
      y: basePrice * (0.95 + Math.random() * 0.1) // Random variation around current price
    }))
  }
  
  // Determine sparkline color based on overall trend (first vs last price)
  const getSparklineColor = () => {
    if (sparklinePrices.length < 2) return '#6b7280' // gray if no data
    const firstPrice = sparklinePrices[0] || 0
    const lastPrice = sparklinePrices[sparklinePrices.length - 1] || 0
    return lastPrice >= firstPrice ? '#10b981' : '#ef4444' // green if up, red if down
  }
  
  // Debug sparkline data
  console.log('Sparkline Debug:', {
    tokenId: token.id,
    sparklinePrices: sparklinePrices.length,
    sparklineData: sparklineData.length,
    firstPrice: sparklinePrices[0],
    lastPrice: sparklinePrices[sparklinePrices.length - 1]
  })
  
  const handleHoldingSubmit = () => {
    const newAmount = parseFloat(holdingValue) || 0
    dispatch(updateHoldings({ tokenId: token.id, amount: newAmount }))
    setEditingHoldings(false)
  }
  
  const handleHoldingCancel = () => {
    setHoldingValue(holding.toString())
    setEditingHoldings(false)
  }
  
  const handleRemoveToken = () => {
    dispatch(removeFromWatchlist(token.id))
    setShowMenu(false)
  }
  
  return (
    <tr className="hover:bg-gray-50">
      <td className="px-4 py-4 whitespace-nowrap">
        <div className="text-sm font-medium text-gray-500">
          {token.market_cap_rank || 'N/A'}
        </div>
      </td>
      <td className="px-4 py-4 whitespace-nowrap">
        <div className="flex items-center">
          <img
            className="h-8 w-8 rounded-full"
            src={token.image || `https://via.placeholder.com/32x32/6366f1/ffffff?text=${token.symbol?.[0] || '?'}`}
            alt={token.name}
            onError={(e) => {
              e.target.src = `https://via.placeholder.com/32x32/6366f1/ffffff?text=${token.symbol?.[0] || '?'}`
            }}
          />
          <div className="ml-3">
            <div className="text-sm font-medium text-gray-900">{token.name}</div>
            <div className="text-sm text-gray-500">{token.symbol?.toUpperCase()}</div>
          </div>
        </div>
      </td>
      
      <td className="px-4 py-4 whitespace-nowrap">
        <div className="text-sm text-gray-900">
          {loading ? (
            <div className="h-4 w-16 bg-gray-200 animate-pulse rounded"></div>
          ) : (
            formatCurrency(currentPrice)
          )}
        </div>
      </td>
      
      <td className="px-4 py-4 whitespace-nowrap">
        {loading ? (
          <div className="h-4 w-12 bg-gray-200 animate-pulse rounded"></div>
        ) : (
          <span className={`text-sm font-medium ${
            priceChange >= 0 ? 'text-green-600' : 'text-red-600'
          }`}>
            {formatPercentage(priceChange)}
          </span>
        )}
      </td>
      
      <td className="px-4 py-4 whitespace-nowrap">
        <div className="text-sm text-gray-900">
          {loading ? (
            <div className="h-4 w-20 bg-gray-200 animate-pulse rounded"></div>
          ) : (
            formatCurrency(token.market_cap || 0)
          )}
        </div>
      </td>
      
      <td className="px-4 py-4 whitespace-nowrap">
        <div className="text-sm text-gray-900">
          {loading ? (
            <div className="h-4 w-20 bg-gray-200 animate-pulse rounded"></div>
          ) : (
            formatCurrency(token.total_volume || 0)
          )}
        </div>
      </td>
      
      <td className="px-4 py-4 whitespace-nowrap">
        <div className="text-sm text-gray-900">
          {loading ? (
            <div className="h-4 w-16 bg-gray-200 animate-pulse rounded"></div>
          ) : (
            formatCurrency(token.high_24h || 0)
          )}
        </div>
      </td>
      
      <td className="px-4 py-4 whitespace-nowrap">
        <div className="text-sm text-gray-900">
          {loading ? (
            <div className="h-4 w-16 bg-gray-200 animate-pulse rounded"></div>
          ) : (
            formatCurrency(token.low_24h || 0)
          )}
        </div>
      </td>
      
      <td className="px-4 py-4 whitespace-nowrap">
        <div className="w-20 h-8">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sparklineData}>
              <Line
                type="monotone"
                dataKey="y"
                stroke={getSparklineColor()}
                strokeWidth={1.5}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </td>
      
      <td className="px-4 py-4 whitespace-nowrap">
        {editingHoldings ? (
          <div className="flex items-center space-x-2">
            <input
              type="number"
              value={holdingValue}
              onChange={(e) => setHoldingValue(e.target.value)}
              className="w-20 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0"
              step="any"
              autoFocus
            />
            <button
              onClick={handleHoldingSubmit}
              className="text-green-600 hover:text-green-700"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </button>
            <button
              onClick={handleHoldingCancel}
              className="text-red-600 hover:text-red-700"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ) : (
          <div 
            className="text-sm text-gray-900 cursor-pointer hover:text-blue-600"
            onClick={() => setEditingHoldings(true)}
          >
            {holding || '0'}
          </div>
        )}
      </td>
      
      <td className="px-4 py-4 whitespace-nowrap">
        <div className="text-sm text-gray-900">
          {loading ? (
            <div className="h-4 w-16 bg-gray-200 animate-pulse rounded"></div>
          ) : (
            formatCurrency(value)
          )}
        </div>
      </td>
      
      <td className="px-4 py-4 whitespace-nowrap">
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="text-gray-400 hover:text-gray-600 focus:outline-none"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
            </svg>
          </button>
          
          {showMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-10">
              <button
                onClick={handleRemoveToken}
                className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-50"
              >
                Remove from watchlist
              </button>
            </div>
          )}
        </div>
      </td>
    </tr>
  )
}

export default TokenRow