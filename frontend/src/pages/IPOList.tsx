import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useData } from "@/contexts/DataContext";
import { getGmpPercentage } from "@/lib/gmpUtils";

const tabs = ["All", "Upcoming", "Ongoing", "Closing Today", "Allotment", "Allotted", "Listing Today", "Listed", "Closed"] as const;

const IPOList = () => {
  const { ipos } = useData();
  const [activeTab, setActiveTab] = useState<string>("All");

  // Calculate estimated listing price for all IPOs
  const calculateEstimatedListingPrice = (priceBand: string, gmp: number) => {
    // Check if price band is a range (e.g., "₹1,200-1,250") or single price (e.g., "₹115")
    const priceMatch = priceBand.match(/₹?([\d,]+)(?:\s*-\s*([\d,]+))?/);
    
    // Debug: Log the values to understand parsing
    console.log('IPO List Debug - Price Band:', priceBand, 'GMP:', gmp, 'Price Match:', priceMatch);
    
    if (priceMatch) {
      if (priceMatch[2]) {
        // Range format: "₹1,200-1,250" -> take highest price (1250) + today's GMP
        const maxPrice = parseInt(priceMatch[2]);
        const result = maxPrice + gmp;
        console.log('IPO List Debug - Range Calculation - Max Price:', maxPrice, 'Result:', result);
        return result;
      } else {
        // Single price format: "₹115" -> take single price + today's GMP
        const singlePrice = parseInt(priceMatch[1]);
        const result = singlePrice + gmp;
        console.log('IPO List Debug - Single Calculation - Single Price:', singlePrice, 'Result:', result);
        return result;
      }
    }
    
    // If no price format found, return today's GMP + 50
    const fallbackResult = gmp + 50;
    console.log('IPO List Debug - Fallback Calculation:', fallbackResult);
    return fallbackResult;
  };

  const filtered = activeTab === "All" ? ipos : ipos.filter((ipo) => ipo.status.replace('_', ' ').toLowerCase() === activeTab.toLowerCase());

  return (
    <div className="py-6 sm:py-10 md:py-14">
      <div className="container mx-auto px-4">
        <h1 className="section-title mb-2 text-xl sm:text-2xl md:text-3xl">IPO Information</h1>
        <p className="text-muted-foreground mb-6 sm:mb-8 max-w-xl text-sm sm:text-base">Track upcoming, ongoing, and closed IPOs with live GMP, subscription status, and listing details.</p>

        <div className="flex gap-1 sm:gap-2 mb-6 sm:mb-8 flex-wrap">
          {tabs.map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${activeTab === tab ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>
              {tab}
            </button>
          ))}
        </div>

        <div className="finance-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left px-2 sm:px-4 py-2 sm:py-3 font-semibold text-foreground text-xs sm:text-sm">Company</th>
                  <th className="text-left px-2 sm:px-4 py-2 sm:py-3 font-semibold text-foreground text-xs sm:text-sm">Price Band (₹)</th>
                  <th className="text-left px-2 sm:px-4 py-2 sm:py-3 font-semibold text-foreground text-xs sm:text-sm">Issue Size (₹ cr)</th>
                  <th className="text-left px-2 sm:px-4 py-2 sm:py-3 font-semibold text-foreground text-xs sm:text-sm hidden sm:table-cell">Open</th>
                  <th className="text-left px-2 sm:px-4 py-2 sm:py-3 font-semibold text-foreground text-xs sm:text-sm hidden sm:table-cell">Close</th>
                  <th className="text-left px-2 sm:px-4 py-2 sm:py-3 font-semibold text-foreground text-xs sm:text-sm">Allotment</th>
                  <th className="text-left px-2 sm:px-4 py-2 sm:py-3 font-semibold text-foreground text-xs sm:text-sm">Listing Date</th>
                  <th className="text-left px-2 sm:px-4 py-2 sm:py-3 font-semibold text-foreground text-xs sm:text-sm hidden md:table-cell">Status</th>
                  <th className="text-left px-2 sm:px-4 py-2 sm:py-3 font-semibold text-foreground text-xs sm:text-sm hidden lg:table-cell">GMP (₹)</th>
                  <th className="text-left px-2 sm:px-4 py-2 sm:py-3 font-semibold text-foreground text-xs sm:text-sm hidden xl:table-cell">Est. Listing Price (₹)</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((ipo, i) => (
                  <motion.tr key={ipo.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-2 sm:px-4 py-2 sm:py-3"><Link to={`/ipos/${ipo.id}`} className="font-medium text-foreground hover:text-secondary transition-colors text-xs sm:text-sm">{ipo.company}</Link></td>
                    <td className="px-2 sm:px-4 py-2 sm:py-3 text-muted-foreground text-xs sm:text-sm">₹{ipo.priceBand}</td>
                    <td className="px-2 sm:px-4 py-2 sm:py-3 text-muted-foreground text-xs sm:text-sm">₹{ipo.issueSize} cr</td>
                    <td className="px-2 sm:px-4 py-2 sm:py-3 text-muted-foreground text-xs sm:text-sm hidden sm:table-cell">{ipo.openDate}</td>
                    <td className="px-2 sm:px-4 py-2 sm:py-3 text-muted-foreground text-xs sm:text-sm hidden sm:table-cell">{ipo.closeDate}</td>
                    <td className="px-2 sm:px-4 py-2 sm:py-3 text-muted-foreground text-xs sm:text-sm">{ipo.allotmentDate || '-'}</td>
                    <td className="px-2 sm:px-4 py-2 sm:py-3 text-muted-foreground text-xs sm:text-sm">{ipo.listingDate || '-'}</td>
                    <td className="px-2 sm:px-4 py-2 sm:py-3 hidden md:table-cell">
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
                    </td>
                    <td className="px-2 sm:px-4 py-2 sm:py-3 font-semibold text-success text-xs sm:text-sm hidden lg:table-cell">+₹{ipo.gmp} <span className="text-xs font-medium">({getGmpPercentage(ipo.gmp, ipo.priceBand)}%)</span></td>
                    <td className="px-2 sm:px-4 py-2 sm:py-3 font-semibold text-foreground text-xs sm:text-sm hidden xl:table-cell">₹{calculateEstimatedListingPrice(ipo.priceBand, ipo.gmp)}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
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

export default IPOList;
