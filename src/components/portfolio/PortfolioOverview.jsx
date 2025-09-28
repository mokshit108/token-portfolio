import React, { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { selectPortfolioTotal, selectHoldings, selectPrices } from '../../store/slices/portfolioSlice'
import { formatCurrency, formatLastUpdated } from '../../utils/formatters'
import { CHART_COLORS } from '../../utils/constants'

const PortfolioOverview = ({ currentPageTokens = [] }) => {
  const [isDesktop, setIsDesktop] = useState(false)
  
  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 768)
    }
    
    handleResize() // Set initial value
    window.addEventListener('resize', handleResize)
    
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const portfolioTotal = useSelector(selectPortfolioTotal)
  const lastUpdated = useSelector(state => state.portfolio.lastUpdated)
  const holdings = useSelector(selectHoldings)
  const prices = useSelector(selectPrices)
  
  const chartData = currentPageTokens
    .map((token, index) => {
      const holding = holdings[token.id] || 0
      const price = prices[token.id]?.current_price || 0
      const value = holding * price
      
      return {
        name: token.symbol?.toUpperCase() || token.name,
        fullName: token.name,
        symbol: token.symbol?.toUpperCase() || '',
        value: value,
        color: CHART_COLORS[index % CHART_COLORS.length]
      }
    })
    .filter(item => item.value > 0)
  
  const totalValue = chartData.reduce((sum, item) => sum + item.value, 0)
  
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-gray-800 p-3 border border-gray-600 rounded-lg shadow-lg">
          <p className="font-medium text-white">{data.symbol} <span className="text-gray-400">({data.fullName})</span></p>
          <p className="text-blue-400">{formatCurrency(data.value)}</p>
        </div>
      )
    }
    return null
  }
  
  return (
    <div className="bg-[#27272A] rounded-lg shadow-sm border border-gray-700" style={{ padding: isDesktop ? '1.5rem' : '1rem' }}>
      <div className="flex h-full" style={{ 
        flexDirection: isDesktop ? 'row' : 'column',
        gap: isDesktop ? '2rem' : '0'
      }}>
        {/* Left Side - Portfolio Total */}
        <div style={{ 
          flex: isDesktop ? '1' : 'none',
          marginBottom: isDesktop ? '0' : '1.5rem'
        }}>
          <h1 className="text-medium font-light text-[#A1A1AA]" style={{ 
            marginBottom: isDesktop ? '1.5rem' : '1rem'
          }}>
            Portfolio Total
          </h1>
          <div className="font-medium text-white mb-2" style={{ 
            fontSize: isDesktop ? '3.75rem' : '2.25rem'
          }}>
            {formatCurrency(portfolioTotal)}
          </div>
          {/* Last Updated - Below Portfolio Total */}
          <div className="mt-4">
            <p className="text-sm text-gray-300">
              Last updated: {formatLastUpdated(lastUpdated)}
            </p>
          </div>
        </div>
        
        {/* Right Side - Portfolio Allocation */}
        <div style={{ flex: isDesktop ? '1' : 'none' }}>
          <h2 className="text-medium font-normal text-[#A1A1AA] mb-4">Portfolio Total</h2>
        
          {chartData.length === 0 ? (
            <div className="flex items-center justify-center text-gray-400" style={{ 
              height: isDesktop ? '16rem' : '12rem'
            }}>
              {currentPageTokens.length === 0 
                ? "No tokens on current page" 
                : "No holdings to display for current page tokens"
              }
            </div>
          ) : (
            <div className="flex flex-col lg:flex-row lg:items-center space-y-6 lg:space-y-0 lg:space-x-6">
              {/* Pie Chart */}
              <div className="flex justify-center lg:justify-start flex-shrink-0">
                <div style={{ 
                  width: isDesktop ? '14rem' : '12rem',
                  height: isDesktop ? '14rem' : '12rem'
                }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        innerRadius={30}
                        dataKey="value"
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
              
              {/* Percentages and Text */}
              <div className="flex-1 space-y-3">
                {chartData.map((item, index) => {
                  const percentage = totalValue > 0 ? (item.value / totalValue) * 100 : 0
                  return (
                    <div key={item.name + item.fullName} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div 
                          className="w-4 h-4 rounded-full flex-shrink-0"
                          style={{ backgroundColor: item.color }}
                        ></div>
                        <span 
                          className="font-medium"
                          style={{ 
                            color: item.color,
                            fontSize: isDesktop ? '1rem' : '0.875rem'
                          }}
                        >
                          ({item.fullName}) {item.symbol}
                        </span>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-[#A1A1AA]" style={{ 
                          fontSize: isDesktop ? '1.125rem' : '1rem'
                        }}>
                          {percentage.toFixed(1)}%
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default PortfolioOverview