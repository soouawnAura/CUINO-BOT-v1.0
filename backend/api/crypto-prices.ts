import type { Hono } from 'hono'

type Bindings = { DB: D1Database; ASSETS: Fetcher; R2: R2Bucket }
type App = Hono<{ Bindings: Bindings }>

export default (app: App) => {
  // Get real-time crypto prices from CoinGecko API (free tier) with custom coins
  app.get('/api/crypto-prices', async (c) => {
    try {
      const coins = c.req.query('coins') || 'bitcoin,ethereum'
      
      const response = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${coins}&vs_currencies=usd&include_24hr_change=true`
      )
      
      if (!response.ok) {
        return c.json({ error: 'Failed to fetch prices' }, 500)
      }

      const data = await response.json()

      return c.json({
        data,
        timestamp: new Date().toISOString()
      })
    } catch (error) {
      console.error('Error fetching crypto prices:', error)
      return c.json({ error: 'Failed to fetch prices' }, 500)
    }
  })
  
  // Get list of available coins
  app.get('/api/coins-list', async (c) => {
    try {
      // Return popular trading pairs
      const popularCoins = [
        { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin' },
        { id: 'ethereum', symbol: 'ETH', name: 'Ethereum' },
        { id: 'binancecoin', symbol: 'BNB', name: 'Binance Coin' },
        { id: 'ripple', symbol: 'XRP', name: 'Ripple' },
        { id: 'cardano', symbol: 'ADA', name: 'Cardano' },
        { id: 'solana', symbol: 'SOL', name: 'Solana' },
        { id: 'polkadot', symbol: 'DOT', name: 'Polkadot' },
        { id: 'dogecoin', symbol: 'DOGE', name: 'Dogecoin' },
        { id: 'avalanche-2', symbol: 'AVAX', name: 'Avalanche' },
        { id: 'chainlink', symbol: 'LINK', name: 'Chainlink' },
        { id: 'polygon', symbol: 'MATIC', name: 'Polygon' },
        { id: 'litecoin', symbol: 'LTC', name: 'Litecoin' },
        { id: 'uniswap', symbol: 'UNI', name: 'Uniswap' },
        { id: 'stellar', symbol: 'XLM', name: 'Stellar' },
        { id: 'cosmos', symbol: 'ATOM', name: 'Cosmos' }
      ]
      
      return c.json({ coins: popularCoins })
    } catch (error) {
      console.error('Error fetching coins list:', error)
      return c.json({ error: 'Failed to fetch coins' }, 500)
    }
  })

  // Get calculated RSI values (simulated for now)
  app.get('/api/crypto-rsi', async (c) => {
    try {
      // In a real implementation, you would calculate RSI from historical price data
      // For now, we'll return realistic simulated values
      const btcRsi = Math.floor(Math.random() * 30) + 40 // 40-70 range
      const ethRsi = Math.floor(Math.random() * 30) + 40 // 40-70 range

      return c.json({
        btc: btcRsi,
        eth: ethRsi,
        timestamp: new Date().toISOString()
      })
    } catch (error) {
      console.error('Error calculating RSI:', error)
      return c.json({ error: 'Failed to calculate RSI' }, 500)
    }
  })
}
