import React, { useState, useEffect, useRef } from "react";
import { MarketTicker_Legacy } from "@/types/models";
import { mockTickerService } from "@/lib/mockTickerService";

const LiveMarketTicker = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tickers, setTickers] = useState<MarketTicker_Legacy[]>([]);

  // Load data from database on component mount
  useEffect(() => {
    const loadTickerData = async () => {
      try {
        console.log("LiveMarketTicker: Loading ticker data from database...");
        const data = await mockTickerService.getAll();
        setTickers(data);
        console.log("LiveMarketTicker: Successfully loaded ticker data from database");
      } catch (error) {
        console.error("LiveMarketTicker: Failed to load ticker data:", error);
        // Fallback to empty array if database fails
        setTickers([]);
      }
    };

    loadTickerData();
  }, []); // Empty dependency array means this runs only once on mount

  useEffect(() => {
    if (!containerRef.current || !tickers || tickers.length === 0) {
      console.log("LiveMarketTicker: No data available");
      return;
    }

    console.log("LiveMarketTicker: Rendering with data:", tickers);

    // Create marquee content from mock data
    const tickerHTML = tickers.map(item => {
      const changeColor = item.change >= 0 ? 'text-green-400' : 'text-red-400';
      const changeSymbol = item.change >= 0 ? '▲' : '▼';
      
      return `
        <div class="flex items-center justify-center gap-3 px-4 h-6 whitespace-nowrap">
          <span class="text-white font-normal text-xs">${item.name}</span>
          <span class="text-yellow-400 font-bold text-xs">${item.price.toFixed(2)}</span>
          <span class="${changeColor} font-medium text-xs">
            ${changeSymbol} ${Math.abs(item.change).toFixed(2)} (${item.changePercent.toFixed(2)}%)
          </span>
        </div>
      `;
    }).join('');

    // Duplicate for seamless scrolling
    const duplicatedHTML = tickerHTML + tickerHTML;

    containerRef.current.innerHTML = `
      <div class="flex overflow-hidden">
        <div class="flex animate-marquee">
          ${duplicatedHTML}
        </div>
      </div>
    `;

    // Add CSS for marquee animation
    const style = document.createElement('style');
    style.textContent = `
      @keyframes marquee {
        0% {
          transform: translateX(0);
        }
        100% {
          transform: translateX(-50%);
        }
      }
      
      .animate-marquee {
        display: flex;
        animation: marquee 30s linear infinite;
      }
      
      .animate-marquee:hover {
        animation-play-state: paused;
      }
    `;
    document.head.appendChild(style);

  }, [tickers]);

  return (
    <div
      style={{
        width: "100%",
        backgroundColor: "#000",
        borderBottom: "1px solid #222",
        overflow: "hidden",
        display: "flex",
        justifyContent: "center",
        alignItems: "center"
      }}
    >
      <div
        ref={containerRef}
        className="tradingview-widget-container"
        style={{
          height: "30px"
        }}
      />
    </div>
  );
};

export default LiveMarketTicker;
