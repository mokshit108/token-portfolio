import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { fetchTokenPrices, selectWatchlist, selectHoldings, selectPrices, selectSparklines, updateHoldings, removeFromWatchlist } from '../../store/slices/portfolioSlice'
import { LineChart, Line, ResponsiveContainer } from 'recharts'
import TokenRow from './TokenRow'
import Button from '../common/Button'
import LoadingSpinner from '../common/LoadingSpinner'
import EmptyState from '../common/EmptyState'

const WatchlistTable = ({ onAddToken, onPageTokensChange }) => {
  const dispatch = useDispatch()
  const watchlist = useSelector(selectWatchlist)
  const holdings = useSelector(selectHoldings)
  const prices = useSelector(selectPrices)
  const sparklines = useSelector(selectSparklines)
  const loading = useSelector(state => state.portfolio.loading)
  const error = useSelector(state => state.portfolio.error)
  
  const [currentPage, setCurrentPage] = useState(1)
  const tokensPerPage = 6
  const [editingHoldings, setEditingHoldings] = useState({})
  const [holdingValues, setHoldingValues] = useState({})
  const [showMenu, setShowMenu] = useState({})
  const [isMobile, setIsMobile] = useState(false)
  
  // Handle responsive design
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768)
    }
    
    checkScreenSize()
    window.addEventListener('resize', checkScreenSize)
    
    return () => {
      window.removeEventListener('resize', checkScreenSize)
    }
  }, [])
  
  const totalPages = Math.ceil(watchlist.length / tokensPerPage)
  const startIndex = (currentPage - 1) * tokensPerPage
  const paginatedTokens = watchlist.slice(startIndex, startIndex + tokensPerPage)
  
  // Notify parent component about current page tokens
  useEffect(() => {
    if (onPageTokensChange && paginatedTokens.length > 0) {
      onPageTokensChange(paginatedTokens)
    }
  }, [currentPage, watchlist.length, onPageTokensChange])
  
  useEffect(() => {
    if (watchlist.length > 0) {
      const tokenIds = watchlist.map(token => token.id)
      dispatch(fetchTokenPrices(tokenIds))
      
      // Set up periodic price updates
      const interval = setInterval(() => {
        dispatch(fetchTokenPrices(tokenIds))
      }, 60000) // Update every minute
      
      return () => clearInterval(interval)
    }
  }, [dispatch, watchlist])

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.menu-container')) {
        setShowMenu({})
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])
  
  const handleRefresh = () => {
    if (watchlist.length > 0) {
      const tokenIds = watchlist.map(token => token.id)
      dispatch(fetchTokenPrices(tokenIds))
    }
  }

  const handleEditHolding = (tokenId) => {
    const currentHolding = holdings[tokenId] || 0
    setEditingHoldings(prev => ({ ...prev, [tokenId]: true }))
    setHoldingValues(prev => ({ ...prev, [tokenId]: currentHolding.toString() }))
  }

  const handleHoldingSubmit = (tokenId) => {
    const newAmount = parseFloat(holdingValues[tokenId]) || 0
    dispatch(updateHoldings({ tokenId, amount: newAmount }))
    setEditingHoldings(prev => ({ ...prev, [tokenId]: false }))
  }

  const handleHoldingCancel = (tokenId) => {
    const currentHolding = holdings[tokenId] || 0
    setHoldingValues(prev => ({ ...prev, [tokenId]: currentHolding.toString() }))
    setEditingHoldings(prev => ({ ...prev, [tokenId]: false }))
  }

  const handleHoldingValueChange = (tokenId, value) => {
    setHoldingValues(prev => ({ ...prev, [tokenId]: value }))
  }

  const handleMenuToggle = (tokenId) => {
    setShowMenu(prev => ({ ...prev, [tokenId]: !prev[tokenId] }))
  }

  const handleEditHoldings = (tokenId) => {
    handleEditHolding(tokenId)
    setShowMenu(prev => ({ ...prev, [tokenId]: false }))
  }

  const handleRemoveToken = (tokenId) => {
    dispatch(removeFromWatchlist(tokenId))
    setShowMenu(prev => ({ ...prev, [tokenId]: false }))
  }

  // Helper function to create sparkline data
  const createSparklineData = (tokenId) => {
    const sparklinePrices = sparklines[tokenId] || []
    if (sparklinePrices.length === 0) return []
    
    return sparklinePrices.map((price, index) => ({
      x: index,
      y: price || 0
    }))
  }

  // Helper function to determine sparkline color based on trend
  const getSparklineColor = (tokenId) => {
    const sparklinePrices = sparklines[tokenId] || []
    if (sparklinePrices.length < 2) return '#6b7280' // gray if no data
    
    const firstPrice = sparklinePrices[0] || 0
    const lastPrice = sparklinePrices[sparklinePrices.length - 1] || 0
    
    return lastPrice >= firstPrice ? '#10b981' : '#ef4444' // green if up, red if down
  }
  
  // Debug logs
  console.log('Watchlist:', watchlist)
  console.log('Holdings:', holdings)
  console.log('Prices:', prices)
  console.log('Loading:', loading)
  console.log('Error:', error)
  
  if (watchlist.length === 0) {
    return (
      <div className="bg-black rounded-lg shadow-sm border border-gray-700">
        <div className="px-6 py-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white flex items-center">
              <span className="text-yellow-500 mr-2">★</span>
              Watchlist
            </h2>
            <Button onClick={onAddToken} style={{ background: '#A9E851', color: 'black' }}>
              + Add Token
            </Button>
          </div>
        </div>
        <EmptyState
          title="No tokens in watchlist"
          description="Add some tokens to start tracking your portfolio"
          action={<Button onClick={onAddToken} style={{ background: '#A9E851', color: 'black' }}>Add Your First Token</Button>}
          icon={
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 48 48">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M34 40h10v-4a6 6 0 00-10.712-3.714M34 40H14m20 0v-4a9.971 9.971 0 00-.712-3.714M14 40H4v-4a6 6 0 0110.712-3.714M14 40v-4a9.971 9.971 0 01.712-3.714m0 0A9.971 9.971 0 0124 32a9.971 9.971 0 019.288 4.286" />
            </svg>
          }
        />
      </div>
    )
  }
  
  return (
    <>
     <div className="px-2 m-0 p-0 bg-[#212124] pt-6">
        <div className="flex items-center justify-between">
          <h2
            className="flex items-center text-white"
            style={{
              fontWeight: '500',
              fontStyle: 'Medium',
              fontSize: isMobile ? '20px' : '28px',
              lineHeight: '50%',
              letterSpacing: '-0.96%'
            }}
          >
            <svg 
              className="w-6 h-6 mr-2" 
              fill="#A9E851" 
              stroke="#A9E851" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={1} 
                d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" 
              />
            </svg>
            Watchlist
          </h2>
          <div className="flex items-center space-x-4">
            <Button
              style={{ 
                background: '#27272A', 
                color: 'white', 
                padding: isMobile ? '0.5rem' : undefined 
              }}
              size="sm"
              onClick={handleRefresh}
              loading={loading}
              className={`border border-gray-900 py-2 flex items-center justify-center ${isMobile ? 'w-10 h-10 p-0' : ''}`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              {!isMobile && <span className="ml-2">Refresh Prices</span>}
            </Button>
            <Button
              style={{ 
                background: '#A9E851', 
                color: 'black', 
                fontSize: isMobile ? '0.9rem' : undefined, 
                padding: isMobile ? '0.5rem 0.75rem' : undefined 
              }}
              onClick={onAddToken}
              className={isMobile ? 'text-sm px-3 py-2' : ''}
            >
              + Add Token
            </Button>
          </div>
        </div>
      </div>
    <div className="bg-[#212124] rounded-lg shadow-sm border border-gray-700">
     
      
      {error && (
        <div className="px-6 py-3 bg-red-900 border-b border-red-700">
          <p className="text-sm text-red-300">Error loading prices: {error}</p>
        </div>
      )}
      
      <div className="overflow-x-auto -mt-4 bg-[#27272A] rounded-md">
        <table className="min-w-full divide-y divide-gray-700 bg-[#27272A] ">
          <thead className="bg-[#27272A] border border-gray-700">
            <tr>
              
              <th className="px-4 py-4 text-left text-xs md:text-sm font-medium text-[#A1A1AA]  tracking-wider">
                Token
              </th>
              <th className="px-4 py-4 text-left text-xs md:text-sm font-medium text-[#A1A1AA]  tracking-wider">
                Price
              </th>
              <th className="px-4 py-4 text-left text-xs md:text-sm font-medium text-[#A1A1AA]  tracking-wider">
                24h %
              </th>              
              <th className="px-4 py-4 text-left text-xs md:text-sm font-medium text-[#A1A1AA]  tracking-wider">
                Sparkline (7d)
              </th>
              <th className="px-4 py-4 text-left text-xs md:text-sm font-medium text-[#A1A1AA]  tracking-wider">
                Holdings
              </th>
              <th className="px-4 py-4 text-left text-xs md:text-sm font-medium text-[#A1A1AA]  tracking-wider">
                Value
              </th>
              <th className="px-4 py-4 text-left text-xs md:text-sm font-medium text-[#A1A1AA]  tracking-wider">
               
              </th>
            </tr>
          </thead>
          <tbody>
            {paginatedTokens.map((token, index) => (
              <tr key={token.id} className={`hover:bg-[#27272A] transition-colors bg-[#212124] ${isMobile ? 'py-1' : ''}`}>
                
                <td className={`px-4 py-4 whitespace-nowrap ${isMobile ? 'py-2 px-2' : ''}`}>
                  <div className="flex items-center">
                    {token.image && (
                      <img className="h-8 w-8 rounded-full mr-3" src={token.image} alt={token.name} />
                    )}
                    <div>
                      <div className={`text-medium font-normal text-white ${isMobile ? 'text-sm' : ''}`}>{token.name} <span className="text-[#A1A1AA] uppercase">({token.symbol})</span></div>
                    </div>
                  </div>
                </td>
                <td className={`px-4 py-4 whitespace-nowrap text-sm text-[#A1A1AA] font-medium ${isMobile ? 'py-2 px-2' : ''}`}>
                  {prices[token.id]?.current_price ? `$${prices[token.id].current_price.toLocaleString()}` : 'Loading...'}
                </td>
                <td className={`px-4 py-4 whitespace-nowrap text-sm font-medium ${isMobile ? 'py-2 px-2' : ''}`}>
                  {prices[token.id]?.price_change_percentage_24h ? (
                    <span className='text-[#A1A1AA]'>
                      {prices[token.id].price_change_percentage_24h >= 0 ? '+' : ''}
                      {prices[token.id].price_change_percentage_24h.toFixed(2)}%
                    </span>
                  ) : (
                    <span className="text-gray-400">--</span>
                  )}
                </td>
               
                
                <td className={`px-4 py-4 whitespace-nowrap ${isMobile ? 'py-2 px-2' : ''}`}>
                  <div className="w-20 h-8">
                    {loading ? (
                      <div className="w-full h-full bg-gray-700 rounded animate-pulse flex items-center justify-center">
                        <span className="text-xs text-gray-400">Loading...</span>
                      </div>
                    ) : (() => {
                      const sparklineData = createSparklineData(token.id)
                      const sparklineColor = getSparklineColor(token.id)
                      
                      if (sparklineData.length === 0) {
                        return (
                          <div className="w-full h-full bg-gray-700 rounded flex items-center justify-center">
                            <span className="text-xs text-gray-400">No Data</span>
                          </div>
                        )
                      }
                      
                      return (
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={sparklineData}>
                            <Line
                              type="monotone"
                              dataKey="y"
                              stroke={sparklineColor}
                              strokeWidth={1.5}
                              dot={false}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      )
                    })()}
                  </div>
                </td>
                <td className={`px-4 py-4 whitespace-nowrap text-sm text-white font-normal ${isMobile ? 'py-2 px-2' : ''}`}>
                  {editingHoldings[token.id] ? (
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        value={holdingValues[token.id] || ''}
                        onChange={(e) => handleHoldingValueChange(token.id, e.target.value)}
                        className="w-20 px-2 py-1 text-sm bg-[#27272A] border border-[#A9E851] rounded focus:outline-none focus:ring-2 focus:ring-[#A9E851] text-white placeholder-gray-400"
                        placeholder="Select"
                        step="any"
                        autoFocus
                      />
                      <button
                        onClick={() => handleHoldingSubmit(token.id)}
                        className="px-3 py-2 text-xs font-medium text-black bg-[#A9E851] hover:bg-[#A9E851] rounded transition-colors"
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <div 
                      className="cursor-pointer hover:text-[#A9E851] transition-colors"
                      onClick={() => handleEditHolding(token.id)}
                    >
                      {holdings[token.id] ? (holdings[token.id] < 10 ? holdings[token.id] : holdings[token.id] < 20 ? holdings[token.id] : '20+') : 0}
                    </div>
                  )}
                </td>
                <td className={`px-4 py-4 whitespace-nowrap text-sm text-white font-semibold ${isMobile ? 'py-2 px-2' : ''}`}>
                  {holdings[token.id] && prices[token.id]?.current_price 
                    ? `$${(holdings[token.id] * prices[token.id].current_price).toLocaleString()}` 
                    : '$0.00'}
                </td>
                <td className={`px-4 py-4 whitespace-nowrap text-right text-sm font-normal ${isMobile ? 'py-2 px-2' : ''}`}>
                  <div className="relative menu-container">
                    <button
                      onClick={() => handleMenuToggle(token.id)}
                      className="text-gray-400 hover:text-white transition-colors focus:outline-none mr-8"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <circle cx="5" cy="12" r="2" />
                        <circle cx="12" cy="12" r="2" />
                        <circle cx="19" cy="12" r="2" />
                      </svg>
                    </button>

                    
                    {showMenu[token.id] && (
                      <div className="absolute right-0 mt-2 w-48 bg-[#27272A] rounded-md shadow-lg  z-10">
                        <button
                          onClick={() => handleEditHoldings(token.id)}
                          className="flex items-center w-full px-4 py-2 text-md text-[#A1A1AA] hover:bg-[#3F3F46] transition-colors"
                        >
                          <svg className="w-5 h-5 mr-3 text-[#A1A1AA]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          Edit Holdings
                        </button>
                        <button
                          onClick={() => handleRemoveToken(token.id)}
                          className="flex items-center w-full px-4 py-2 text-md text-[#FB7185] hover:bg-[#3F3F46] transition-colors"
                        >
                          <svg className="w-5 h-5 mr-3 text-[#FDA4AF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {totalPages > 1 && (
        <div className="px-6 py-4 border-t border-gray-700 bg-[#212124]">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-400">
              {startIndex + 1} - {Math.min(startIndex + tokensPerPage, watchlist.length)} of {watchlist.length} results
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-400">
                {currentPage} of {totalPages} pages
              </span>
              <Button
                style={{ background: 'var(--buttons-button-inverted, #27272A)', color: '#A1A1AA' }}
                size="sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
              >
                Prev
              </Button>
              <Button
                style={{ background: 'var(--buttons-button-inverted, #27272A)', color: '#A1A1AA' }}
                size="sm"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
    </>
  )
}

export default WatchlistTable