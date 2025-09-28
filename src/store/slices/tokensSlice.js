import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { coingeckoApi } from '../../services/coingeckoApi'

export const searchTokens = createAsyncThunk(
  'tokens/searchTokens',
  async ({ query, page = 1 }) => {
    const response = await coingeckoApi.searchTokens(query, page)
    return { ...response, page, isNewSearch: page === 1 }
  }
)

export const fetchTrendingTokens = createAsyncThunk(
  'tokens/fetchTrendingTokens',
  async () => {
    const response = await coingeckoApi.getTrendingTokens()
    return response
  }
)

const tokensSlice = createSlice({
  name: 'tokens',
  initialState: {
    searchResults: [],
    trendingTokens: [],
    searchLoading: false,
    trendingLoading: false,
    searchError: null,
    trendingError: null,
    hasMore: true,
    currentPage: 1,
    searchQuery: '',
  },
  reducers: {
    clearSearch: (state) => {
      state.searchResults = []
      state.hasMore = true
      state.currentPage = 1
      state.searchQuery = ''
    },
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(searchTokens.pending, (state) => {
        state.searchLoading = true
        state.searchError = null
      })
      .addCase(searchTokens.fulfilled, (state, action) => {
        state.searchLoading = false
        const { tokens, hasMore, page, isNewSearch } = action.payload
        
        if (isNewSearch) {
          state.searchResults = tokens
        } else {
          state.searchResults = [...state.searchResults, ...tokens]
        }
        
        state.hasMore = hasMore
        state.currentPage = page
      })
      .addCase(searchTokens.rejected, (state, action) => {
        state.searchLoading = false
        const error = action.error
        if (error.message.includes('429')) {
          state.searchError = 'Rate limited. Please wait a moment before searching again.'
        } else {
          state.searchError = error.message
        }
      })
      .addCase(fetchTrendingTokens.pending, (state) => {
        state.trendingLoading = true
        state.trendingError = null
      })
      .addCase(fetchTrendingTokens.fulfilled, (state, action) => {
        state.trendingLoading = false
        state.trendingTokens = action.payload
      })
      .addCase(fetchTrendingTokens.rejected, (state, action) => {
        state.trendingLoading = false
        const error = action.error
        if (error.message.includes('429')) {
          state.trendingError = 'Rate limited. Please wait a moment before loading trending tokens.'
        } else {
          state.trendingError = error.message
        }
      })
  }
})

export const { clearSearch, setSearchQuery } = tokensSlice.actions
export default tokensSlice.reducer