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

const toApi = (row: Partial<MarketTickerData>) => ({
  ...(row.symbol !== undefined ? { symbol: row.symbol } : {}),
  ...(row.name !== undefined ? { name: row.name } : {}),
  ...(row.price !== undefined ? { price: row.price } : {}),
  ...(row.change !== undefined ? { change: row.change } : {}),
  ...(row.changePercent !== undefined ? { change_percent: row.changePercent } : {}),
  ...(row.lastUpdated !== undefined ? { last_updated: row.lastUpdated } : {}),
});

class MarketTickerService {
  async getAll(): Promise<MarketTickerData[]> {
    const rows = await apiClient.get<any[]>("/market-tickers");
    return rows.map(fromApi);
  }

  async create(ticker: MarketTickerData): Promise<MarketTickerData> {
    const created = await apiClient.post<any>("/market-tickers", {
      ...toApi(ticker),
      id: ticker.id,
      last_updated: ticker.lastUpdated || new Date().toISOString(),
    });

    return fromApi(created);
  }

  async update(id: string, ticker: Partial<MarketTickerData>): Promise<MarketTickerData> {
    const updated = await apiClient.put<any>(`/market-tickers/${id}`, {
      ...toApi(ticker),
      last_updated: ticker.lastUpdated || new Date().toISOString(),
    });

    return fromApi(updated);
  }

  async delete(id: string): Promise<void> {
    await apiClient.delete<void>(`/market-tickers/${id}`);
  }
}

export const marketTickerService = new MarketTickerService();
