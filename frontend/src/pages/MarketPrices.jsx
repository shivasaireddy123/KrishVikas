import React, { useState, useEffect } from 'react';
import { marketAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { INDIAN_STATES } from '../data/indiaLocations';
import {
  TrendingUp,
  Search,
  Filter,
  MapPin,
  Bookmark,
  BookmarkCheck,
  Calendar,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  X
} from 'lucide-react';

const MarketPrices = () => {
  const [prices, setPrices] = useState([]);
  const [summary, setSummary] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedCommodity, setSelectedCommodity] = useState('');
  const [ordering, setOrdering] = useState('-price_date');

  const { isAuthenticated } = useAuth();
  const { success, error: toastError } = useToast();

  const fetchPrices = async () => {
    setLoading(true);
    try {
      const [pricesRes, summaryRes] = await Promise.all([
        marketAPI.getPrices({
          search,
          state: selectedState,
          commodity: selectedCommodity,
          ordering
        }),
        marketAPI.getSummary()
      ]);

      setPrices(pricesRes.data?.results || pricesRes.data || []);
      setSummary(summaryRes.data || []);

      if (isAuthenticated) {
        const watchRes = await marketAPI.getWatchlist();
        setWatchlist(watchRes.data || []);
      }
    } catch (err) {
      console.error("Failed to load mandi prices", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrices();
  }, [selectedState, selectedCommodity, ordering]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchPrices();
  };

  const handleToggleWatchlist = async (commodity) => {
    if (!isAuthenticated) {
      toastError('Please log in to bookmark commodities to your watchlist.');
      return;
    }

    const isWatched = watchlist.some((w) => w.commodity.toLowerCase() === commodity.toLowerCase());
    try {
      if (isWatched) {
        await marketAPI.removeFromWatchlist(commodity);
        setWatchlist(watchlist.filter((w) => w.commodity.toLowerCase() !== commodity.toLowerCase()));
        success(`Removed ${commodity} from watchlist.`);
      } else {
        const res = await marketAPI.addToWatchlist(commodity);
        setWatchlist([...watchlist, res.data.item]);
        success(`Added ${commodity} to your personal watchlist!`);
      }
    } catch (err) {
      toastError('Watchlist update failed.');
    }
  };

  const clearFilters = () => {
    setSearch('');
    setSelectedState('');
    setSelectedCommodity('');
    setOrdering('-price_date');
  };

  return (
    <div className="container" style={{ padding: '3.5rem 1.5rem 5rem' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 2.5rem auto' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: '#FEF3C7', color: '#D97706', padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.5rem', textTransform: 'uppercase' }}>
          <TrendingUp size={15} /> Real-Time Mandi Telemetry
        </div>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>APMC Mandi Market Prices</h1>
        <p style={{ color: 'var(--earth-muted)', fontSize: '1rem', lineHeight: 1.6 }}>
          Track daily wholesale modal prices, min/max ranges, and price fluctuations across major agricultural markets in India.
        </p>
      </div>

      {/* Top Commodity Summary Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
        gap: '1.25rem',
        marginBottom: '2.5rem'
      }}>
        {summary.slice(0, 5).map((c, idx) => (
          <div key={idx} className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--earth-muted)' }}>{c.commodity}</span>
              <span style={{
                fontSize: '0.75rem',
                fontWeight: 800,
                color: c.trend_percent >= 0 ? '#16A34A' : '#DC2626',
                display: 'flex',
                alignItems: 'center',
                gap: '0.2rem'
              }}>
                {c.trend_percent >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {c.trend_percent >= 0 ? `+${c.trend_percent}%` : `${c.trend_percent}%`}
              </span>
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--earth-dark)' }}>
              ₹{c.latest_modal_price.toLocaleString()}
              <span style={{ fontSize: '0.8rem', color: 'var(--earth-muted)', fontWeight: 500 }}> / Qtl</span>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--earth-muted)', display: 'flex', justifyContent: 'space-between' }}>
              <span>Avg: ₹{c.avg_modal_price}</span>
              <span>{c.active_markets_count} Markets</span>
            </div>
          </div>
        ))}
      </div>

      {/* Filter and Search Box */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-xl)',
        padding: '1.5rem',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow-sm)',
        marginBottom: '2rem'
      }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: '1 1 220px', minWidth: 'min(100%, 220px)' }}>
            <input
              type="text"
              placeholder="Search commodity, market yard, variety..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-control"
              style={{ paddingLeft: '2.5rem' }}
            />
            <Search size={18} color="var(--earth-muted)" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
          </div>
          <button type="submit" className="btn btn-primary" style={{ padding: '0.7rem 1.4rem' }}>
            Search Prices
          </button>
          {(search || selectedState || selectedCommodity) && (
            <button type="button" onClick={clearFilters} className="btn btn-outline">
              <X size={16} /> Reset
            </button>
          )}
        </form>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '1rem',
          paddingTop: '1rem',
          borderTop: '1px solid var(--border-color)'
        }}>
          <div>
            <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--earth-muted)', display: 'block', marginBottom: '0.35rem' }}>
              State
            </label>
            <select value={selectedState} onChange={(e) => setSelectedState(e.target.value)} className="form-select" style={{ fontSize: '0.85rem' }}>
              <option value="">All States &amp; UTs</option>
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--earth-muted)', display: 'block', marginBottom: '0.35rem' }}>
              Commodity
            </label>
            <select value={selectedCommodity} onChange={(e) => setSelectedCommodity(e.target.value)} className="form-select" style={{ fontSize: '0.85rem' }}>
              <option value="">All Commodities</option>
              <option value="Wheat">Wheat</option>
              <option value="Paddy (Dhan)">Paddy (Dhan)</option>
              <option value="Cotton">Cotton</option>
              <option value="Soybean">Soybean</option>
              <option value="Onion">Onion</option>
              <option value="Tomato">Tomato</option>
              <option value="Mustard">Mustard</option>
              <option value="Maize">Maize</option>
              <option value="Chili">Chili</option>
              <option value="Potato">Potato</option>
              <option value="Groundnut">Groundnut</option>
              <option value="Gram (Chana)">Gram (Chana)</option>
              <option value="Sugarcane">Sugarcane</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--earth-muted)', display: 'block', marginBottom: '0.35rem' }}>
              Sort Quotations
            </label>
            <select value={ordering} onChange={(e) => setOrdering(e.target.value)} className="form-control" style={{ fontSize: '0.85rem' }}>
              <option value="-price_date">Latest Date First</option>
              <option value="-modal_price">Highest Modal Price</option>
              <option value="modal_price">Lowest Modal Price</option>
              <option value="commodity">Commodity Name (A-Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Prices Table */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 0' }}>
          <p style={{ color: 'var(--earth-muted)' }}>Retrieving latest mandi rates...</p>
        </div>
      ) : prices.length > 0 ? (
        <div className="table-container" style={{ boxShadow: 'var(--shadow-sm)' }}>
          <table className="agri-table">
            <thead>
              <tr>
                <th>Commodity & Variety</th>
                <th>Market Center (APMC)</th>
                <th>State & District</th>
                <th>Min (₹/Qtl)</th>
                <th>Max (₹/Qtl)</th>
                <th>Modal Price (₹/Qtl)</th>
                <th>24h Trend</th>
                <th>Date</th>
                <th>Watchlist</th>
              </tr>
            </thead>
            <tbody>
              {prices.map((p) => {
                const isBookmarked = watchlist.some((w) => w.commodity.toLowerCase() === p.commodity.toLowerCase());
                return (
                  <tr key={p.id}>
                    <td>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{p.commodity}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--earth-muted)' }}>{p.variety}</div>
                    </td>
                    <td style={{ fontWeight: 600 }}>{p.market_center}</td>
                    <td>{p.district}, {p.state}</td>
                    <td>₹{Number(p.min_price).toLocaleString()}</td>
                    <td>₹{Number(p.max_price).toLocaleString()}</td>
                    <td style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--forest-green)' }}>
                      ₹{Number(p.modal_price).toLocaleString()}
                    </td>
                    <td>
                      <span style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        color: p.trend_change_percent >= 0 ? '#16A34A' : '#DC2626'
                      }}>
                        {p.trend_change_percent >= 0 ? `+${p.trend_change_percent}%` : `${p.trend_change_percent}%`}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.82rem', color: 'var(--earth-muted)' }}>{p.price_date}</td>
                    <td>
                      <button
                        onClick={() => handleToggleWatchlist(p.commodity)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: isBookmarked ? '#F59E0B' : 'var(--border-color)',
                          display: 'flex',
                          alignItems: 'center',
                          padding: '0.3rem'
                        }}
                        title={isBookmarked ? 'Remove from Watchlist' : 'Add to Watchlist'}
                      >
                        {isBookmarked ? <BookmarkCheck size={20} fill="#F59E0B" /> : <Bookmark size={20} />}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '4rem 1.5rem', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)' }}>
          <TrendingUp size={44} color="var(--border-color)" style={{ margin: '0 auto 1rem auto' }} />
          <h3>No Market Quotations Match Your Query</h3>
          <p style={{ color: 'var(--earth-muted)' }}>Try adjusting your state or commodity filters.</p>
        </div>
      )}
    </div>
  );
};

export default MarketPrices;
