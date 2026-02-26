import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus, BarChart3 } from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { getGmpPercentage } from "@/lib/gmpUtils";
import GMPChart from "@/components/GMPChart";
import { useState } from "react";

const IPOGmp = () => {
  const { ipos } = useData();
  const [expandedIPO, setExpandedIPO] = useState<string | null>(null);

  // Calculate estimated listing price for IPOs
  const calculateEstimatedListingPrice = (priceBand: string, gmp: number) => {
    // Check if price band is a range (e.g., "₹1,200-1,250") or single price (e.g., "₹115")
    const priceMatch = priceBand.match(/₹?([\d,]+)(?:\s*-\s*([\d,]+))?/);
    
    if (priceMatch) {
      if (priceMatch[2]) {
        // Range format: "₹1,200-1,250" -> take highest price (1250) + today's GMP
        const maxPrice = parseInt(priceMatch[2]);
        return maxPrice + gmp;
      } else {
        // Single price format: "₹115" -> take single price + today's GMP
        const singlePrice = parseInt(priceMatch[1]);
        return singlePrice + gmp;
      }
    }
    
    // If no price format found, return today's GMP + 50
    return gmp + 50;
  };

  const toggleChart = (ipoId: string) => {
    setExpandedIPO(expandedIPO === ipoId ? null : ipoId);
  };

  return (
    <div className="py-10 md:py-14">
      <div className="container mx-auto px-4">
        <h1 className="section-title mb-2">IPO GMP Live</h1>
        <p className="text-muted-foreground mb-8 max-w-xl">Today's IPO GMP live updates, grey market premium trends, subscription status, and expected listing price details.</p>

        <div className="grid gap-4">
          {ipos.map((ipo, i) => {
            const gmpChange = ipo.gmp - ipo.yesterdayGmp;
            const isUp = gmpChange > 0;
            const isDown = gmpChange < 0;
            const pct = getGmpPercentage(ipo.gmp, ipo.priceBand);
            return (
              <motion.div key={ipo.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                <Link to={`/ipos/${ipo.id}`} className="finance-card block p-5">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-display font-semibold text-foreground">{ipo.company}</h3>
                        <span className={
                          ipo.status === "upcoming" ? "badge-info" :
                          ipo.status === "ongoing" ? "badge-success" :
                          ipo.status === "closing_today" ? "badge-warning" :
                          ipo.status === "allotment" ? "badge-secondary" :
                          ipo.status === "allotted" ? "badge-success" :
                          ipo.status === "listing_today" ? "badge-primary" :
                          ipo.status === "listed" ? "badge-success" :
                          "badge-warning"
                        }>
                          {ipo.status.replace('_', ' ').toUpperCase()}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">₹{ipo.priceBand} • Lot: {ipo.lotSize} • Sub: {ipo.subscriptionStatus} • Open: {ipo.openDate} • Close: {ipo.closeDate}</p>
                    </div>
                    <div className="flex items-center gap-6 md:gap-10">
                      <div className="text-center">
                        <span className="text-xs text-muted-foreground block">Today GMP</span>
                        <span className="text-lg font-bold text-success">+₹{ipo.gmp}</span>
                        <span className="text-xs font-medium text-success ml-1">({pct}%)</span>
                      </div>
                      <div className="text-center">
                        <span className="text-xs text-muted-foreground block">Yesterday</span>
                        <span className="text-lg font-semibold text-foreground">+₹{ipo.yesterdayGmp}</span>
                        <span className="text-xs font-medium text-muted-foreground ml-1">({getGmpPercentage(ipo.yesterdayGmp, ipo.priceBand)}%)</span>
                      </div>
                      <div className="text-center">
                        <span className="text-xs text-muted-foreground block">Change</span>
                        <span className={`text-lg font-semibold flex items-center gap-1 ${isUp ? "text-success" : isDown ? "text-destructive" : "text-muted-foreground"}`}>
                          {isUp ? <TrendingUp size={16} /> : isDown ? <TrendingDown size={16} /> : <Minus size={16} />}
                          {isUp ? "+" : ""}₹{gmpChange}
                        </span>
                      </div>
                      <div className="text-center"><span className="text-xs text-muted-foreground block">Est. Listing</span><span className="text-lg font-semibold text-foreground">₹{calculateEstimatedListingPrice(ipo.priceBand, ipo.gmp)}</span></div>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          toggleChart(ipo.id);
                        }}
                        className="p-2 rounded hover:bg-muted transition-colors"
                        title="View GMP Chart"
                      >
                        <BarChart3 size={16} className={expandedIPO === ipo.id ? "text-primary" : "text-muted-foreground"} />
                      </button>
                    </div>
                  </div>
                  
                  {/* GMP Chart */}
                  {expandedIPO === ipo.id && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }} 
                      animate={{ opacity: 1, height: "auto" }} 
                      transition={{ duration: 0.3 }}
                      className="mt-4 pt-4 border-t border-border"
                    >
                      <div className="bg-muted/20 rounded-lg p-4">
                        <h4 className="text-sm font-medium mb-3 text-foreground">GMP History Chart</h4>
                        <GMPChart ipoId={ipo.id} />
                      </div>
                    </motion.div>
                  )}
                </Link>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-8 p-4 rounded-lg bg-muted/50 border border-border">
          <p className="text-xs text-muted-foreground leading-relaxed">
            <strong>Disclaimer:</strong> IPO Grey Market Premium (GMP) information shared on this website is based on market sources, industry discussions, and publicly available information. GMP is unofficial, not regulated by SEBI, and may change without notice. We do not guarantee accuracy or future returns.
          </p>
        </div>
      </div>
    </div>
  );
};

export default IPOGmp;
