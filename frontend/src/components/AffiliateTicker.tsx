import { useData } from "@/contexts/DataContext";
import { useLocation } from "react-router-dom";

const AffiliateTicker = () => {
  const { affiliates, loading } = useData();
  const location = useLocation();
  
  // Get current page path and map to page names
  const getCurrentPage = () => {
    const path = location.pathname;
    if (path === '/' || path === '') return 'home';
    if (path.startsWith('/ipos')) return 'ipos';
    if (path.startsWith('/ipo-gmp')) return 'ipo-gmp';
    if (path.startsWith('/news')) return 'news';
    if (path.startsWith('/jobs')) return 'jobs';
    if (path.startsWith('/learning')) return 'learning';
    if (path.startsWith('/refer-earn')) return 'refer-earn';
    return 'home'; // Default to home
  };

  // Filter affiliates based on current page
  const currentPage = getCurrentPage();
  const filteredAffiliates = affiliates.filter(affiliate => 
    affiliate.showOnPages && affiliate.showOnPages.includes(currentPage)
  );

  console.log('AffiliateTicker: Current page:', currentPage);
  console.log('AffiliateTicker: All affiliates:', affiliates);
  console.log('AffiliateTicker: Filtered affiliates:', filteredAffiliates);
  
  // Handle loading state
  if (loading || !affiliates) {
    return (
      <div className="bg-primary/5 border-y border-border overflow-hidden py-2.5">
        <div className="ticker-scroll flex whitespace-nowrap gap-8">
          <div className="text-sm text-muted-foreground">Loading affiliate links...</div>
        </div>
      </div>
    );
  }
  
  // If no affiliates for this page, don't show the ticker
  if (filteredAffiliates.length === 0) {
    return null;
  }
  
  const doubled = [...filteredAffiliates, ...filteredAffiliates];

  return (
    <div className="bg-primary/5 border-y border-border overflow-hidden py-2.5">
      <div className="ticker-scroll flex whitespace-nowrap gap-8">
        {doubled.map((link, i) => (
          <a
            key={`${link.id}-${i}`}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium text-secondary hover:text-foreground transition-colors"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
            {link.text}
          </a>
        ))}
      </div>
    </div>
  );
};

export default AffiliateTicker;
