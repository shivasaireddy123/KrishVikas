import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { cropsAPI, weatherAPI, recommendationsAPI, marketAPI } from '../services/api';
import {
  Sprout,
  Sparkles,
  CloudSun,
  AlertTriangle,
  ScanSearch,
  FlaskConical,
  TrendingUp,
  Calculator,
  ArrowRight,
  Clock,
  MapPin,
  Layers,
  Droplets,
  Calendar,
  CheckCircle2,
  Plus
} from 'lucide-react';

const FarmerDashboard = () => {
  const { user } = useAuth();
  const profile = user?.farmer_profile;
  const [myCrops, setMyCrops] = useState([]);
  const [weatherData, setWeatherData] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [advisories, setAdvisories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const district = profile?.district || 'Pune';
        const state = profile?.state || 'Maharashtra';

        const [cropsRes, weatherRes, recsRes, advisoriesRes] = await Promise.all([
          cropsAPI.getMyCrops(),
          weatherAPI.getForecast({ district, state }),
          recommendationsAPI.getPersonalized(),
          weatherAPI.getAdvisories({ state, district, active_only: 'true' })
        ]);

        setMyCrops(cropsRes.data?.results || cropsRes.data || []);
        setWeatherData(weatherRes.data || null);
        setRecommendations(recsRes.data || null);
        setAdvisories(advisoriesRes.data?.results || advisoriesRes.data || []);
      } catch (err) {
        console.error("Dashboard data load error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [profile]);

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem 4rem' }}>
      {/* Farmer Greeting Banner */}
      <div style={{
        backgroundColor: '#1E3B27',
        color: '#FFFFFF',
        borderRadius: 'var(--radius-xl)',
        padding: '2.25rem',
        marginBottom: '2rem',
        boxShadow: 'var(--shadow-lg)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'rgba(255,255,255,0.1)', padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-full)', fontSize: '0.8rem', marginBottom: '0.75rem', color: '#A3E635' }}>
              <Sprout size={15} /> Verified Farmer Account
            </div>
            <h1 style={{ color: '#FFFFFF', fontSize: '2.2rem', marginBottom: '0.5rem' }}>
              Namaste, {user?.first_name || user?.username}!
            </h1>
            <p style={{ color: '#CBD5E1', fontSize: '0.95rem', margin: 0, display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <MapPin size={16} color="#FCD34D" /> {profile?.district || 'Pune'}, {profile?.state || 'Maharashtra'}
              </span>
              <span>•</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Layers size={16} color="#FCD34D" /> {profile?.total_land_acres || '3.5'} Acres ({profile?.soil_type || 'Black'} Soil)
              </span>
              <span>•</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Droplets size={16} color="#FCD34D" /> {profile?.primary_water_source || 'Borewell'} Irrigation
              </span>
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link to="/disease-detection" className="btn" style={{ backgroundColor: '#F59E0B', color: '#1E3B27', fontWeight: 700, fontSize: '0.9rem' }}>
              <ScanSearch size={16} /> Scan Plant Health
            </Link>
            <Link to="/my-crops" className="btn btn-outline" style={{ color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.4)', fontSize: '0.9rem' }}>
              <Plus size={16} /> Add Standing Crop
            </Link>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.25rem',
        marginBottom: '2rem'
      }}>
        <div className="stat-card">
          <div style={{ width: '46px', height: '46px', borderRadius: '12px', backgroundColor: 'var(--forest-light)', color: 'var(--forest-green)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Sprout size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--earth-muted)', textTransform: 'uppercase' }}>Active Standing Crops</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--earth-dark)' }}>{myCrops.length} Crops</div>
          </div>
        </div>

        <div className="stat-card">
          <div style={{ width: '46px', height: '46px', borderRadius: '12px', backgroundColor: 'var(--warning-bg)', color: 'var(--warning)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CloudSun size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--earth-muted)', textTransform: 'uppercase' }}>Current Weather</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--earth-dark)' }}>
              {weatherData?.current?.temp || 29}°C ({weatherData?.current?.condition || 'Sunny'})
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div style={{ width: '46px', height: '46px', borderRadius: '12px', backgroundColor: '#EDE9FE', color: '#7C3AED', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Droplets size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--earth-muted)', textTransform: 'uppercase' }}>Rain Probability</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--earth-dark)' }}>
              {weatherData?.current?.rain_probability || 20}%
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div style={{ width: '46px', height: '46px', borderRadius: '12px', backgroundColor: '#E0F2FE', color: '#0284C7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <AlertTriangle size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--earth-muted)', textTransform: 'uppercase' }}>Active Agro Advisories</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--earth-dark)' }}>{advisories.length} Alerts</div>
          </div>
        </div>
      </div>

      {/* Main Grid: Personalized Weekly Actions + Standing Crops */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
        gap: '2rem',
        marginBottom: '2.5rem'
      }}>
        {/* Personalized Recommendations Widget */}
        <div className="card" style={{ padding: '1.75rem', borderLeft: '4px solid var(--forest-green)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Sparkles size={20} color="var(--forest-green)" />
              <h3 style={{ fontSize: '1.25rem', margin: 0 }}>This Week's Farm Actions</h3>
            </div>
            <Link to="/recommendations" style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--forest-green)' }}>
              Full Advisory →
            </Link>
          </div>

          <p style={{ fontSize: '0.85rem', color: 'var(--earth-muted)', marginBottom: '1.25rem' }}>
            Derived dynamically from your active crops, soil type ({profile?.soil_type}), and upcoming weather forecast.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {recommendations?.weekly_urgent_actions && recommendations.weekly_urgent_actions.length > 0 ? (
              recommendations.weekly_urgent_actions.map((act, idx) => (
                <div key={idx} style={{
                  backgroundColor: 'var(--bg-muted)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1rem',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.75rem'
                }}>
                  <div style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--forest-green)',
                    color: '#FFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    flexShrink: 0,
                    marginTop: '2px'
                  }}>
                    {idx + 1}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--forest-green)' }}>{act.crop}</span>
                      <span className="badge badge-warning" style={{ fontSize: '0.65rem' }}>{act.urgency}</span>
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--earth-dark)', lineHeight: 1.4 }}>
                      {act.task}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--earth-muted)' }}>
                No active crops registered yet. Add your standing crops to view week-by-week actions.
              </div>
            )}
          </div>
        </div>

        {/* Standing Crops Progress Trackers */}
        <div className="card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Sprout size={20} color="var(--terracotta)" />
              <h3 style={{ fontSize: '1.25rem', margin: 0 }}>My Active Standing Crops</h3>
            </div>
            <Link to="/my-crops" style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--forest-green)' }}>
              Manage Crops →
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {myCrops.length > 0 ? (
              myCrops.map((crop) => (
                <div key={crop.id} style={{
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1rem',
                  backgroundColor: '#FFFFFF'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--earth-dark)' }}>
                        {crop.crop_details?.name || 'Crop'} ({crop.variety || 'Variety'})
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--earth-muted)' }}>
                        Sown: {crop.sowing_date} • {crop.acres_allocated} Acres
                      </div>
                    </div>
                    <span className="badge badge-primary" style={{ fontSize: '0.75rem' }}>
                      {crop.current_stage?.display || 'Active'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.82rem', color: 'var(--earth-muted)', marginTop: '0.65rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Clock size={14} color="var(--forest-green)" />
                      <span><strong>{crop.days_since_sowing}</strong> Days since sowing</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Calendar size={14} color="var(--terracotta)" />
                      <span>Harvest: {crop.expected_harvest_date || 'In ~60 days'}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
                <Sprout size={36} color="var(--border-color)" style={{ margin: '0 auto 0.75rem auto' }} />
                <p style={{ fontSize: '0.9rem', color: 'var(--earth-muted)', marginBottom: '1rem' }}>
                  You don't have any standing crops logged in your farm record yet.
                </p>
                <Link to="/my-crops" className="btn btn-outline" style={{ fontSize: '0.85rem' }}>
                  Add Your First Standing Crop
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Access Tools Grid */}
      <div>
        <h3 style={{ fontSize: '1.4rem', marginBottom: '1.25rem' }}>Quick Farming Services</h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1.25rem'
        }}>
          <Link to="/disease-detection" className="card" style={{ padding: '1.25rem', textAlign: 'center', textDecoration: 'none' }}>
            <ScanSearch size={28} color="#DC2626" style={{ margin: '0 auto 0.5rem auto' }} />
            <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--earth-dark)' }}>Crop Disease AI</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--earth-muted)', marginTop: '0.2rem' }}>Scan affected leaves</div>
          </Link>

          <Link to="/fertilizers" className="card" style={{ padding: '1.25rem', textAlign: 'center', textDecoration: 'none' }}>
            <FlaskConical size={28} color="#7C3AED" style={{ margin: '0 auto 0.5rem auto' }} />
            <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--earth-dark)' }}>NPK Calculator</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--earth-muted)', marginTop: '0.2rem' }}>Compute exact Urea & DAP</div>
          </Link>

          <Link to="/market-prices" className="card" style={{ padding: '1.25rem', textAlign: 'center', textDecoration: 'none' }}>
            <TrendingUp size={28} color="#D97706" style={{ margin: '0 auto 0.5rem auto' }} />
            <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--earth-dark)' }}>Mandi Price Board</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--earth-muted)', marginTop: '0.2rem' }}>Live APMC commodity rates</div>
          </Link>

          <Link to="/calculator" className="card" style={{ padding: '1.25rem', textAlign: 'center', textDecoration: 'none' }}>
            <Calculator size={28} color="#059669" style={{ margin: '0 auto 0.5rem auto' }} />
            <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--earth-dark)' }}>Profit Calculator</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--earth-muted)', marginTop: '0.2rem' }}>Budget seeds & net profit</div>
          </Link>

          <Link to="/schemes" className="card" style={{ padding: '1.25rem', textAlign: 'center', textDecoration: 'none' }}>
            <CheckCircle2 size={28} color="#0284C7" style={{ margin: '0 auto 0.5rem auto' }} />
            <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--earth-dark)' }}>Govt Schemes</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--earth-muted)', marginTop: '0.2rem' }}>Subsidies & DBT benefits</div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default FarmerDashboard;
