import React from 'react'
import { useSelector } from 'react-redux'
import { selectPortfolioTotal } from '../../store/slices/portfolioSlice'
import { formatCurrency, formatLastUpdated } from '../../utils/formatters'

const PortfolioHeader = () => {
  const portfolioTotal = useSelector(selectPortfolioTotal)
  const lastUpdated = useSelector(state => state.portfolio.lastUpdated)
  
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-[#A1A1AA] mb-2">Portfolio Total</h1>
          <div className="text-4xl font-bold text-blue-600 mb-2">
            {formatCurrency(portfolioTotal)}
          </div>
          <p className="text-sm text-gray-500">
            Last updated: {formatLastUpdated(lastUpdated)}
          </p>
        </div>
        <div className="mt-4 sm:mt-0 sm:ml-6">
          <div className="text-right">
            <div className="text-sm text-gray-500 mb-1">24h Change</div>
            <div className="text-lg font-semibold text-green-600">
              +$0.00 (0.00%)
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PortfolioHeader