import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useData } from "@/contexts/DataContext";

const NewsList = () => {
  const { news } = useData();
  const [category, setCategory] = useState("English");
  
  // Only allow English and Telugu categories
  const restrictedCategories = ["English", "Telugu"];
  const filtered = category === "All" ? news : news.filter((n) => n.category === category);

  return (
    <div className="py-6 sm:py-10 md:py-14">
      <div className="container mx-auto px-4">
        <h1 className="section-title mb-2 text-xl sm:text-2xl md:text-3xl">Latest News</h1>
        <p className="text-muted-foreground mb-6 sm:mb-8 max-w-xl text-sm sm:text-base">Latest news, IPO updates, corporate announcements, tech news, and financial market insights.</p>

        <div className="flex gap-1 sm:gap-2 mb-6 sm:mb-8 flex-wrap">
          {restrictedCategories.map((cat) => (
            <button key={cat} onClick={() => setCategory(cat)} className={`px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${category === cat ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>{cat}</button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-5">
          {filtered.map((n, i) => (
            <motion.div key={n.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Link to={`/news/${n.id}`} className="finance-card block p-3 sm:p-4 md:p-5 h-full">
                <span className="badge-info mb-3 text-xs">{n.category}</span>
                
                {/* News Image */}
                {n.image && (
                  <div className="mb-3">
                    <img 
                      src={n.image} 
                      alt={n.title}
                      className="w-full h-32 sm:h-40 object-cover rounded-lg"
                      onError={(e) => {
                        console.log("News image failed to load:", n.image);
                        e.currentTarget.src = "/placeholder.svg";
                      }}
                    />
                  </div>
                )}
                
                <h3 className="font-display font-semibold text-foreground mb-2 line-clamp-2 text-sm sm:text-base">{n.title}</h3>
                <p className="text-xs sm:text-sm text-muted-foreground line-clamp-3 mb-4">{n.summary}</p>
                <div className="flex items-center justify-between text-xs text-muted-foreground mt-auto">
                  <span className="text-xs">{n.author}</span><span className="text-xs">{n.date}</span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        <div className="mt-8 p-4 rounded-lg bg-muted/50 border border-border">
          <p className="text-xs text-muted-foreground leading-relaxed"><strong>Disclaimer:</strong> News articles are for informational purposes only. We do not guarantee completeness or accuracy.</p>
        </div>
      </div>
    </div>
  );
};

export default NewsList;
