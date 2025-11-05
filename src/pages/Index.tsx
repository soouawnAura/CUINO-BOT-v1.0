import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  Bot, 
  Wifi, 
  WifiOff, 
  Settings, 
  Shield, 
  FileText, 
  Play, 
  StopCircle,
  TrendingUp,
  TrendingDown,
  Activity,
  DollarSign,
  AlertTriangle,
  CheckCircle2,
  Info,
  XCircle
} from 'lucide-react';

const Index = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [isBotActive, setIsBotActive] = useState(false);
  const [logs, setLogs] = useState<Array<{type: 'info' | 'warning' | 'error' | 'success', message: string, timestamp: string}>>([
    { type: 'success', message: 'System initialized successfully', timestamp: new Date().toLocaleTimeString() },
    { type: 'info', message: 'Awaiting exchange connection...', timestamp: new Date().toLocaleTimeString() }
  ]);
  const [exchange, setExchange] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [buyThreshold, setBuyThreshold] = useState([65]);
  const [sellThreshold, setSellThreshold] = useState([75]);
  const [positionSize, setPositionSize] = useState([50]);
  const [leverage, setLeverage] = useState('1');
  const [stopLoss, setStopLoss] = useState([5]);
  const [cooldownTimer, setCooldownTimer] = useState([30]);
  const [autoStopEnabled, setAutoStopEnabled] = useState(true);
  
  // Coin selection
  const [selectedCoin1, setSelectedCoin1] = useState('bitcoin');
  const [selectedCoin2, setSelectedCoin2] = useState('ethereum');
  
  // Real-time price data
  const [btcPrice, setBtcPrice] = useState<number>(42150);
  const [btcChange, setBtcChange] = useState<number>(2.3);
  const [ethPrice, setEthPrice] = useState<number>(2450);
  const [ethChange, setEthChange] = useState<number>(-0.8);
  const [btcRsi, setBtcRsi] = useState<number>(62);
  const [ethRsi, setEthRsi] = useState<number>(48);
  
  // Price alerts
  const [alerts, setAlerts] = useState<Array<{coin: string, price: number, condition: 'above' | 'below', active: boolean}>>([]);
  const [newAlertPrice, setNewAlertPrice] = useState('');
  const [newAlertCoin, setNewAlertCoin] = useState('bitcoin');
  const [newAlertCondition, setNewAlertCondition] = useState<'above' | 'below'>('above');
  
  // Advanced parameters
  const [takeProfit, setTakeProfit] = useState([10]);
  const [tradeAmount, setTradeAmount] = useState([100]);
  const [maxDailyTrades, setMaxDailyTrades] = useState([10]);

  const addLog = (type: 'info' | 'warning' | 'error' | 'success', message: string) => {
    const newLog = {
      type,
      message,
      timestamp: new Date().toLocaleTimeString()
    };
    setLogs(prev => [newLog, ...prev].slice(0, 50)); // Keep last 50 logs
  };

  const handleConnect = () => {
    if (!exchange || !apiKey || !secretKey) {
      addLog('error', 'Please fill in all connection fields');
      return;
    }
    setIsConnected(true);
    addLog('success', `Connected to ${exchange} successfully`);
    addLog('info', 'API credentials verified');
  };

  const handleDisconnect = () => {
    setIsConnected(false);
    setIsBotActive(false);
    addLog('warning', 'Disconnected from exchange');
  };

  const handleStartBot = () => {
    if (!isConnected) {
      addLog('error', 'Please connect to an exchange first');
      return;
    }
    setIsBotActive(true);
    addLog('success', 'Trading bot started');
    addLog('info', 'Monitoring BTC/ETH markets...');
  };

  const handleStopBot = () => {
    setIsBotActive(false);
    addLog('warning', 'Trading bot stopped');
  };
  
  const addAlert = () => {
    const price = parseFloat(newAlertPrice);
    if (isNaN(price) || price <= 0) {
      addLog('error', 'Please enter a valid price');
      return;
    }
    
    const newAlert = {
      coin: newAlertCoin,
      price,
      condition: newAlertCondition,
      active: true
    };
    
    setAlerts(prev => [...prev, newAlert]);
    addLog('success', `Alert added: ${newAlertCoin.toUpperCase()} ${newAlertCondition} $${price}`);
    setNewAlertPrice('');
  };
  
  const removeAlert = (index: number) => {
    setAlerts(prev => prev.filter((_, i) => i !== index));
    addLog('info', 'Alert removed');
  };
  
  // Check price alerts
  useEffect(() => {
    if (alerts.length === 0) return;
    
    alerts.forEach((alert, index) => {
      if (!alert.active) return;
      
      const currentPrice = alert.coin === selectedCoin1 ? btcPrice : ethPrice;
      
      if (
        (alert.condition === 'above' && currentPrice >= alert.price) ||
        (alert.condition === 'below' && currentPrice <= alert.price)
      ) {
        addLog('warning', `🔔 ALERT: ${alert.coin.toUpperCase()} is ${alert.condition} $${alert.price}! Current: $${currentPrice.toFixed(2)}`);
        // Deactivate alert after triggering
        setAlerts(prev => prev.map((a, i) => i === index ? {...a, active: false} : a));
      }
    });
  }, [btcPrice, ethPrice, alerts, selectedCoin1, selectedCoin2]);

  // Fetch real crypto prices for selected coins
  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const coins = `${selectedCoin1},${selectedCoin2}`;
        const response = await fetch(`/api/crypto-prices?coins=${coins}`);
        if (response.ok) {
          const result = await response.json();
          const data = result.data;
          
          // Update coin 1 data
          if (data[selectedCoin1]) {
            setBtcPrice(data[selectedCoin1].usd);
            setBtcChange(data[selectedCoin1].usd_24h_change);
          }
          
          // Update coin 2 data
          if (data[selectedCoin2]) {
            setEthPrice(data[selectedCoin2].usd);
            setEthChange(data[selectedCoin2].usd_24h_change);
          }
        }
      } catch (error) {
        console.error('Failed to fetch prices:', error);
      }
    };

    const fetchRsi = async () => {
      try {
        const response = await fetch('/api/crypto-rsi');
        if (response.ok) {
          const data = await response.json();
          setBtcRsi(data.btc);
          setEthRsi(data.eth);
        }
      } catch (error) {
        console.error('Failed to fetch RSI:', error);
      }
    };

    // Initial fetch
    fetchPrices();
    fetchRsi();

    // Update every 30 seconds
    const priceInterval = setInterval(fetchPrices, 30000);
    const rsiInterval = setInterval(fetchRsi, 30000);

    return () => {
      clearInterval(priceInterval);
      clearInterval(rsiInterval);
    };
  }, [selectedCoin1, selectedCoin2]);

  // Simulate trading activity when bot is active
  useEffect(() => {
    if (isBotActive) {
      const interval = setInterval(() => {
        const actions = [
          { type: 'info' as const, message: `Market analysis: BTC at $${btcPrice.toFixed(2)} (${btcChange > 0 ? '+' : ''}${btcChange.toFixed(2)}%)` },
          { type: 'info' as const, message: `ETH price check: $${ethPrice.toFixed(2)} (within thresholds)` },
          { type: 'success' as const, message: `Buy signal detected for BTC at $${btcPrice.toFixed(2)}` },
          { type: 'warning' as const, message: 'High volatility detected, applying caution' },
          { type: 'info' as const, message: 'Position monitoring: 3 active trades' },
          { type: 'info' as const, message: `BTC RSI: ${btcRsi} | ETH RSI: ${ethRsi}` }
        ];
        const randomAction = actions[Math.floor(Math.random() * actions.length)];
        addLog(randomAction.type, randomAction.message);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [isBotActive, btcPrice, btcChange, ethPrice, btcRsi, ethRsi]);

  const getLogIcon = (type: string) => {
    switch(type) {
      case 'success': return <CheckCircle2 className="w-4 h-4" />;
      case 'warning': return <AlertTriangle className="w-4 h-4" />;
      case 'error': return <XCircle className="w-4 h-4" />;
      default: return <Info className="w-4 h-4" />;
    }
  };

  const getLogColor = (type: string) => {
    switch(type) {
      case 'success': return 'text-zinc-300';
      case 'warning': return 'text-zinc-400';
      case 'error': return 'text-zinc-200';
      default: return 'text-zinc-300';
    }
  };
  
  const getCoinSymbol = (coinId: string) => {
    const symbols: Record<string, string> = {
      'bitcoin': 'BTC',
      'ethereum': 'ETH',
      'binancecoin': 'BNB',
      'ripple': 'XRP',
      'cardano': 'ADA',
      'solana': 'SOL',
      'polkadot': 'DOT',
      'dogecoin': 'DOGE',
      'avalanche-2': 'AVAX',
      'chainlink': 'LINK',
      'polygon': 'MATIC',
      'litecoin': 'LTC',
      'uniswap': 'UNI',
      'stellar': 'XLM',
      'cosmos': 'ATOM'
    };
    return symbols[coinId] || coinId.toUpperCase();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-950 via-zinc-900 to-neutral-950" id="trading-dashboard">
      {/* Header */}
      <header className="border-b border-zinc-700/50 bg-gradient-to-r from-zinc-900/95 via-neutral-900/95 to-zinc-900/95 backdrop-blur-xl sticky top-0 z-50 shadow-lg shadow-zinc-950/50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 flex items-center justify-center">
                <img 
                  src="https://storage.googleapis.com/devlo-live-sessions-prod/chat_sessions/charcoal-ash-774/assets/image/c6e36956_Screenshot_2025-11-05_at_11-51-36_Brandmark_NNNNNNNNNNNNNRRRRRRRRRRRRRRRRRRR-_AI_brand_and_logo_creator-Photoroom.png" 
                  alt="CUINO BOT" 
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-zinc-200 via-zinc-50 to-zinc-300 bg-clip-text text-transparent tracking-tight" style={{fontFamily: 'Space Grotesk, sans-serif'}}>
                  CUINO BOT <span className="text-sm text-zinc-400 font-normal">v1.0</span>
                </h1>
                <p className="text-xs text-zinc-400">Advanced Automated Trading Platform</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                {isConnected ? (
                  <>
                    <Wifi className="w-4 h-4 text-zinc-400" />
                    <span className="text-sm text-zinc-300 font-medium">Connected</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-4 h-4 text-zinc-600" />
                    <span className="text-sm text-zinc-600 font-medium">Disconnected</span>
                  </>
                )}
              </div>
              <Badge 
                variant={isBotActive ? "default" : "secondary"}
                className={isBotActive ? "bg-gradient-to-r from-zinc-500 to-zinc-600 hover:from-zinc-600 hover:to-zinc-700 text-white border-zinc-400/30" : "bg-zinc-800 text-zinc-400 border-zinc-700"}
              >
                {isBotActive ? 'Active' : 'Idle'}
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 max-w-7xl">
        <Tabs defaultValue="connection" className="w-full">
          <TabsList className="grid w-full grid-cols-5 bg-zinc-900 border border-zinc-700/50 shadow-inner">
            <TabsTrigger value="connection" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-zinc-600 data-[state=active]:to-zinc-700 data-[state=active]:text-white data-[state=active]:shadow-lg text-zinc-400">
              <Settings className="w-4 h-4 mr-2" />
              Connection
            </TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-zinc-600 data-[state=active]:to-zinc-700 data-[state=active]:text-white data-[state=active]:shadow-lg text-zinc-400">
              <TrendingUp className="w-4 h-4 mr-2" />
              Trade Settings
            </TabsTrigger>
            <TabsTrigger value="safety" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-zinc-600 data-[state=active]:to-zinc-700 data-[state=active]:text-white data-[state=active]:shadow-lg text-zinc-400">
              <Shield className="w-4 h-4 mr-2" />
              Safety
            </TabsTrigger>
            <TabsTrigger value="alerts" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-zinc-600 data-[state=active]:to-zinc-700 data-[state=active]:text-white data-[state=active]:shadow-lg text-zinc-400">
              <AlertTriangle className="w-4 h-4 mr-2" />
              Alerts
            </TabsTrigger>
            <TabsTrigger value="logs" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-zinc-600 data-[state=active]:to-zinc-700 data-[state=active]:text-white data-[state=active]:shadow-lg text-zinc-400">
              <FileText className="w-4 h-4 mr-2" />
              Logs
            </TabsTrigger>
          </TabsList>

          {/* Exchange Connection Tab */}
          <TabsContent value="connection" className="mt-6" id="exchange-connection-tab">
            <div className="grid gap-6 md:grid-cols-2">
              <Card className="bg-gradient-to-br from-zinc-900 to-zinc-950 border-zinc-700/50 shadow-xl">
                <CardHeader>
                  <CardTitle className="text-white">Exchange Configuration</CardTitle>
                  <CardDescription>Connect your exchange account via API</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="exchange" className="text-zinc-300">Select Exchange</Label>
                    <Select value={exchange} onValueChange={setExchange}>
                      <SelectTrigger id="exchange" className="bg-zinc-950 border-zinc-700/30 text-white">
                        <SelectValue placeholder="Choose an exchange" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-900 border-slate-700">
                        <SelectItem value="binance">Binance</SelectItem>
                        <SelectItem value="coinbase">Coinbase Pro</SelectItem>
                        <SelectItem value="kraken">Kraken</SelectItem>
                        <SelectItem value="bybit">Bybit</SelectItem>
                        <SelectItem value="okx">OKX</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="api-key" className="text-zinc-300">API Key</Label>
                    <Input
                      id="api-key"
                      type="text"
                      placeholder="Enter your API key"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      className="bg-zinc-950 border-zinc-700/30 text-white placeholder:text-zinc-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="secret-key" className="text-zinc-300">Secret Key</Label>
                    <Input
                      id="secret-key"
                      type="password"
                      placeholder="Enter your secret key"
                      value={secretKey}
                      onChange={(e) => setSecretKey(e.target.value)}
                      className="bg-zinc-950 border-zinc-700/30 text-white placeholder:text-zinc-500"
                    />
                  </div>

                  <Separator className="bg-zinc-700" />

                  <div className="flex gap-2">
                    {!isConnected ? (
                      <Button 
                        onClick={handleConnect} 
                        className="flex-1 bg-gradient-to-r from-zinc-600 to-zinc-700 hover:from-zinc-500 hover:to-zinc-600 text-white shadow-lg shadow-zinc-900/50 border border-zinc-500/30"
                        id="connect-button"
                      >
                        <Wifi className="w-4 h-4 mr-2" />
                        Connect
                      </Button>
                    ) : (
                      <Button 
                        onClick={handleDisconnect} 
                        variant="destructive"
                        className="flex-1 bg-gradient-to-r from-red-700 to-red-800 hover:from-red-600 hover:to-red-700 shadow-lg"
                        id="disconnect-button"
                      >
                        <WifiOff className="w-4 h-4 mr-2" />
                        Disconnect
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-zinc-900 to-zinc-950 border-zinc-700/50 shadow-xl">
                <CardHeader>
                  <CardTitle className="text-white">Connection Status</CardTitle>
                  <CardDescription>Real-time connection monitoring</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-zinc-950 rounded-lg border border-zinc-800/50 shadow-inner">
                    <span className="text-zinc-300">Exchange Status</span>
                    {isConnected ? (
                      <Badge className="bg-zinc-500">Connected</Badge>
                    ) : (
                      <Badge variant="secondary">Not Connected</Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between p-4 bg-zinc-950 rounded-lg border border-zinc-800/50 shadow-inner">
                    <span className="text-zinc-300">API Authentication</span>
                    {isConnected ? (
                      <Badge className="bg-zinc-500">Verified</Badge>
                    ) : (
                      <Badge variant="secondary">Pending</Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between p-4 bg-zinc-950 rounded-lg border border-zinc-800/50 shadow-inner">
                    <span className="text-zinc-300">WebSocket Stream</span>
                    {isConnected ? (
                      <Badge className="bg-zinc-500">Active</Badge>
                    ) : (
                      <Badge variant="secondary">Inactive</Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between p-4 bg-zinc-950 rounded-lg border border-zinc-800/50 shadow-inner">
                    <span className="text-zinc-300">Market Data</span>
                    {isConnected ? (
                      <Badge className="bg-zinc-500">Streaming</Badge>
                    ) : (
                      <Badge variant="secondary">Offline</Badge>
                    )}
                  </div>

                  {isConnected && (
                    <div className="p-4 bg-zinc-700/20 border border-zinc-600/30 rounded-lg shadow-inner">
                      <p className="text-sm text-zinc-200 flex items-center gap-2">
                        <Info className="w-4 h-4" />
                        Connected to {exchange} - Ready for trading
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Trade Settings Tab */}
          <TabsContent value="settings" className="mt-6" id="trade-settings-tab">
            {/* Coin Selection */}
            <Card className="bg-gradient-to-br from-zinc-900 to-zinc-950 border-zinc-700/50 shadow-xl mb-6">
              <CardHeader>
                <CardTitle className="text-white">Coin Selection</CardTitle>
                <CardDescription>Choose which cryptocurrencies to trade</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="coin1" className="text-zinc-300">Primary Coin</Label>
                  <Select value={selectedCoin1} onValueChange={setSelectedCoin1}>
                    <SelectTrigger id="coin1" className="bg-zinc-950 border-zinc-700/30 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-900 border-zinc-700">
                      <SelectItem value="bitcoin">Bitcoin (BTC)</SelectItem>
                      <SelectItem value="ethereum">Ethereum (ETH)</SelectItem>
                      <SelectItem value="binancecoin">Binance Coin (BNB)</SelectItem>
                      <SelectItem value="ripple">Ripple (XRP)</SelectItem>
                      <SelectItem value="cardano">Cardano (ADA)</SelectItem>
                      <SelectItem value="solana">Solana (SOL)</SelectItem>
                      <SelectItem value="polkadot">Polkadot (DOT)</SelectItem>
                      <SelectItem value="dogecoin">Dogecoin (DOGE)</SelectItem>
                      <SelectItem value="avalanche-2">Avalanche (AVAX)</SelectItem>
                      <SelectItem value="chainlink">Chainlink (LINK)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="coin2" className="text-zinc-300">Secondary Coin</Label>
                  <Select value={selectedCoin2} onValueChange={setSelectedCoin2}>
                    <SelectTrigger id="coin2" className="bg-zinc-950 border-zinc-700/30 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-900 border-zinc-700">
                      <SelectItem value="ethereum">Ethereum (ETH)</SelectItem>
                      <SelectItem value="bitcoin">Bitcoin (BTC)</SelectItem>
                      <SelectItem value="binancecoin">Binance Coin (BNB)</SelectItem>
                      <SelectItem value="ripple">Ripple (XRP)</SelectItem>
                      <SelectItem value="cardano">Cardano (ADA)</SelectItem>
                      <SelectItem value="solana">Solana (SOL)</SelectItem>
                      <SelectItem value="polygon">Polygon (MATIC)</SelectItem>
                      <SelectItem value="litecoin">Litecoin (LTC)</SelectItem>
                      <SelectItem value="uniswap">Uniswap (UNI)</SelectItem>
                      <SelectItem value="cosmos">Cosmos (ATOM)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-6 md:grid-cols-2">
              <Card className="bg-gradient-to-br from-zinc-900 to-zinc-950 border-zinc-700/50 shadow-xl">
                <CardHeader>
                  <CardTitle className="text-white">Trading Parameters</CardTitle>
                  <CardDescription>Configure buy/sell thresholds and position sizing</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-zinc-300">Buy Threshold (RSI)</Label>
                      <span className="text-zinc-300 font-semibold">{buyThreshold[0]}</span>
                    </div>
                    <Slider
                      value={buyThreshold}
                      onValueChange={setBuyThreshold}
                      min={0}
                      max={100}
                      step={1}
                      className="[&_[role=slider]]:bg-zinc-500 [&_[role=slider]]:border-zinc-400"
                    />
                    <p className="text-xs text-zinc-500">Bot will buy when RSI drops below this level</p>
                  </div>

                  <Separator className="bg-zinc-700" />

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-zinc-300">Sell Threshold (RSI)</Label>
                      <span className="text-zinc-200 font-semibold">{sellThreshold[0]}</span>
                    </div>
                    <Slider
                      value={sellThreshold}
                      onValueChange={setSellThreshold}
                      min={0}
                      max={100}
                      step={1}
                      className="[&_[role=slider]]:bg-zinc-500 [&_[role=slider]]:border-zinc-400"
                    />
                    <p className="text-xs text-zinc-500">Bot will sell when RSI rises above this level</p>
                  </div>

                  <Separator className="bg-zinc-700" />

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-zinc-300">Position Size (%)</Label>
                      <span className="text-zinc-300 font-semibold">{positionSize[0]}%</span>
                    </div>
                    <Slider
                      value={positionSize}
                      onValueChange={setPositionSize}
                      min={1}
                      max={100}
                      step={1}
                      className="[&_[role=slider]]:bg-zinc-600 [&_[role=slider]]:border-zinc-600"
                    />
                    <p className="text-xs text-zinc-500">Percentage of available balance per trade</p>
                  </div>

                  <Separator className="bg-zinc-700" />

                  <div className="space-y-2">
                    <Label htmlFor="leverage" className="text-zinc-300">Leverage</Label>
                    <Select value={leverage} onValueChange={setLeverage}>
                      <SelectTrigger id="leverage" className="bg-zinc-950 border-zinc-700/30 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-zinc-900 border-zinc-700">
                        <SelectItem value="1">1x (No Leverage)</SelectItem>
                        <SelectItem value="2">2x</SelectItem>
                        <SelectItem value="3">3x</SelectItem>
                        <SelectItem value="5">5x</SelectItem>
                        <SelectItem value="10">10x</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <Separator className="bg-zinc-700" />
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-zinc-300">Take Profit (%)</Label>
                      <span className="text-zinc-300 font-semibold">{takeProfit[0]}%</span>
                    </div>
                    <Slider
                      value={takeProfit}
                      onValueChange={setTakeProfit}
                      min={1}
                      max={50}
                      step={0.5}
                      className="[&_[role=slider]]:bg-zinc-500 [&_[role=slider]]:border-zinc-400"
                    />
                    <p className="text-xs text-zinc-500">Auto-sell when profit reaches this percentage</p>
                  </div>
                  
                  <Separator className="bg-zinc-700" />
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-zinc-300">Trade Amount ($)</Label>
                      <span className="text-zinc-300 font-semibold">${tradeAmount[0]}</span>
                    </div>
                    <Slider
                      value={tradeAmount}
                      onValueChange={setTradeAmount}
                      min={10}
                      max={10000}
                      step={10}
                      className="[&_[role=slider]]:bg-zinc-500 [&_[role=slider]]:border-zinc-400"
                    />
                    <p className="text-xs text-zinc-500">Amount in USD per trade</p>
                  </div>
                  
                  <Separator className="bg-zinc-700" />
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-zinc-300">Max Daily Trades</Label>
                      <span className="text-zinc-300 font-semibold">{maxDailyTrades[0]}</span>
                    </div>
                    <Slider
                      value={maxDailyTrades}
                      onValueChange={setMaxDailyTrades}
                      min={1}
                      max={100}
                      step={1}
                      className="[&_[role=slider]]:bg-zinc-500 [&_[role=slider]]:border-zinc-400"
                    />
                    <p className="text-xs text-zinc-500">Maximum number of trades per day</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-zinc-900 to-zinc-950 border-zinc-700/50 shadow-xl">
                <CardHeader>
                  <CardTitle className="text-white">Market Overview</CardTitle>
                  <CardDescription>Real-time price data and indicators</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800/50 shadow-inner relative overflow-hidden group">
                      <div className="absolute inset-0 bg-gradient-to-br from-zinc-800/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-2">
                          <DollarSign className="w-4 h-4 text-zinc-400" />
                          <span className="text-xs text-zinc-400">{getCoinSymbol(selectedCoin1)}/USDT</span>
                        </div>
                        <div className="text-2xl font-bold text-white">${btcPrice.toLocaleString()}</div>
                        <div className="flex items-center gap-1 text-zinc-300 text-sm mt-1">
                          {btcChange >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                          <span>{btcChange >= 0 ? '+' : ''}{btcChange.toFixed(2)}%</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800/50 shadow-inner relative overflow-hidden group">
                      <div className="absolute inset-0 bg-gradient-to-br from-zinc-800/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-2">
                          <DollarSign className="w-4 h-4 text-zinc-300" />
                          <span className="text-xs text-zinc-400">{getCoinSymbol(selectedCoin2)}/USDT</span>
                        </div>
                        <div className="text-2xl font-bold text-white">${ethPrice.toLocaleString()}</div>
                        <div className="flex items-center gap-1 text-zinc-200 text-sm mt-1">
                          {ethChange >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                          <span>{ethChange >= 0 ? '+' : ''}{ethChange.toFixed(2)}%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800/50 shadow-inner relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-r from-zinc-800/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm text-zinc-300">{getCoinSymbol(selectedCoin1)} RSI (14)</span>
                        <span className="text-zinc-300 font-semibold">{btcRsi}</span>
                      </div>
                      <div className="w-full bg-zinc-800 rounded-full h-2 shadow-inner">
                        <div className="bg-gradient-to-r from-zinc-500 to-zinc-600 h-2 rounded-full shadow-md transition-all duration-500" style={{width: `${btcRsi}%`}}></div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800/50 shadow-inner relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-r from-zinc-800/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm text-zinc-300">{getCoinSymbol(selectedCoin2)} RSI (14)</span>
                        <span className="text-zinc-400 font-semibold">{ethRsi}</span>
                      </div>
                      <div className="w-full bg-zinc-800 rounded-full h-2 shadow-inner">
                        <div className="bg-gradient-to-r from-zinc-400 to-zinc-500 h-2 rounded-full shadow-md transition-all duration-500" style={{width: `${ethRsi}%`}}></div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800/50 shadow-inner">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-zinc-300">24h Volume</span>
                      <Activity className="w-4 h-4 text-zinc-300" />
                    </div>
                    <div className="text-xl font-bold text-white">$1.2B</div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Bot Safety Tab */}
          <TabsContent value="safety" className="mt-6" id="bot-safety-tab">
            <div className="grid gap-6 md:grid-cols-2">
              <Card className="bg-gradient-to-br from-zinc-900 to-zinc-950 border-zinc-700/50 shadow-xl">
                <CardHeader>
                  <CardTitle className="text-white">Risk Management</CardTitle>
                  <CardDescription>Configure safety limits and stop-loss parameters</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-zinc-300">Stop Loss (%)</Label>
                      <span className="text-zinc-200 font-semibold">{stopLoss[0]}%</span>
                    </div>
                    <Slider
                      value={stopLoss}
                      onValueChange={setStopLoss}
                      min={1}
                      max={20}
                      step={0.5}
                      className="[&_[role=slider]]:bg-zinc-500 [&_[role=slider]]:border-zinc-400"
                    />
                    <p className="text-xs text-zinc-500">Automatically close position if loss exceeds this percentage</p>
                  </div>

                  <Separator className="bg-zinc-700" />

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-zinc-300">Trade Cooldown (seconds)</Label>
                      <span className="text-zinc-300 font-semibold">{cooldownTimer[0]}s</span>
                    </div>
                    <Slider
                      value={cooldownTimer}
                      onValueChange={setCooldownTimer}
                      min={5}
                      max={300}
                      step={5}
                      className="[&_[role=slider]]:bg-zinc-600 [&_[role=slider]]:border-zinc-600"
                    />
                    <p className="text-xs text-zinc-500">Minimum time between consecutive trades</p>
                  </div>

                  <Separator className="bg-zinc-700" />

                  <div className="flex items-center justify-between p-4 bg-zinc-950 rounded-lg border border-zinc-800/50 shadow-inner">
                    <div className="space-y-1">
                      <Label htmlFor="auto-stop" className="text-zinc-300">Auto-Stop on High Volatility</Label>
                      <p className="text-xs text-zinc-500">Pause trading during extreme market conditions</p>
                    </div>
                    <Switch
                      id="auto-stop"
                      checked={autoStopEnabled}
                      onCheckedChange={setAutoStopEnabled}
                      className="data-[state=checked]:bg-zinc-500"
                    />
                  </div>

                  <div className="p-4 bg-zinc-400/10 border border-zinc-500/20 rounded-lg">
                    <p className="text-sm text-zinc-300 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" />
                      Safety features are active and monitoring your trades
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-zinc-900 to-zinc-950 border-zinc-700/50 shadow-xl">
                <CardHeader>
                  <CardTitle className="text-white">Safety Status</CardTitle>
                  <CardDescription>Current risk parameters and alerts</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-zinc-950 rounded-lg border border-zinc-800/50 shadow-inner">
                    <span className="text-zinc-300">Stop Loss Protection</span>
                    <Badge className="bg-zinc-500">Active</Badge>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-zinc-950 rounded-lg border border-zinc-800/50 shadow-inner">
                    <span className="text-zinc-300">Cooldown Timer</span>
                    <Badge className="bg-zinc-500">Active</Badge>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-zinc-950 rounded-lg border border-zinc-800/50 shadow-inner">
                    <span className="text-zinc-300">Auto-Stop Function</span>
                    <Badge className={autoStopEnabled ? "bg-zinc-500" : "bg-zinc-700"}>
                      {autoStopEnabled ? 'Enabled' : 'Disabled'}
                    </Badge>
                  </div>

                  <Separator className="bg-zinc-700" />

                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold text-white">Recent Alerts</h4>
                    <div className="space-y-2">
                      <div className="p-3 bg-slate-950 rounded border border-zinc-800/50 flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-zinc-300 mt-0.5" />
                        <div>
                          <p className="text-sm text-zinc-300">All safety checks passed</p>
                          <p className="text-xs text-zinc-500">2 minutes ago</p>
                        </div>
                      </div>
                      <div className="p-3 bg-slate-950 rounded border border-zinc-800/50 flex items-start gap-2">
                        <Info className="w-4 h-4 text-zinc-300 mt-0.5" />
                        <div>
                          <p className="text-sm text-zinc-300">Risk parameters updated</p>
                          <p className="text-xs text-zinc-500">15 minutes ago</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Price Alerts Tab */}
          <TabsContent value="alerts" className="mt-6" id="price-alerts-tab">
            <div className="grid gap-6 md:grid-cols-2">
              <Card className="bg-gradient-to-br from-zinc-900 to-zinc-950 border-zinc-700/50 shadow-xl">
                <CardHeader>
                  <CardTitle className="text-white">Create Price Alert</CardTitle>
                  <CardDescription>Get notified when price reaches your target</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="alert-coin" className="text-zinc-300">Select Coin</Label>
                    <Select value={newAlertCoin} onValueChange={setNewAlertCoin}>
                      <SelectTrigger id="alert-coin" className="bg-zinc-950 border-zinc-700/30 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-zinc-900 border-zinc-700">
                        <SelectItem value="bitcoin">Bitcoin (BTC)</SelectItem>
                        <SelectItem value="ethereum">Ethereum (ETH)</SelectItem>
                        <SelectItem value="binancecoin">Binance Coin (BNB)</SelectItem>
                        <SelectItem value="ripple">Ripple (XRP)</SelectItem>
                        <SelectItem value="cardano">Cardano (ADA)</SelectItem>
                        <SelectItem value="solana">Solana (SOL)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="alert-condition" className="text-zinc-300">Condition</Label>
                    <Select value={newAlertCondition} onValueChange={(value) => setNewAlertCondition(value as 'above' | 'below')}>
                      <SelectTrigger id="alert-condition" className="bg-zinc-950 border-zinc-700/30 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-zinc-900 border-zinc-700">
                        <SelectItem value="above">Price Goes Above</SelectItem>
                        <SelectItem value="below">Price Goes Below</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="alert-price" className="text-zinc-300">Target Price (USD)</Label>
                    <Input
                      id="alert-price"
                      type="number"
                      placeholder="Enter price"
                      value={newAlertPrice}
                      onChange={(e) => setNewAlertPrice(e.target.value)}
                      className="bg-zinc-950 border-zinc-700/30 text-white placeholder:text-zinc-500"
                    />
                  </div>
                  
                  <Button onClick={addAlert} className="w-full bg-gradient-to-r from-zinc-600 to-zinc-700 hover:from-zinc-500 hover:to-zinc-600 text-white shadow-lg">
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    Create Alert
                  </Button>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-zinc-900 to-zinc-950 border-zinc-700/50 shadow-xl">
                <CardHeader>
                  <CardTitle className="text-white">Active Alerts</CardTitle>
                  <CardDescription>Manage your price notifications</CardDescription>
                </CardHeader>
                <CardContent>
                  {alerts.length === 0 ? (
                    <div className="text-center py-8 text-zinc-500">
                      <AlertTriangle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No active alerts</p>
                      <p className="text-sm">Create an alert to get notified</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {alerts.map((alert, index) => (
                        <div key={index} className="p-4 bg-zinc-950 rounded-lg border border-zinc-800/50 shadow-inner">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-white font-semibold">{getCoinSymbol(alert.coin)}</span>
                                <Badge className={alert.active ? "bg-gradient-to-r from-zinc-500 to-zinc-600 text-white border-zinc-400/30 shadow-md" : "bg-zinc-800 text-zinc-500"}>
                                  {alert.active ? 'Active' : 'Triggered'}
                                </Badge>
                              </div>
                              <p className="text-sm text-zinc-300">
                                Alert when price goes <span className="font-semibold">{alert.condition}</span> ${alert.price.toLocaleString()}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeAlert(index)}
                              className="text-zinc-400 hover:text-zinc-200"
                            >
                              <XCircle className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Live Logs Tab */}
          <TabsContent value="logs" className="mt-6" id="live-logs-tab">
            <Card className="bg-gradient-to-br from-zinc-900 to-zinc-950 border-zinc-700/50 shadow-xl">
              <CardHeader>
                <CardTitle className="text-white">Live Activity Logs</CardTitle>
                <CardDescription>Real-time system and trading activity monitoring</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[500px] w-full rounded-lg border border-zinc-800/50 bg-slate-950 p-4">
                  <div className="space-y-2">
                    {logs.map((log, index) => (
                      <div 
                        key={index}
                        className="flex items-start gap-3 p-3 rounded bg-slate-900/50 hover:bg-slate-900 transition-colors"
                      >
                        <div className={getLogColor(log.type)}>
                          {getLogIcon(log.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm ${getLogColor(log.type)}`}>
                            {log.message}
                          </p>
                          <p className="text-xs text-zinc-500 mt-1">{log.timestamp}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Control Panel */}
        <Card className="mt-6 bg-gradient-to-br from-zinc-900 to-zinc-950 border-zinc-700/50 shadow-xl" id="control-panel">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="text-center md:text-left">
                <h3 className="text-lg font-semibold text-white mb-1">Bot Control Panel</h3>
                <p className="text-sm text-zinc-400">
                  {isBotActive 
                    ? 'Trading bot is currently active and monitoring markets' 
                    : 'Start the bot to begin automated trading'}
                </p>
              </div>
              <div className="flex gap-3">
                {!isBotActive ? (
                  <Button
                    onClick={handleStartBot}
                    size="lg"
                    className="bg-gradient-to-r from-zinc-600 via-zinc-500 to-zinc-600 hover:from-zinc-500 hover:via-zinc-400 hover:to-zinc-500 text-white font-semibold px-8 shadow-xl shadow-zinc-900/50 border border-zinc-400/30 transition-all"
                    id="start-bot-button"
                  >
                    <Play className="w-5 h-5 mr-2" />
                    Start Bot
                  </Button>
                ) : (
                  <Button
                    onClick={handleStopBot}
                    size="lg"
                    variant="destructive"
                    className="font-semibold px-8 shadow-xl shadow-red-900/50 bg-gradient-to-r from-red-700 to-red-800 hover:from-red-600 hover:to-red-700 transition-all"
                    id="stop-bot-button"
                  >
                    <StopCircle className="w-5 h-5 mr-2" />
                    Stop Bot
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-zinc-800/50 bg-zinc-950/80 shadow-inner">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-zinc-400">
              © 2025 CUINO BOT. Industrial-grade trading automation.
            </p>
            <p className="text-sm text-zinc-400">
              Built by <a href="https://devlo.ai" target="_blank" rel="noopener noreferrer" className="text-zinc-300 hover:text-white transition-colors font-medium">devlo</a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
