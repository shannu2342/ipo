import { apiClient } from "@/lib/apiClient";

interface MarketTickerData {
  id?: string;
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  lastUpdated: string;
}

const fromApi = (row: any): MarketTickerData => ({
  id: row.id,
  symbol: row.symbol,
  name: row.name,
  price: Number(row.price),
  change: Number(row.change),
  changePercent: Number(row.change_percent),
  lastUpdated: row.last_updated,
});

const toApi = (ticker: MarketTickerData) => ({
  symbol: ticker.symbol,
  name: ticker.name,
  price: ticker.price,
  change: ticker.change,
  change_percent: ticker.changePercent,
  last_updated: ticker.lastUpdated,
});

class DatabaseService {
  async saveToDatabase(tickers: MarketTickerData[]): Promise<void> {
    const existing = await apiClient.get<any[]>("/market-tickers");

    await Promise.all(existing.map((ticker) => apiClient.delete<void>(`/market-tickers/${ticker.id}`)));

    await Promise.all(
      tickers.map((ticker) => apiClient.post("/market-tickers", { ...toApi(ticker), id: ticker.id }))
    );
  }

  async loadFromDatabase(): Promise<MarketTickerData[]> {
    const rows = await apiClient.get<any[]>("/market-tickers");
    return rows.map(fromApi);
  }

}

export const databaseService = new DatabaseService();
