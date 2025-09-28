import { getDefaultConfig } from '@rainbow-me/rainbowkit'
import { mainnet, polygon, optimism, arbitrum } from 'wagmi/chains'

export const config = getDefaultConfig({
  appName: 'Token Portfolio',
  projectId: '8a1b95b83d02ebaa22fd1250278af76c', // Get this from WalletConnect Cloud
  chains: [mainnet, polygon, optimism, arbitrum],
  ssr: false, // If your dApp uses server side rendering (SSR)
})