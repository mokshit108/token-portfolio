Crypto Portfolio Tracker
A modern, responsive cryptocurrency portfolio tracker built with React and Redux. This application allows users to manage a watchlist, track token holdings, and visualize portfolio allocation with real-time price updates and interactive charts.
Features
Responsive Design: Optimized for both desktop and mobile devices.
Watchlist Management: Add, search, and remove tokens from your personal watchlist.
Holdings Tracking: Enter and update your holdings for each token.
Real-Time Prices: Fetches live token prices and market data from CoinGecko.
Portfolio Overview: Visualize your portfolio allocation with pie charts and percentage breakdowns.
Sparklines: View 7-day price trends for each token.
User-Friendly Modals: Easily search and add tokens with intuitive modal dialogs.
Last Updated Indicator: See when your portfolio data was last refreshed.
Getting Started
Prerequisites
Node.js (v14 or higher recommended)
npm or yarn
Installation
Clone the repository:
Install dependencies:
Start the development server:
Open your browser:
Visit http://localhost:3000 to view the app.
Project Structure
src/components/portfolio/ – Main portfolio and watchlist components
src/components/modals/ – Modal dialogs for adding/searching tokens
src/store/ – Redux slices and store configuration
src/utils/ – Utility functions and formatters
src/services/ – API service integrations
API
This project uses the CoinGecko API for fetching token prices and market data.
Customization
Styling: Tailwind CSS and custom styles for a modern look.
State Management: Redux Toolkit for predictable state management.
API Integration: Easily extendable to support other data providers.
License
MIT