import { MarketTicker_Legacy } from "@/types/models";

const baseMarketData: MarketTicker_Legacy[] = [
  {
    id: "1",
    symbol: "BSE:SENSEX",
    name: "Sensex",
    price: 73500.25,
    change: 150.75,
    changePercent: 0.21,
    lastUpdated: new Date().toISOString(),
  },
  {
    id: "2",
    symbol: "NSE:NIFTY",
    name: "Nifty 50",
    price: 22450.8,
    change: 85.4,
    changePercent: 0.38,
    lastUpdated: new Date().toISOString(),
  },
  {
    id: "3",
    symbol: "NSE:BANKNIFTY",
    name: "Bank Nifty",
    price: 48250.6,
    change: 125.3,
    changePercent: 0.26,
    lastUpdated: new Date().toISOString(),
  },
  {
    id: "4",
    symbol: "FX_IDC:USDINR",
    name: "USD/INR",
    price: 87.45,
    change: 0.15,
    changePercent: 0.17,
    lastUpdated: new Date().toISOString(),
  },
  {
    id: "5",
    symbol: "TVC:GOLD",
    name: "Gold (Global)",
    price: 2380.5,
    change: 12.8,
    changePercent: 0.54,
    lastUpdated: new Date().toISOString(),
  },
  {
    id: "6",
    symbol: "TVC:USOIL",
    name: "Crude Oil (Global)",
    price: 78.25,
    change: -1.45,
    changePercent: -1.82,
    lastUpdated: new Date().toISOString(),
  },
];

export const simulateDailyChanges = (data: MarketTicker_Legacy[]): MarketTicker_Legacy[] => {
  return data.map((ticker) => {
    const priceDeltaPercent = (Math.random() - 0.5) * 2;
    const newPrice = ticker.price * (1 + priceDeltaPercent / 100);
    const change = newPrice - ticker.price;
    const changePercent = ticker.price !== 0 ? (change / ticker.price) * 100 : 0;

    return {
      ...ticker,
      price: Number(newPrice.toFixed(2)),
      change: Number(change.toFixed(2)),
      changePercent: Number(changePercent.toFixed(2)),
      lastUpdated: new Date().toISOString(),
    };
  });
};

export const generateMarketData = (): MarketTicker_Legacy[] => {
  return baseMarketData.map((item) => ({ ...item, lastUpdated: new Date().toISOString() }));
};
