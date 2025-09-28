// src/store/slices/walletSlice.js
import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  address: null,
  isConnected: false,
  chainId: null,
  balance: null,
  connector: null,
  isConnecting: false,
  isReconnecting: false,
  error: null,
}

const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    setWalletConnecting: (state, action) => {
      state.isConnecting = action.payload
      state.error = null
    },
    setWalletConnected: (state, action) => {
      const { address, chainId, connector } = action.payload
      state.address = address
      state.isConnected = true
      state.chainId = chainId
      state.connector = connector
      state.isConnecting = false
      state.isReconnecting = false
      state.error = null
    },
    setWalletDisconnected: (state) => {
      state.address = null
      state.isConnected = false
      state.chainId = null
      state.balance = null
      state.connector = null
      state.isConnecting = false
      state.isReconnecting = false
      state.error = null
    },
    setWalletBalance: (state, action) => {
      state.balance = action.payload
    },
    setWalletChain: (state, action) => {
      state.chainId = action.payload
    },
    setWalletReconnecting: (state, action) => {
      state.isReconnecting = action.payload
    },
    setWalletError: (state, action) => {
      state.error = action.payload
      state.isConnecting = false
      state.isReconnecting = false
    },
    clearWalletError: (state) => {
      state.error = null
    }
  }
})

export const {
  setWalletConnecting,
  setWalletConnected,
  setWalletDisconnected,
  setWalletBalance,
  setWalletChain,
  setWalletReconnecting,
  setWalletError,
  clearWalletError
} = walletSlice.actions

// Selectors
export const selectWalletAddress = (state) => state.wallet.address
export const selectIsWalletConnected = (state) => state.wallet.isConnected
export const selectWalletChainId = (state) => state.wallet.chainId
export const selectWalletBalance = (state) => state.wallet.balance
export const selectWalletConnector = (state) => state.wallet.connector
export const selectIsWalletConnecting = (state) => state.wallet.isConnecting
export const selectIsWalletReconnecting = (state) => state.wallet.isReconnecting
export const selectWalletError = (state) => state.wallet.error

export default walletSlice.reducer