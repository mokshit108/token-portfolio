import React, { useState, useEffect, useCallback } from 'react'
import { Provider, useDispatch, useSelector } from 'react-redux'
import { WagmiProvider } from 'wagmi'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RainbowKitProvider, darkTheme } from '@rainbow-me/rainbowkit'
import { store } from './store'
import { config } from './config/wagmi'
import { initializeDefaultTokens, selectPortfolioTotal } from './store/slices/portfolioSlice'
import PortfolioOverview from './components/portfolio/PortfolioOverview'
import WatchlistTable from './components/portfolio/WatchlistTable'
import AddTokenModal from './components/modals/AddTokenModal'
import WalletConnect from './components/wallet/WalletConnect'
import '@rainbow-me/rainbowkit/styles.css'
import './index.css'
import portfolioIcon from './assets/app-icon.png';

const queryClient = new QueryClient()

function Portfolio() {
  const [isAddTokenModalOpen, setIsAddTokenModalOpen] = useState(false)
  const [currentPageTokens, setCurrentPageTokens] = useState([])
  const dispatch = useDispatch()
  const portfolioTotal = useSelector(selectPortfolioTotal)

  useEffect(() => {
    // Always clear localStorage and force fresh initialization for debugging
    console.log('[App] Clearing localStorage and initializing with fresh data...')
    localStorage.removeItem('watchlist')
    localStorage.removeItem('holdings')
    dispatch(initializeDefaultTokens())
  }, [dispatch])

  // Memoize the page tokens change handler to prevent unnecessary re-renders
  const handlePageTokensChange = useCallback((tokens) => {
    setCurrentPageTokens(tokens)
  }, [])


  return (
    <div className="bg-[#212124]">

      {/* Header */}
      <header className="bg-[#212124] ">
        <div className=" px-4 sm:px-6 lg:px-4">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <img
                src={portfolioIcon}
                alt="Portfolio Icon"
                className="w-8 h-8 rounded object-cover"
              />
              <h1
                className="text-white font-semibold text-xl leading-6"
                style={{
                  fontFamily: 'Inter',
                  fontWeight: 500,
                  fontSize: '20px',
                  lineHeight: '24px',
                  letterSpacing: '0%'
                }}
              >
                Token Portfolio
              </h1>
            </div>

            <div className="flex items-center space-x-4">
              <WalletConnect />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-6 bg-[#212124]">
        <div className="space-y-8">
          {/* Portfolio Overview */}
          <div className="grid grid-cols-1 gap-6">
            <PortfolioOverview currentPageTokens={currentPageTokens} />
          </div>

          {/* Watchlist Table */}
          <WatchlistTable 
            onAddToken={() => setIsAddTokenModalOpen(true)} 
            onPageTokensChange={handlePageTokensChange}
          />
        </div>
      </main>

      {/* Add Token Modal */}
      <AddTokenModal
        isOpen={isAddTokenModalOpen}
        onClose={() => setIsAddTokenModalOpen(false)}
      />
    </div>
  )
}

function App() {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider theme={darkTheme()}>
          <Provider store={store}>
            <Portfolio />
          </Provider>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  )
}

export default App