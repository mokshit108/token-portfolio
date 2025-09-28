import React from 'react'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useAccount, useDisconnect } from 'wagmi'
import { shortenAddress } from '../../utils/formatters'
import Button from '../common/Button'

const WalletConnect = () => {
  const { address, isConnected } = useAccount()
  const { disconnect } = useDisconnect()
  
  if (isConnected) {
    return (
      <div className="flex items-center space-x-3">
        <div className="text-sm text-white">
          Connected: {shortenAddress(address)}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => disconnect()}
        >
          Disconnect
        </Button>
      </div>
    )
  }
  
  // Method 1: Using ConnectButton.Custom for full control
  return (
    <ConnectButton.Custom>
      {({
        account,
        chain,
        openAccountModal,
        openChainModal,
        openConnectModal,
        authenticationStatus,
        mounted,
      }) => {
        const ready = mounted && authenticationStatus !== 'loading'
        const connected =
          ready &&
          account &&
          chain &&
          (!authenticationStatus ||
            authenticationStatus === 'authenticated')

        return (
          <div
            {...(!ready && {
              'aria-hidden': true,
              'style': {
                opacity: 0,
                pointerEvents: 'none',
                userSelect: 'none',
              },
            })}
          >
            {(() => {
              if (!connected) {
                return (
                  <Button
                    variant="green"
                    size="base"
                    padding="px-0"
                    
                    onClick={openConnectModal}
                    className="rounded-3xl py-4 px-1 font-normal"
                    iconLeft={
                      <svg 
                        className="w-4 h-4" 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                      >
                        <path 
                          strokeLinecap="round" 
                          strokeLinejoin="round" 
                          strokeWidth={2} 
                          d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" 
                        />
                      </svg>
                    }
                  >
                    Connect Wallet
                  </Button>
                )
              }

              if (chain.unsupported) {
                return (
                  <Button
                    variant="danger"
                    size="base"
                    onClick={openChainModal}
                  >
                    Wrong network
                  </Button>
                )
              }

              return (
                <div className="flex items-center space-x-1">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={openChainModal}
                  >
                    {chain.hasIcon && (
                      <div className="w-2 h-2 rounded-2xl overflow-hidden mr-2">
                        {chain.iconUrl && (
                          <img
                            alt={chain.name ?? 'Chain icon'}
                            src={chain.iconUrl}
                            className="w-4 h-4"
                          />
                        )}
                      </div>
                    )}
                    {chain.name}
                  </Button>

                  <Button
                    variant="green"
                    size="base"
                    onClick={openAccountModal}
                  >
                    {account.displayName}
                    {account.displayBalance
                      ? ` (${account.displayBalance})`
                      : ''}
                  </Button>
                </div>
              )
            })()}
          </div>
        )
      }}
    </ConnectButton.Custom>
  )

  // Method 2: Simple styling with CSS classes (alternative approach)
  // Uncomment below and comment out Method 1 if you prefer this approach
  /*
  return (
    <div className="custom-connect-button">
      <ConnectButton 
        showBalance={false}
        chainStatus="icon"
      />
    </div>
  )
  */
}

export default WalletConnect