import axios from 'axios'

const BASE_URL = 'https://api.coingecko.com/api/v3'

const COINGECKO_API_KEY = import.meta?.env?.VITE_COINGECKO_API_KEY || 'CG-DemoAPIKey'
const USING_DEMO_KEY = COINGECKO_API_KEY === 'CG-DemoAPIKey'

// Rate limiting configuration
const RATE_LIMIT_DELAY = 1000 // 1 second between requests
const MAX_RETRIES = 3
const RETRY_DELAY = 2000 // 2 seconds

// Track last request time for rate limiting
let lastRequestTime = 0
let requestQueue = []

// Rate limiting function
const rateLimit = () => {
  return new Promise((resolve) => {
    const now = Date.now()
    const timeSinceLastRequest = now - lastRequestTime
    
    if (timeSinceLastRequest >= RATE_LIMIT_DELAY) {
      lastRequestTime = now
      resolve()
    } else {
      const delay = RATE_LIMIT_DELAY - timeSinceLastRequest
      setTimeout(() => {
        lastRequestTime = Date.now()
        resolve()
      }, delay)
    }
  })
}

// Retry function with exponential backoff
const retryRequest = async (requestFn, retries = MAX_RETRIES) => {
  try {
    await rateLimit()
    return await requestFn()
  } catch (error) {
    if (error.response?.status === 429 && retries > 0) {
      console.warn(`[CoinGecko] Rate limited. Retrying in ${RETRY_DELAY}ms... (${MAX_RETRIES - retries + 1}/${MAX_RETRIES})`)
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY))
      return retryRequest(requestFn, retries - 1)
    }
    throw error
  }
}

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000, // Increased timeout
  headers: USING_DEMO_KEY ? {} : {
    // CoinGecko API now requires an API key. Use env key or fallback demo key.
    // If your key uses a different header name, update it here accordingly.
    'x-cg-api-key': COINGECKO_API_KEY,
  }
})

// Surface helpful diagnostics in dev
if (import.meta?.env?.MODE !== 'production' && USING_DEMO_KEY) {
  // eslint-disable-next-line no-console
  console.warn('[CoinGecko] Using demo API key (CG-DemoAPIKey). You may see rate limits or empty data. Set VITE_COINGECKO_API_KEY in .env and restart.')
}

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error?.response?.status
    const data = error?.response?.data
    
    if (status === 429) {
      console.warn('[CoinGecko] Rate limited. Please wait before making more requests.')
    } else {
      // eslint-disable-next-line no-console
      console.error('[CoinGecko] HTTP error', status, data || error.message)
    }
    return Promise.reject(error)
  }
)

export const coingeckoApi = {
  async searchTokens(query, page = 1, perPage = 50) {
    return retryRequest(async () => {
      console.log('[CoinGecko] searchTokens called with:', { query, page, perPage })
      if (query.trim() === '') {
        // Return all coins for empty query
        console.log('[CoinGecko] Fetching all coins from /coins/markets')
        const response = await api.get('/coins/markets', {
          params: {
            vs_currency: 'usd',
            order: 'market_cap_desc',
            per_page: perPage,
            page: page,
            sparkline: true,
          }
        })

        console.log('[CoinGecko] All tokens response:', response.data)
        console.log('[CoinGecko] Response status:', response.status)
        console.log('[CoinGecko] Number of tokens received:', response.data.length)
        console.log('[CoinGecko] First token sample:', response.data[0])
        return {
          tokens: response.data,
          hasMore: response.data.length === perPage
        }
      } else {
        // Search for specific tokens
        const response = await api.get('/search', {
          params: { query }
        })
        
        // Get detailed info for found coins
        const coinIds = response.data.coins.slice(0, perPage).map(coin => coin.id)
        if (coinIds.length === 0) {
          return { tokens: [], hasMore: false }
        }
        
        const detailsResponse = await api.get('/coins/markets', {
          params: {
            vs_currency: 'usd',
            ids: coinIds.join(','),
            sparkline: true,
          }
        })
        
        return {
          tokens: detailsResponse.data,
          hasMore: response.data.coins.length > perPage
        }
      }
    })
  },

  async getTrendingTokens() {
    return retryRequest(async () => {
      const response = await api.get('/search/trending')
      const coinIds = response.data.coins.map(item => item.item.id)
      
      if (coinIds.length === 0) return []
      
      const detailsResponse = await api.get('/coins/markets', {
        params: {
          vs_currency: 'usd',
          ids: coinIds.join(','),
          sparkline: true,
        }
      })
      
      return detailsResponse.data
    })
  },

  async getTokenPrices(tokenIds) {
    return retryRequest(async () => {
      console.log('[CoinGecko] getTokenPrices called with:', tokenIds)
      if (!tokenIds || tokenIds.length === 0) {
        console.log('[CoinGecko] No token IDs provided, returning empty')
        return { prices: {}, sparklines: {} }
      }
      
      console.log('[CoinGecko] Fetching prices for IDs:', tokenIds.join(','))
      const response = await api.get('/coins/markets', {
        params: {
          vs_currency: 'usd',
          ids: tokenIds.join(','),
          sparkline: true,
          price_change_percentage: '24h',
        }
      })

      console.log('[CoinGecko] Token prices response:', response.data)
      console.log('[CoinGecko] Response status:', response.status)
      
      const prices = {}
      const sparklines = {}
      
      response.data.forEach(token => {
        prices[token.id] = {
          current_price: token.current_price,
          price_change_percentage_24h: token.price_change_percentage_24h,
          market_cap: token.market_cap,
        }
        sparklines[token.id] = token.sparkline_in_7d?.price || []
      })
      
      return { prices, sparklines }
    })
  }
}