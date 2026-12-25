import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { cropsAPI } from '../services/api';
import {
  Sprout,
  Search,
  Filter,
  Calendar,
  Droplets,
  Layers,
  Clock,
  ArrowRight,
  TrendingUp,
  X
} from 'lucide-react';

const CropsGuide = () => {
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [season, setSeason] = useState('');
  const [category, setCategory] = useState('');
  const [water, setWater] = useState('');
  const [soil, setSoil] = useState('');

  const fetchCrops = async () => {
    setLoading(true);
    try {
      const res = await cropsAPI.getCrops({
        search,
        season,
        category,
        water,
        soil
      });
      setCrops(res.data?.results || res.data || []);
    } catch (err) {
      console.error("Crops load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCrops();
  }, [season, category, water, soil]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCrops();
  };

  const clearFilters = () => {
    setSearch('');
    setSeason('');
    setCategory('');
    setWater('');
    setSoil('');
  };

  return (
    <div className="container" style={{ padding: '3.5rem 1.5rem 5rem' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 3rem auto' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'var(--forest-light)', color: 'var(--forest-green)', padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.65rem', textTransform: 'uppercase' }}>
          <Sprout size={15} /> Agricultural Encyclopedia
        </div>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Crop Cultivation Guides</h1>
        <p style={{ color: 'var(--earth-muted)', fontSize: '1rem', lineHeight: 1.6 }}>
          Comprehensive scientific agronomy guides covering soil suitability, seed rates, fertilizer split schedules, irrigation stages, and yield potentials.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-xl)',
        padding: '1.5rem',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow-md)',
        marginBottom: '2.5rem'
      }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '1rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: '1 1 220px', minWidth: 'min(100%, 220px)' }}>
            <input
              type="text"
              placeholder="Search crop name, botanical name, or keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-control"
              style={{ paddingLeft: '2.5rem' }}
            />
            <Search size={18} color="var(--earth-muted)" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
          </div>
          <button type="submit" className="btn btn-primary" style={{ padding: '0.7rem 1.5rem' }}>
            Search Crops
          </button>
          {(search || season || category || water || soil) && (
            <button type="button" onClick={clearFilters} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <X size={16} /> Reset
            </button>
          )}
        </form>

        {/* Multi-parameter Select Filters */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '1rem',
          paddingTop: '1rem',
          borderTop: '1px solid var(--border-color)'
        }}>
          <div>
            <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--earth-muted)', display: 'block', marginBottom: '0.35rem' }}>
              Sowing Season
            </label>
            <select value={season} onChange={(e) => setSeason(e.target.value)} className="form-control" style={{ fontSize: '0.85rem' }}>
              <option value="">All Seasons</option>
              <option value="KHARIF">Kharif (Monsoon)</option>
              <option value="RABI">Rabi (Winter)</option>
              <option value="ZAID">Zaid (Summer)</option>
              <option value="ALL_SEASON">All Season</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--earth-muted)', display: 'block', marginBottom: '0.35rem' }}>
              Crop Category
            </label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="form-control" style={{ fontSize: '0.85rem' }}>
              <option value="">All Categories</option>
              <option value="CEREAL">Cereals & Grains</option>
              <option value="PULSE">Pulses & Legumes</option>
              <option value="OILSEED">Oilseeds</option>
              <option value="CASH_CROP">Cash Crops</option>
              <option value="VEGETABLE">Vegetables</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--earth-muted)', display: 'block', marginBottom: '0.35rem' }}>
              Water Requirement
            </label>
            <select value={water} onChange={(e) => setWater(e.target.value)} className="form-control" style={{ fontSize: '0.85rem' }}>
              <option value="">Any Requirement</option>
              <option value="LOW">Low (300-500 mm)</option>
              <option value="MEDIUM">Medium (500-800 mm)</option>
              <option value="HIGH">High (&gt; 800 mm)</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--earth-muted)', display: 'block', marginBottom: '0.35rem' }}>
              Soil Suitability
            </label>
            <select value={soil} onChange={(e) => setSoil(e.target.value)} className="form-control" style={{ fontSize: '0.85rem' }}>
              <option value="">All Soil Types</option>
              <option value="Black">Black Cotton Soil</option>
              <option value="Alluvial">Alluvial Soil</option>
              <option value="Loam">Loamy Soil</option>
              <option value="Clay">Clay Loam</option>
              <option value="Sandy">Sandy Loam</option>
              <option value="Red">Red Soil</option>
            </select>
          </div>
        </div>
      </div>

      {/* Crops Cards Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 0' }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '3px solid var(--border-color)',
            borderTopColor: 'var(--forest-green)',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
            margin: '0 auto 1rem auto'
          }}></div>
          <p style={{ color: 'var(--earth-muted)' }}>Loading crop cultivation guides...</p>
        </div>
      ) : crops.length > 0 ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
          gap: '1.75rem'
        }}>
          {crops.map((crop) => (
            <div key={crop.id} className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ fontSize: '1.35rem', margin: 0 }}>{crop.name}</h3>
                  <div style={{ fontSize: '0.82rem', color: 'var(--earth-muted)', fontStyle: 'italic', marginTop: '0.15rem' }}>
                    {crop.botanical_name}
                  </div>
                </div>
                <span className="badge badge-primary" style={{ fontSize: '0.75rem' }}>
                  {crop.season}
                </span>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '0.75rem',
                backgroundColor: 'var(--bg-muted)',
                padding: '0.85rem 1rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.82rem'
              }}>
                <div>
                  <span style={{ color: 'var(--earth-muted)', display: 'block' }}>Duration</span>
                  <strong>{crop.duration_days} Days</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--earth-muted)', display: 'block' }}>Water Need</span>
                  <strong>{crop.water_requirement}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--earth-muted)', display: 'block' }}>Category</span>
                  <strong>{crop.category}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--earth-muted)', display: 'block' }}>Avg Yield</span>
                  <strong>{crop.yield_per_acre_avg}</strong>
                </div>
              </div>

              <div style={{ fontSize: '0.85rem', color: 'var(--earth-muted)' }}>
                <strong>Suitable Soils:</strong> {crop.suitable_soils}
              </div>

              <div style={{
                marginTop: 'auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingTop: '1rem',
                borderTop: '1px solid var(--border-color)'
              }}>
                <Link to={`/crops/${crop.id}`} className="btn btn-outline" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                  Cultivation Stages
                </Link>
                <Link to={`/crops/${crop.id}#add`} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--forest-green)', fontWeight: 700, fontSize: '0.85rem' }}>
                  <span>Guide Details</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '4rem 1.5rem', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-color)' }}>
          <Sprout size={48} color="var(--border-color)" style={{ margin: '0 auto 1rem auto' }} />
          <h3 style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>No Crops Found</h3>
          <p style={{ color: 'var(--earth-muted)', marginBottom: '1.5rem' }}>
            No crop guides matched your selected filters. Try clearing your search parameters.
          </p>
          <button onClick={clearFilters} className="btn btn-primary">
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};

export default CropsGuide;
