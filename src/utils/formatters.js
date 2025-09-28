export const formatCurrency = (amount, currency = 'USD') => {
  if (amount === null || amount === undefined) return '$0.00'
  
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: amount < 1 ? 6 : 2,
  }).format(amount)
}

export const formatPercentage = (percentage) => {
  if (percentage === null || percentage === undefined) return '0.00%'
  
  return `${percentage > 0 ? '+' : ''}${percentage.toFixed(2)}%`
}

export const formatNumber = (number, decimals = 2) => {
  if (number === null || number === undefined) return '0'
  
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  }).format(number)
}

export const shortenAddress = (address, startChars = 6, endChars = 4) => {
  if (!address) return ''
  return `${address.slice(0, startChars)}...${address.slice(-endChars)}`
}

export const formatLastUpdated = (timestamp) => {
  if (!timestamp) return 'Never'
  
  const date = new Date(timestamp)
  const now = new Date()
  const diffInMs = now - date
  const diffInSeconds = Math.floor(diffInMs / 1000)
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60))
  
  if (diffInSeconds < 60) return `${diffInSeconds}s ago`
  if (diffInMinutes === 1) return '1 minute ago'
  if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`

  const diffInHours = Math.floor(diffInMinutes / 60)
  if (diffInHours === 1) return '1 hour ago'
  if (diffInHours < 24) return `${diffInHours} hours ago`
  
  return date.toLocaleDateString()
}