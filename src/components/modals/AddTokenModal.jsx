import React, { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { searchTokens, fetchTrendingTokens, clearSearch } from '../../store/slices/tokensSlice'
import { addToWatchlist } from '../../store/slices/portfolioSlice'
import Modal from '../common/Modal'
import Button from '../common/Button'
import TokenSearchList from './TokenSearchList'
import TrendingTokens from './TrendingTokens'
import LoadingSpinner from '../common/LoadingSpinner'

const AddTokenModal = ({ isOpen, onClose }) => {
  const dispatch = useDispatch()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTokens, setSelectedTokens] = useState([])
  const [isMobile, setIsMobile] = useState(false)
  
  const { 
    searchResults, 
    trendingTokens, 
    searchLoading, 
    trendingLoading,
    searchError,
    trendingError
  } = useSelector(state => state.tokens)
  
  const watchlist = useSelector(state => state.portfolio.watchlist)
  
  useEffect(() => {
    if (isOpen) {
      dispatch(fetchTrendingTokens())
    } else {
      // Reset state when modal closes
      setSearchQuery('')
      setSelectedTokens([])
      dispatch(clearSearch())
    }
  }, [isOpen, dispatch])
  
  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      if (searchQuery.trim()) {
        dispatch(searchTokens({ query: searchQuery, page: 1 }))
      } else {
        dispatch(clearSearch())
      }
    }, 800) // Increased debounce delay to 800ms
    
    return () => clearTimeout(delayedSearch)
  }, [searchQuery, dispatch])
  
  useEffect(() => {
    const checkScreenSize = () => setIsMobile(window.innerWidth < 768)
    checkScreenSize()
    window.addEventListener('resize', checkScreenSize)
    return () => window.removeEventListener('resize', checkScreenSize)
  }, [])
  
  const handleTokenSelect = (token, isSelected) => {
    if (isSelected) {
      setSelectedTokens(prev => [...prev, token])
    } else {
      setSelectedTokens(prev => prev.filter(t => t.id !== token.id))
    }
  }
  
  const handleAddToWatchlist = () => {
    if (selectedTokens.length > 0) {
      dispatch(addToWatchlist(selectedTokens))
      onClose()
    }
  }
  
  const isTokenInWatchlist = (tokenId) => {
    return watchlist.some(token => token.id === tokenId)
  }
  
  const isTokenSelected = (tokenId) => {
    return selectedTokens.some(token => token.id === tokenId)
  }
  
  const filteredSearchResults = searchResults.filter(token => !isTokenInWatchlist(token.id))
  const filteredTrendingTokens = trendingTokens.filter(token => !isTokenInWatchlist(token.id))
  
  // Show search results if there's a search query, otherwise show trending
  const tokensToShow = searchQuery.trim() ? filteredSearchResults : filteredTrendingTokens
  const isLoading = searchQuery.trim() ? searchLoading : trendingLoading
  
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size={isMobile ? 'sm' : 'lg'}
      style={{ background: '#212124' }}
    >
      <div className={`space-y-4 ${isMobile ? 'p-2' : ''}`} style={{ background: '#212124' }}>
        {/* Search Input */}
        <div className="relative">
          
          <input
            type="text"
            placeholder="Search tokens (e.g., ETH, SOL)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`block w-full pl-4 pr-3 ${isMobile ? 'py-2 text-sm' : 'py-4 text-md'} border-b border-gray-600 leading-4 bg-[#212124] text-[#71717A]  focus:outline-none focus:placeholder-gray-300 focus:ring-1 focus:ring-[#A9E851] focus:border-[#A9E851]`}
          />
        </div>
        
        {/* Content Header */}
        <div className={`text-[#71717A] font-medium pl-4 ${isMobile ? 'text-xs' : 'text-sm'}`}>
          {searchQuery.trim() ? `Search Results (${tokensToShow.length})` : `Trending`}
        </div>
        
        {/* Content */}
        <div className={`${isMobile ? 'h-72' : 'h-96'} overflow-y-auto`}>
          {searchError && (
            <div className="flex items-center justify-center h-32 text-red-400 text-sm">
              <div className="text-center">
                <div className="mb-2">⚠️</div>
                <div>{searchError}</div>
              </div>
            </div>
          )}
          {trendingError && !searchQuery.trim() && (
            <div className="flex items-center justify-center h-32 text-red-400 text-sm">
              <div className="text-center">
                <div className="mb-2">⚠️</div>
                <div>{trendingError}</div>
              </div>
            </div>
          )}
          {!searchError && !trendingError && (
            <>
              {searchQuery.trim() ? (
                <TokenSearchList
                  tokens={filteredSearchResults}
                  loading={searchLoading}
                  onTokenSelect={handleTokenSelect}
                  isTokenSelected={isTokenSelected}
                  searchQuery={searchQuery}
                />
              ) : (
                <TrendingTokens
                  tokens={filteredTrendingTokens}
                  loading={trendingLoading}
                  onTokenSelect={handleTokenSelect}
                  isTokenSelected={isTokenSelected}
                />
              )}
            </>
          )}
        </div>
        
        {/* Footer */}
        <div className={`flex items-center justify-between border-t border-gray-600 ${isMobile ? 'pt-2' : ''}`}>
          <div className={`text-gray-400 pl-4 ${isMobile ? 'text-xs' : 'text-sm'}`}>
            {selectedTokens.length} token(s) selected
          </div>
          <div className="flex space-x-3 justify-end w-auto">
            <Button
              onClick={handleAddToWatchlist}
              disabled={selectedTokens.length === 0}
              className={`bg-[#A9E851] text-[#18181B] hover:bg-[#A9E851]/90 m-4 ${isMobile ? 'text-xs px-3 py-2 m-0' : ''}`}
            >
              Add to Watchlist
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  )
}

export default AddTokenModal