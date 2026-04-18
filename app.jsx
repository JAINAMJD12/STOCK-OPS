const { useState, useEffect, useMemo } = React;

const App = () => {
  const [data, setData] = useState([]);
  const [filter, setFilter] = useState('All');
  const [selectedAction, setSelectedAction] = useState(null);
  const [watchList, setWatchList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    // PWA Install Prompt Listener
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });

    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
    });

    const pollData = () => {
      setIsLoading(true);
      fetch('/api/get-filings')
        .then(res => res.json())
        .then(liveResult => {
          setData(liveResult);
          setLastUpdated(new Date().toLocaleTimeString());
          setIsLoading(false);
        })
        .catch(err => {
          console.error("Failed to fetch data:", err);
          setIsLoading(false);
        });
    };

    pollData();
    const interval = setInterval(pollData, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    } else {
      alert("App is either already installed or your browser doesn't support PWA installation right now!");
    }
  };

  const filteredData = useMemo(() => {
    if (filter === 'All') return data;
    return data.filter(d => d.type === filter);
  }, [data, filter]);

  const toggleWatch = (e, id) => {
    e.stopPropagation();
    setWatchList(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  return (
    <div className="app-container">
      <header className="header" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
          <span className="brand">StockOps<span className="dot">.</span></span>
          <div className="live-feed-indicator" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span className="pulse-dot"></span>
              <span>Live Feed Active (NSE/BSE)</span>
            </div>
            {lastUpdated && <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Updated: {lastUpdated}</span>}
          </div>
        </div>
        {!isInstalled && (
          <button className="download-btn" onClick={handleInstallClick}>
             📥 Download App
          </button>
        )}
      </header>

      <div className="filter-tabs">
        {['All', 'Bonus', 'Splits', 'Rights'].map(f => (
          <div 
            key={f} 
            className={`filter-chip ${filter === (f === 'Splits' ? 'Split' : f === 'Rights' ? 'Rights' : f) ? 'active' : ''}`}
            onClick={() => setFilter(f === 'Splits' ? 'Split' : f === 'Rights' ? 'Rights' : f)}
          >
            {f}
          </div>
        ))}
      </div>

      <div className="feed">
        {isLoading ? (
          <div style={{ textAlign: 'center', color: '#fff', marginTop: '40px', fontWeight: 'bold' }}>
            Fetching Live Action Records...
          </div>
        ) : (
          filteredData.map((item, idx) => (
            <div 
              key={`${item.id}-${filter}`}
              className="action-card fade-in" 
              style={{ animationDelay: `${idx * 0.05}s` }} 
              onClick={() => setSelectedAction(item)}
            >
              <div className="card-header">
                <div>
                  <div className="ticker-row">
                    <div className="ticker">{item.ticker}</div>
                    <div className={`action-tag ${item.tagClass}`}>{item.type}</div>
                  </div>
                  <div className="company-name">{item.company}</div>
                </div>
                <div className="watch-btn" onClick={(e) => toggleWatch(e, item.id)}>
                  <svg width="24" height="24" viewBox="0 0 24 24" 
                       fill={watchList.includes(item.id) ? "var(--accent-bonus)" : "none"} 
                       stroke={watchList.includes(item.id) ? "var(--accent-bonus)" : "var(--text-secondary)"} 
                       strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
                  </svg>
                </div>
              </div>
              <div className="card-body">
                <div className="specifics-badge">
                  {item.type === 'Bonus' && `Ratio ${item.ratio}`}
                  {item.type === 'Split' && `FV ₹${item.prevFace} ➔ ₹${item.newFace}`}
                  {item.type === 'Rights' && `Entitlement ${item.ratio}`}
                </div>
                <div className="date-info">
                  Ex-Date
                  <div>{item.exDate}</div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Drawer */}
      <div className={`drawer-backdrop ${selectedAction ? 'open' : ''}`} onClick={() => setSelectedAction(null)}></div>
      <div className={`drawer ${selectedAction ? 'open' : ''}`}>
        {selectedAction && (
          <div className="drawer-content">
            <div className="drawer-handle"></div>
            <h2>{selectedAction.ticker}</h2>
            <div className={`type-label ${selectedAction.tagClass.replace('tag-', 'text-')}`} style={{ color: `var(--accent-${selectedAction.type.toLowerCase()})` }}>
              {selectedAction.type} Issue
            </div>
            
            <div className="stats-grid">
              <div className="stat-box highlight">
                <div className="stat-label">Ratio / Details</div>
                <div className="stat-value">{selectedAction.ratio}</div>
              </div>
              <div className="stat-box">
                <div className="stat-label">Record Date</div>
                <div className="stat-value">{selectedAction.recordDate}</div>
              </div>
              
              {selectedAction.type === 'Split' && (
                <>
                  <div className="stat-box">
                    <div className="stat-label">Old Face Value</div>
                    <div className="stat-value">₹{selectedAction.prevFace}</div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-label">New Face Value</div>
                    <div className="stat-value">₹{selectedAction.newFace}</div>
                  </div>
                </>
              )}
              
              {selectedAction.type === 'Rights' && selectedAction.price && (
                <>
                  <div className="stat-box">
                    <div className="stat-label">Ex-Date</div>
                    <div className="stat-value">{selectedAction.exDate}</div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-label">Rights Price</div>
                    <div className="stat-value">{selectedAction.price}</div>
                  </div>
                </>
              )}
            </div>
            
            <button className="btn-close" onClick={() => setSelectedAction(null)}>Done</button>
          </div>
        )}
      </div>
    </div>
  );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
