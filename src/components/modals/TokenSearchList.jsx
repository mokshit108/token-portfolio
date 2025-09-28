import React, { useEffect, useRef, useCallback, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { searchTokens } from '../../store/slices/tokensSlice'
import LoadingSpinner from '../common/LoadingSpinner'
import EmptyState from '../common/EmptyState'

const TokenSearchList = ({ tokens, loading, onTokenSelect, isTokenSelected, searchQuery }) => {
  const dispatch = useDispatch()
  const { hasMore, currentPage } = useSelector(state => state.tokens)
  const observer = useRef()
  const [isMobile, setIsMobile] = useState(false)
  
  useEffect(() => {
    const checkScreenSize = () => setIsMobile(window.innerWidth < 768)
    checkScreenSize()
    window.addEventListener('resize', checkScreenSize)
    return () => window.removeEventListener('resize', checkScreenSize)
  }, [])
  
  const lastTokenElementRef = useCallback(node => {
    if (loading) return
    if (observer.current) observer.current.disconnect()
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        dispatch(searchTokens({ query: searchQuery, page: currentPage + 1 }))
      }
    })
    if (node) observer.current.observe(node)
  }, [loading, hasMore, searchQuery, currentPage, dispatch])
  
  if (!searchQuery && tokens.length === 0) {
    return (
      <EmptyState
        title="Search for tokens"
        description="Enter a token name or symbol to search"
        icon={
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        }
      />
    )
  }
  
  if (searchQuery && tokens.length === 0 && !loading) {
    return (
      <EmptyState
        title="No tokens found"
        description={`No results for "${searchQuery}"`}
        icon={
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
      />
    )
  }
  
  return (
    <div className="space-y-1">
      {tokens.map((token, index) => {
        const isSelected = isTokenSelected(token.id)
        const isLast = tokens.length === index + 1
        
        return (
          <div
            key={token.id}
            ref={isLast ? lastTokenElementRef : null}
            className={`flex items-center ${isMobile ? 'p-2' : 'p-3'} rounded-lg border-2 cursor-pointer transition-all ${
              isSelected
                ? 'border-[#A9E851] bg-[#A9E851]/10'
                : 'border-transparent hover:bg-[#A9E851]/5'
            }`}
            onClick={() => onTokenSelect(token, !isSelected)}
          >
            <img
              className={`rounded-full ${isMobile ? 'h-7 w-7' : 'h-8 w-8'} `}
              src={token.image}
              alt={token.name}
              onError={(e) => {
                e.target.src = `https://via.placeholder.com/32x32/6366f1/ffffff?text=${token.symbol?.[0] || '?'}`
              }}
            />
            <div className={`ml-3 flex-1 ${isMobile ? 'min-w-0' : ''}`}>
              <div className={`font-medium text-[#F4F4F5] ${isMobile ? 'text-xs' : 'text-sm'}`}>{token.name}</div>
              <div className={`${isMobile ? 'text-xs' : 'text-sm'} text-gray-500`}>{token.symbol?.toUpperCase()}</div>
            </div>
          
            <div className="flex items-center">
              {isSelected && (
                <svg 
                  className={`text-[#A9E851] mr-2 ${isMobile ? 'h-3 w-3' : 'h-4 w-4'}`} 
                  fill="currentColor" 
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              )}
              <div className="relative">
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => {}}
                  className={`rounded-full border-2 border-gray-300 appearance-none cursor-pointer transition-all hover:border-[#A9E851] focus:ring-0 ${isMobile ? 'h-4 w-4' : 'h-5 w-5'}`}
                  style={{ backgroundColor: isSelected ? '#A9E851' : 'transparent' }}
                />
                {isSelected && (
                  <svg 
                    className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none ${isMobile ? 'h-2 w-2' : 'h-3 w-3'} text-white`} 
                    fill="currentColor" 
                    viewBox="0 0 20 20"
                  >
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
            </div>
          </div>
        )
      })}
      
      {loading && (
        <div className="flex justify-center py-4">
          <LoadingSpinner />
        </div>
      )}
    </div>
  )
}

export default TokenSearchList