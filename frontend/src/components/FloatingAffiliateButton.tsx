import React, { useState, useEffect } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { useData } from '@/contexts/DataContext';
import { useLocation } from 'react-router-dom';

const FloatingAffiliateButton = () => {
  // Initialize from localStorage or default to true (sidebar open by default)
  const [isOpen, setIsOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('affiliateButtonOpen');
      console.log('Initial localStorage value for affiliateButtonOpen:', saved);
      return saved !== null ? saved === 'true' : true; // Default to open
    }
    return true; // Default to open for SSR
  });

  // Separate state for complete visibility
  const [isVisible, setIsVisible] = useState(true);
  
  const { affiliates } = useData();
  const location = useLocation();

  // Save sidebar state to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('affiliateButtonOpen', isOpen.toString());
    }
  }, [isOpen]);

  // Handle complete close (not saved to localStorage)
  const handleCloseCompletely = () => {
    setIsVisible(false);
  };

  // Reset visibility on page load (not saved to localStorage)
  useEffect(() => {
    setIsVisible(true);
  }, []);

  // Get current page path and map to page names
  const getCurrentPage = () => {
    const path = location.pathname;
    console.log('Current pathname:', path);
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
  const filteredAffiliates = affiliates.filter(affiliate => {
    console.log('Checking affiliate:', affiliate.id, affiliate.text, 'showOnPages:', affiliate.showOnPages, 'currentPage:', currentPage);
    
    // If showOnPages doesn't exist or is empty, don't show (backward compatibility)
    if (!affiliate.showOnPages || affiliate.showOnPages.length === 0) {
      console.log('Affiliate has no showOnPages, skipping:', affiliate.text);
      return false;
    }
    
    const shouldShow = affiliate.showOnPages.includes(currentPage);
    console.log('Should show affiliate:', affiliate.text, shouldShow);
    return shouldShow;
  });

  console.log('FloatingAffiliateButton: Current page:', currentPage);
  console.log('FloatingAffiliateButton: All affiliates:', affiliates);
  console.log('FloatingAffiliateButton: Filtered affiliates:', filteredAffiliates);
  console.log('FloatingAffiliateButton: isOpen state:', isOpen);
  console.log('FloatingAffiliateButton: isVisible state:', isVisible);

  return (
    <div className={`fixed bottom-4 right-4 z-50 ${!isVisible ? 'hidden' : ''}`}>
      {/* Quick Open Button - Only show when sidebar is closed */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2 text-sm font-semibold hover:scale-105"
        >
          <ExternalLink size={16} />
          Affiliate Links
        </button>
      )}

      {/* Close Button - Show when sidebar is closed */}
      {!isOpen && (
        <button
          onClick={handleCloseCompletely}
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2 text-sm font-semibold hover:scale-105"
        >
          <X size={16} />
          Close
        </button>
      )}

      {/* Affiliate Sidebar */}
      {isOpen && (
        <div className="bg-white rounded-lg shadow-xl border border-border p-4 w-80 max-h-96 overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-foreground">Affiliate Links</h3>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  console.log('Minimize button clicked, current isOpen:', isOpen);
                  setIsOpen(false);
                }}
                className="text-muted-foreground hover:text-foreground transition-colors"
                title="Minimize"
              >
                <X size={16} />
              </button>
              <button
                onClick={handleCloseCompletely}
                className="text-red-500 hover:text-red-600 transition-colors"
                title="Close completely"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {filteredAffiliates.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No affiliate links available for this page</p>
                <p className="text-xs text-muted-foreground mt-2">
                  Add affiliate links through the admin panel and assign them to this page.
                </p>
              </div>
            ) : (
              filteredAffiliates.map((affiliate) => (
                <a
                  key={affiliate.id}
                  href={affiliate.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted transition-colors group"
                >
                  <div className="flex-1">
                    <div className="font-medium text-foreground group-hover:text-primary transition-colors">
                      {affiliate.text}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {affiliate.type}
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    <ExternalLink size={14} />
                  </div>
                </a>
              ))
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-border">
            <p className="text-xs text-muted-foreground text-center leading-relaxed">
              <strong>Disclaimer :</strong> This post contains affiliate links - I may earn a small commission if you purchase through them, at no extra cost to you.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default FloatingAffiliateButton;
