  import { useState, useEffect } from "react";
import { TrendingUp, TrendingDown, Plus, Pencil, Trash2, X, Save, Database, RefreshCw } from "lucide-react";
import { MarketTicker_Legacy } from "@/types/models";
import { mockTickerService } from "@/lib/mockTickerService";

const AdminMarketTicker = () => {
  const [tickers, setTickers] = useState<MarketTicker_Legacy[]>([]);
  const [editing, setEditing] = useState<MarketTicker_Legacy | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Load data from database on component mount
  useEffect(() => {
    const loadMockData = async () => {
      setIsLoading(true);
      try {
        console.log("AdminMarketTicker: Loading mock data from database...");
        const data = await mockTickerService.getAll();
        setTickers(data);
        console.log("AdminMarketTicker: Successfully loaded mock data from database");
      } catch (error) {
        console.error("AdminMarketTicker: Failed to load mock data:", error);
        // Fallback to empty array if database fails
        setTickers([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadMockData();
  }, []); // Empty dependency array means this runs only once on mount

  const openNew = () => { 
    setEditing({ 
      id: Date.now().toString(), 
      symbol: "", 
      name: "", 
      price: 0, 
      change: 0, 
      changePercent: 0,
      lastUpdated: new Date().toISOString()
    }); 
    setIsNew(true); 
  };
  
  const openEdit = (ticker: MarketTicker_Legacy) => { 
    setEditing({ ...ticker }); 
    setIsNew(false); 
  };

  const handleSave = async () => { 
    if (!editing) return; 
    
    console.log("AdminMarketTicker: Saving ticker:", editing);
    
    try {
      // Find the existing ticker to compare prices
      const existingTicker = tickers.find(t => t.id === editing.id);
      
      if (existingTicker && !isNew) {
        // Update case: Calculate change automatically based on price difference
        const oldPrice = existingTicker.price;
        const newPrice = editing.price;
        const priceChange = newPrice - oldPrice;
        const changePercent = oldPrice !== 0 ? (priceChange / oldPrice) * 100 : 0;
        
        // Update the editing ticker with calculated values
        editing.change = priceChange;
        editing.changePercent = changePercent;
        editing.lastUpdated = new Date().toISOString();
        
        console.log("AdminMarketTicker: Auto-calculated changes:", {
          oldPrice,
          newPrice,
          priceChange,
          changePercent
        });
      } else if (isNew) {
        // New ticker case: Start from 0% change
        editing.change = 0;
        editing.changePercent = 0;
        editing.lastUpdated = new Date().toISOString();
        
        console.log("AdminMarketTicker: New ticker starting from 0% change");
      }
      
      if (isNew) {
        // Add new ticker to database
        const newTicker = await mockTickerService.add(editing);
        setTickers(prev => [...prev, newTicker]);
        console.log("AdminMarketTicker: New ticker saved to database");
      } else {
        // Update existing ticker in database
        const updatedTicker = await mockTickerService.update(editing.id, editing);
        setTickers(prev => prev.map(t => t.id === editing.id ? updatedTicker : t));
        console.log("AdminMarketTicker: Ticker updated in database");
      }
      
      setEditing(null); 
    } catch (error) {
      console.error("AdminMarketTicker: Save failed:", error);
      alert("Failed to save ticker. Please try again.");
    }
  };
  
  const handleDelete = async (id: string) => { 
    if (confirm("Delete this ticker item?")) {
      try {
        await mockTickerService.delete(id);
        setTickers(prev => prev.filter(t => t.id !== id));
        console.log("AdminMarketTicker: Ticker deleted from database");
      } catch (error) {
        console.error("AdminMarketTicker: Delete failed:", error);
        alert("Failed to delete ticker. Please try again.");
      }
    }
  };

  const update = (field: keyof MarketTicker_Legacy, value: any) => {
    if (!editing) return;
    setEditing({ ...editing, [field]: value });
  };

  // Refresh data from database
  const refreshData = async () => {
    setIsLoading(true);
    try {
      const data = await mockTickerService.getAll();
      setTickers(data);
      console.log("AdminMarketTicker: Successfully refreshed data from database");
    } catch (error) {
      console.error("AdminMarketTicker: Refresh failed:", error);
      alert("Failed to refresh data. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-display font-bold text-foreground">Manage Market Ticker</h1>
        <div className="flex gap-2">
          <button onClick={openNew} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium">
            <Plus size={16} /> Add Ticker
          </button>
          <button 
            onClick={refreshData} 
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium disabled:opacity-50"
          >
            <RefreshCw size={16} />
            {isLoading ? "Loading..." : "Refresh Data"}
          </button>
        </div>
      </div>

      {/* Current Tickers Display */}
      <div className="finance-card overflow-hidden mb-6">
        <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 border-b border-border">
          <h3 className="font-semibold text-foreground flex items-center gap-2">
            <TrendingUp size={18} className="text-purple-600" />
            Live Market Ticker Preview
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            This is how ticker will appear on website. Prices update in real-time as users scroll.
          </p>
        </div>
        
        {/* Ticker Preview */}
        <div className="bg-black border-b border-border overflow-hidden">
          <div className="flex overflow-hidden">
            <div className="flex animate-marquee">
              {tickers.concat(tickers).map((ticker, index) => {
                const changeColor = ticker.change >= 0 ? 'text-green-400' : 'text-red-400';
                const changeSymbol = ticker.change >= 0 ? '▲' : '▼';
                
                return (
                  <div key={`${ticker.id}-${index}`} className="flex items-center gap-4 px-6 py-2 whitespace-nowrap">
                    <span className="text-white font-semibold">{ticker.name}</span>
                    <span className="text-yellow-400 font-bold">{ticker.price.toFixed(2)}</span>
                    <span className={`${changeColor} font-medium`}>
                      {changeSymbol} {Math.abs(ticker.change).toFixed(2)} ({ticker.changePercent.toFixed(2)}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Tickers List */}
      <div className="finance-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left px-4 py-3 font-semibold">Symbol</th>
                <th className="text-left px-4 py-3 font-semibold">Name</th>
                <th className="text-left px-4 py-3 font-semibold">Price</th>
                <th className="text-left px-4 py-3 font-semibold">Change</th>
                <th className="text-left px-4 py-3 font-semibold">Change %</th>
                <th className="text-left px-4 py-3 font-semibold">Last Updated</th>
                <th className="text-left px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {tickers.map((ticker) => (
                <tr key={ticker.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs">{ticker.symbol}</td>
                  <td className="px-4 py-3 font-medium">{ticker.name}</td>
                  <td className="px-4 py-3 font-semibold">₹{ticker.price.toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span className={`flex items-center gap-1 ${ticker.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {ticker.change >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                      {Math.abs(ticker.change).toFixed(2)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`font-medium ${ticker.changePercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {ticker.changePercent >= 0 ? '+' : ''}{ticker.changePercent.toFixed(2)}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">
                    {new Date(ticker.lastUpdated).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(ticker)} className="p-1.5 rounded hover:bg-muted">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => handleDelete(ticker.id)} className="p-1.5 rounded hover:bg-destructive/10 text-destructive">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h3 className="text-lg font-semibold text-foreground">
                {isNew ? "Add New Ticker" : "Edit Ticker"}
              </h3>
              <button onClick={() => setEditing(null)}><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Symbol</label>
                <input 
                  className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm font-mono" 
                  value={editing.symbol} 
                  onChange={(e) => update("symbol", e.target.value)} 
                  placeholder="e.g., BSE:SENSEX"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Name</label>
                <input 
                  className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" 
                  value={editing.name} 
                  onChange={(e) => update("name", e.target.value)} 
                  placeholder="e.g., Sensex"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Price</label>
                <input 
                  type="number"
                  step="0.01"
                  className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-background text-sm" 
                  value={editing.price} 
                  onChange={(e) => update("price", parseFloat(e.target.value) || 0)} 
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Change (Auto-calculated)</label>
                <input 
                  type="number"
                  step="0.01"
                  className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-muted text-sm" 
                  value={editing.change} 
                  readOnly
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Change % (Auto-calculated)</label>
                <input 
                  type="number"
                  step="0.01"
                  className="w-full mt-1 px-3 py-2 rounded-lg border border-input bg-muted text-sm" 
                  value={editing.changePercent} 
                  readOnly
                  placeholder="0.00"
                />
              </div>
            </div>
            <div className="flex gap-3 p-6 pt-0">
              <button onClick={handleSave} className="flex-1 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm flex items-center justify-center gap-2">
                <Save size={16} />
                Save
              </button>
              <button onClick={() => setEditing(null)} className="flex-1 py-2.5 rounded-lg bg-muted text-foreground font-semibold text-sm">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Marquee Animation Styles */}
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes marquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          .animate-marquee {
            display: flex;
            animation: marquee 30s linear infinite;
          }
          .animate-marquee:hover {
            animation-play-state: paused;
          }
        `
      }} />
    </div>
  );
};

export default AdminMarketTicker;
