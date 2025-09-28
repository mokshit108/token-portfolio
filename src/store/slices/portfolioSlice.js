import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { coingeckoApi } from '../../services/coingeckoApi'
import { saveToLocalStorage } from '../../services/localStorage'

// Async thunk for fetching prices
export const fetchTokenPrices = createAsyncThunk(
  'portfolio/fetchTokenPrices',
  async (tokenIds) => {
    const response = await coingeckoApi.getTokenPrices(tokenIds)
    return response
  }
)

// Async thunk for initializing with market data
export const initializeDefaultTokens = createAsyncThunk(
  'portfolio/initializeDefaultTokens',
  async () => {
    console.log('[Portfolio] Starting initialization with market data...')
    
    try {
      // Fetch top 100 tokens by market cap directly from the markets endpoint
      console.log('[Portfolio] Fetching market data directly from /coins/markets...')
      const response = await coingeckoApi.searchTokens('', 1, 100)
      console.log('[Portfolio] Market data response:', response)
      
      const tokens = response.tokens
      console.log('[Portfolio] Retrieved tokens:', tokens.length)
      
      // The tokens already contain all the data we need, no need for separate price call
      console.log('[Portfolio] First token sample:', tokens[0])
      
      return { 
        tokens, 
        prices: {}, // We'll use token data directly
        sparklines: {} // We'll use token data directly
      }
    } catch (error) {
      console.error('[Portfolio] Initialization error:', error)
      throw error
    }
  }
)

// Check if there's existing data in localStorage
const existingWatchlist = (() => {
  try {
    const item = localStorage.getItem('watchlist')
    return item ? JSON.parse(item) : []
  } catch {
    return []
  }
})()

const existingHoldings = (() => {
  try {
    const item = localStorage.getItem('holdings')
    return item ? JSON.parse(item) : {}
  } catch {
    return {}
  }
})()

console.log('[Portfolio] Existing localStorage data:', { 
  watchlist: existingWatchlist, 
  holdings: existingHoldings 
})

const initialState = {
  watchlist: existingWatchlist,
  holdings: existingHoldings,
  prices: {},
  sparklines: {},
  loading: false,
  error: null,
  lastUpdated: null,
}

const portfolioSlice = createSlice({
  name: 'portfolio',
  initialState,
  reducers: {
    addToWatchlist: (state, action) => {
      const tokens = Array.isArray(action.payload) ? action.payload : [action.payload]
      tokens.forEach(token => {
        if (!state.watchlist.find(t => t.id === token.id)) {
          state.watchlist.push(token)
          state.holdings[token.id] = 0
        }
      })
      saveToLocalStorage('watchlist', state.watchlist)
      saveToLocalStorage('holdings', state.holdings)
    },
    removeFromWatchlist: (state, action) => {
      state.watchlist = state.watchlist.filter(token => token.id !== action.payload)
      delete state.holdings[action.payload]
      delete state.prices[action.payload]
      delete state.sparklines[action.payload]
      saveToLocalStorage('watchlist', state.watchlist)
      saveToLocalStorage('holdings', state.holdings)
    },
    updateHoldings: (state, action) => {
      const { tokenId, amount } = action.payload
      state.holdings[tokenId] = parseFloat(amount) || 0
      saveToLocalStorage('holdings', state.holdings)
    },
    clearError: (state) => {
      state.error = null
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTokenPrices.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchTokenPrices.fulfilled, (state, action) => {
        state.loading = false
        state.prices = action.payload.prices
        state.sparklines = action.payload.sparklines
        state.lastUpdated = new Date().toISOString()
      })
      .addCase(fetchTokenPrices.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message
      })
      .addCase(initializeDefaultTokens.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(initializeDefaultTokens.fulfilled, (state, action) => {
        state.loading = false
        
        // Prioritize the 6 specific tokens for the first page
        const priorityTokens = ['ethereum', 'bitcoin', 'solana', 'dogecoin', 'usd-coin', 'stellar']
        const allTokens = action.payload.tokens
        
        // Find priority tokens first, then add the rest
        const priorityTokenObjects = priorityTokens
          .map(id => allTokens.find(token => token.id === id))
          .filter(Boolean)
        
        const otherTokens = allTokens.filter(token => !priorityTokens.includes(token.id))
        
        // Combine priority tokens first, then others
        state.watchlist = [...priorityTokenObjects, ...otherTokens]
        
        state.prices = action.payload.prices
        state.sparklines = action.payload.sparklines
        state.holdings = state.watchlist.reduce((acc, token) => {
          // Set holdings to a random value less than 10 or 20
          const dummyHoldings = Math.random() * 10 + 0.1 // Random value between 0.1 and 10
          acc[token.id] = parseFloat(dummyHoldings.toFixed(4))
          return acc
        }, {})
        state.lastUpdated = new Date().toISOString()

        saveToLocalStorage('watchlist', state.watchlist)
        saveToLocalStorage('holdings', state.holdings)
      })
      .addCase(initializeDefaultTokens.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message
        // Fallback: seed a larger default watchlist with top crypto tokens
        // Prioritize the 6 tokens for first page: ethereum, bitcoin, solana, dogecoin, usdc, stellar
        const fallbackIds = [
          'ethereum', 'bitcoin', 'solana', 'dogecoin', 'usd-coin', 'stellar',
          'tether', 'ripple', 'binancecoin', 'cardano', 'avalanche-2', 'chainlink', 
          'polkadot', 'polygon', 'litecoin', 'bitcoin-cash', 'uniswap', 
          'ethereum-classic', 'monero', 'tron'
        ]
        state.watchlist = fallbackIds.map((id) => ({
          id,
          name: id,
          symbol: id.slice(0, 4).toUpperCase(),
          image: '',
          current_price: 0,
          market_cap: 0,
          price_change_percentage_24h: 0
        }))
        state.holdings = fallbackIds.reduce((acc, id) => {
          acc[id] = 0
          return acc
        }, {})
        saveToLocalStorage('watchlist', state.watchlist)
        saveToLocalStorage('holdings', state.holdings)
      })
  }
})

export const { addToWatchlist, removeFromWatchlist, updateHoldings, clearError } = portfolioSlice.actions

// Selectors
export const selectWatchlist = (state) => state.portfolio.watchlist
export const selectHoldings = (state) => state.portfolio.holdings
export const selectPrices = (state) => state.portfolio.prices
export const selectSparklines = (state) => state.portfolio.sparklines
export const selectPortfolioTotal = (state) => {
  const { watchlist, holdings, prices } = state.portfolio
  return watchlist.reduce((total, token) => {
    const holding = holdings[token.id] || 0
    const price = prices[token.id]?.current_price || 0

    // Ensure holding is less than 10 or 20
    if (holding < 10 || holding < 20) {
      return total + (holding * price)
    }
    return total
  }, 0)
}

export default portfolioSlice.reducer