import { useState } from "react";
import { useData } from "@/contexts/DataContext";
import { getGmpPercentage } from "@/lib/gmpUtils";
import {
  LineChart, Line, BarChart, Bar, ComposedChart,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from "recharts";

type ChartType = "line" | "bar" | "candle";

const CandlestickBar = (props: any) => {
  const { x, y, width, height, payload } = props;
  if (!payload) return null;
  const { open, close } = payload;
  const isUp = close >= open;
  const color = isUp ? "hsl(152, 60%, 40%)" : "hsl(0, 72%, 51%)";
  return <rect x={x} y={y} width={width} height={Math.max(height, 2)} fill={color} rx={2} />;
};

const AdminGmp = () => {
  const { ipos, updateIpo, gmpHistory, addGmpEntry } = useData();
  const [selectedIpo, setSelectedIpo] = useState(ipos[0]?.id || "");
  const [newGmp, setNewGmp] = useState("");
  const [newDate, setNewDate] = useState(new Date().toISOString().split("T")[0]);
  const [chartType, setChartType] = useState<ChartType>("line");

  const handleUpdateGmp = (ipoId: string, gmp: number) => {
    const ipo = ipos.find((i) => i.id === ipoId);
    if (!ipo) return;
    // updateIpo now auto-adds GMP history entry
    updateIpo(ipoId, { yesterdayGmp: ipo.gmp, gmp });
    setNewGmp("");
  };

  const selectedHistory = gmpHistory[selectedIpo] || [];
  const selectedIpoData = ipos.find((i) => i.id === selectedIpo);

  const candleData = selectedHistory.map((entry, i) => ({
    ...entry,
    open: i > 0 ? selectedHistory[i - 1].gmp : entry.gmp,
    close: entry.gmp,
  }));

  return (
    <div>
      <h1 className="text-2xl font-display font-bold text-foreground mb-6">GMP Manager</h1>

      {/* Quick Update All */}
      <div className="finance-card p-5 mb-6">
        <h2 className="font-display font-semibold mb-4">Quick GMP Update</h2>
        <p className="text-xs text-muted-foreground mb-3">When you update GMP, the graph automatically records the new value with today's date.</p>
        <div className="space-y-3">
          {ipos.map((ipo) => {
            const pct = getGmpPercentage(ipo.gmp, ipo.priceBand);
            return (
              <div key={ipo.id} className="flex items-center gap-4 flex-wrap">
                <span className="text-sm font-medium w-48 shrink-0">{ipo.company}</span>
                <span className="text-sm text-muted-foreground">Current: <strong className="text-success">+₹{ipo.gmp}</strong> <span className="text-xs">({pct}%)</span></span>
                <input
                  type="number"
                  placeholder="New GMP"
                  className="w-28 px-3 py-1.5 rounded-lg border border-input bg-background text-sm"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const val = Number((e.target as HTMLInputElement).value);
                      if (val) handleUpdateGmp(ipo.id, val);
                      (e.target as HTMLInputElement).value = "";
                    }
                  }}
                />
                <button
                  onClick={(e) => {
                    const input = (e.currentTarget.previousElementSibling as HTMLInputElement);
                    const val = Number(input.value);
                    if (val) { handleUpdateGmp(ipo.id, val); input.value = ""; }
                  }}
                  className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium"
                >
                  Update
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* GMP Graph */}
      <div className="finance-card p-5">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <h2 className="font-display font-semibold">GMP Trend Graph</h2>
          <div className="flex gap-1">
            {(["line", "bar", "candle"] as ChartType[]).map((t) => (
              <button
                key={t}
                onClick={() => setChartType(t)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  chartType === t ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {t === "candle" ? "Candle" : t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <div className="mb-4">
          <select
            value={selectedIpo}
            onChange={(e) => setSelectedIpo(e.target.value)}
            className="px-3 py-2 rounded-lg border border-input bg-background text-sm"
          >
            {ipos.map((ipo) => (
              <option key={ipo.id} value={ipo.id}>{ipo.company}</option>
            ))}
          </select>
        </div>

        {selectedHistory.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            {chartType === "line" ? (
              <LineChart data={selectedHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" fontSize={12} stroke="hsl(var(--muted-foreground))" />
                <YAxis fontSize={12} stroke="hsl(var(--muted-foreground))" />
                <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }} />
                <Line type="monotone" dataKey="gmp" stroke="hsl(var(--secondary))" strokeWidth={2} dot={{ fill: "hsl(var(--secondary))" }} />
              </LineChart>
            ) : chartType === "bar" ? (
              <BarChart data={selectedHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" fontSize={12} stroke="hsl(var(--muted-foreground))" />
                <YAxis fontSize={12} stroke="hsl(var(--muted-foreground))" />
                <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }} />
                <Bar dataKey="gmp" radius={[4, 4, 0, 0]}>
                  {selectedHistory.map((entry, idx) => (
                    <Cell key={idx} fill={idx > 0 && entry.gmp >= selectedHistory[idx - 1].gmp ? "hsl(152, 60%, 40%)" : idx === 0 ? "hsl(var(--secondary))" : "hsl(0, 72%, 51%)"} />
                  ))}
                </Bar>
              </BarChart>
            ) : (
              <ComposedChart data={candleData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" fontSize={12} stroke="hsl(var(--muted-foreground))" />
                <YAxis fontSize={12} stroke="hsl(var(--muted-foreground))" />
                <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }} />
                <Bar dataKey="gmp" shape={<CandlestickBar />} />
              </ComposedChart>
            )}
          </ResponsiveContainer>
        ) : (
          <div className="text-center py-12 text-muted-foreground text-sm">
            No GMP history for {selectedIpoData?.company || "this IPO"}. Update GMP values to start tracking trends.
          </div>
        )}

        {/* Add historical entry */}
        <div className="mt-4 flex items-end gap-3 flex-wrap">
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1">Date</label>
            <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} className="px-3 py-1.5 rounded-lg border border-input bg-background text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1">GMP Value</label>
            <input type="number" value={newGmp} onChange={(e) => setNewGmp(e.target.value)} placeholder="₹" className="w-28 px-3 py-1.5 rounded-lg border border-input bg-background text-sm" />
          </div>
          <button
            onClick={() => {
              if (newGmp && selectedIpo) {
                addGmpEntry(selectedIpo, { date: newDate, gmp: Number(newGmp) });
                setNewGmp("");
              }
            }}
            className="px-4 py-1.5 rounded-lg bg-secondary text-secondary-foreground text-sm font-medium"
          >
            Add to Graph
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminGmp;
