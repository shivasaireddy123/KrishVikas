import React, { useState, useEffect } from 'react';
import { recommendationsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  INDIAN_STATES,
  getDistrictsForState,
  resolveStateName,
  resolveDistrictForState,
} from '../data/indiaLocations';
import {
  Sparkles,
  MapPin,
  Calendar,
  Layers,
  Droplets,
  CloudSun,
  AlertTriangle,
  Sprout,
  CheckCircle2,
  Bug,
  Clock,
  TrendingUp,
  Filter,
  RefreshCw
} from 'lucide-react';

const PersonalizedRecommendations = () => {
  const { user } = useAuth();
  const profile = user?.farmer_profile;

  // Customizer state
  const initialState = resolveStateName(profile?.state || 'Maharashtra');
  const [selectedCrop, setSelectedCrop] = useState('');
  const [selectedState, setSelectedState] = useState(initialState);
  const [selectedDistrict, setSelectedDistrict] = useState(
    resolveDistrictForState(initialState, profile?.district || 'Pune')
  );
  const [selectedSoil, setSelectedSoil] = useState(profile?.soil_type || 'BLACK');
  const [selectedSeason, setSelectedSeason] = useState('');

  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(true);

  const availableDistricts = getDistrictsForState(selectedState);

  // Sync location and soil if user profile loads after mount
  useEffect(() => {
    if (profile?.state) {
      const nextState = resolveStateName(profile.state);
      const nextDistrict = resolveDistrictForState(nextState, profile.district);
      setSelectedState(nextState);
      setSelectedDistrict(nextDistrict);
    }
    if (profile?.soil_type) {
      setSelectedSoil(profile.soil_type);
    }
  }, [profile?.state, profile?.district, profile?.soil_type]);

  const handleStateChange = (newState) => {
    setSelectedState(newState);
    setSelectedDistrict(resolveDistrictForState(newState, ''));
  };

  const fetchRecommendations = async () => {
    setLoading(true);
    try {
      const res = await recommendationsAPI.getPersonalized({
        crop: selectedCrop,
        state: selectedState,
        district: selectedDistrict,
        soil: selectedSoil,
        season: selectedSeason
      });
      setRecommendations(res.data);
    } catch (err) {
      console.error("Advisory error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, [selectedSoil, selectedSeason]);

  const handleApplyCustomizer = (e) => {
    e.preventDefault();
    fetchRecommendations();
  };

  return (
    <div className="container" style={{ padding: '3.5rem 1.5rem 5rem' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', maxWidth: '780px', margin: '0 auto 2.5rem auto' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: '#FEF3C7', color: '#92400E', padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 800, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          <Sparkles size={15} color="#D97706" /> Unique Platform Capability
        </div>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Personalized Farming Advisory</h1>
        <p style={{ color: 'var(--earth-muted)', fontSize: '1rem', lineHeight: 1.6 }}>
          An intelligent agronomic decision-support engine harmonizing your specific crop variety, days elapsed since sowing, soil moisture retention, prevailing microclimate, and season to produce high-impact weekly directives.
        </p>
      </div>

      {/* Profile & Context Customizer Bar */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-xl)',
        padding: '1.5rem',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow-sm)',
        marginBottom: '2.5rem'
      }}>
        <form onSubmit={handleApplyCustomizer} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', alignItems: 'flex-end' }}>
          <div>
            <label className="form-label">Location (State)</label>
            <select
              value={selectedState}
              onChange={(e) => handleStateChange(e.target.value)}
              className="form-select"
              style={{ fontSize: '0.85rem' }}
            >
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label">District</label>
            {availableDistricts.length > 0 ? (
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="form-select"
                style={{ fontSize: '0.85rem' }}
              >
                {availableDistricts.map((dist) => (
                  <option key={dist} value={dist}>{dist}</option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="form-input"
                style={{ fontSize: '0.85rem' }}
              />
            )}
          </div>

          <div>
            <label className="form-label">Farm Soil Type</label>
            <select value={selectedSoil} onChange={(e) => setSelectedSoil(e.target.value)} className="form-select" style={{ fontSize: '0.85rem' }}>
              <option value="BLACK">Black Cotton Soil</option>
              <option value="ALLUVIAL">Alluvial Soil</option>
              <option value="RED">Red / Yellow Soil</option>
              <option value="SANDY">Sandy Loam</option>
              <option value="CLAY">Clay Loam</option>
              <option value="LOAMY">Loamy Soil</option>
            </select>
          </div>

          <div>
            <label className="form-label">Crop Context (Optional)</label>
            <select value={selectedCrop} onChange={(e) => setSelectedCrop(e.target.value)} className="form-select" style={{ fontSize: '0.85rem' }}>
              <option value="">My Active Standing Crops</option>
              <option value="Wheat">Wheat</option>
              <option value="Paddy / Rice">Paddy / Rice</option>
              <option value="Cotton">Cotton</option>
              <option value="Tomato">Tomato</option>
              <option value="Maize">Maize</option>
              <option value="Soybean">Soybean</option>
              <option value="Potato">Potato</option>
            </select>
          </div>

          <div>
            <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: '0.7rem' }}>
              <RefreshCw size={15} /> Update Advisory
            </button>
          </div>
        </form>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '5rem 0' }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '3px solid var(--border-color)',
            borderTopColor: 'var(--forest-green)',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
            margin: '0 auto 1rem auto'
          }}></div>
          <p style={{ color: 'var(--earth-muted)' }}>Synthesizing personalized agronomic recommendations...</p>
        </div>
      ) : recommendations && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
          {/* Active Context Ribbon */}
          <div style={{
            backgroundColor: 'var(--bg-muted)',
            padding: '1.25rem 1.75rem',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
            fontSize: '0.9rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
                <MapPin size={16} color="var(--forest-green)" /> {recommendations.farmer_context?.district}, {recommendations.farmer_context?.state}
              </span>
              <span>•</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
                <Calendar size={16} color="var(--forest-green)" /> Season: {recommendations.farmer_context?.season}
              </span>
              <span>•</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
                <Layers size={16} color="var(--forest-green)" /> Soil: {recommendations.farmer_context?.soil_type}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--forest-green)', fontWeight: 700 }}>
              <CloudSun size={18} />
              <span>{recommendations.weather_snapshot?.temp}°C ({recommendations.weather_snapshot?.condition})</span>
            </div>
          </div>

          {/* Section 1: Top Priority Action Items */}
          <div className="card" style={{ padding: '2.25rem', borderLeft: '5px solid var(--forest-green)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.5rem' }}>
              <Sparkles size={24} color="var(--forest-green)" />
              <h2 style={{ fontSize: '1.6rem', margin: 0 }}>High-Priority Farm Actions This Week</h2>
            </div>
            <p style={{ color: 'var(--earth-muted)', fontSize: '0.92rem', marginBottom: '1.75rem' }}>
              Tasks determined from current crop development stages and upcoming moisture windows.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {recommendations.weekly_urgent_actions?.map((act, idx) => (
                <div key={idx} style={{
                  backgroundColor: 'var(--bg-muted)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.25rem',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '1rem',
                  border: '1px solid var(--border-color)'
                }}>
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--forest-green)',
                    color: '#FFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '0.9rem',
                    flexShrink: 0
                  }}>
                    {idx + 1}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                      <span style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--forest-green)' }}>
                        {act.crop}
                      </span>
                      <span className="badge badge-warning" style={{ fontSize: '0.72rem' }}>
                        {act.urgency}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.92rem', color: 'var(--earth-dark)', lineHeight: 1.5 }}>
                      {act.task}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: Crop Growth Stage Directives */}
          <div>
            <h2 style={{ fontSize: '1.75rem', marginBottom: '1.25rem' }}>Standing Crop Stage Guidance</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: '1.75rem' }}>
              {recommendations.crop_stage_guidance?.map((cg, idx) => (
                <div key={idx} className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h3 style={{ fontSize: '1.35rem', margin: 0 }}>{cg.crop_name}</h3>
                      <div style={{ fontSize: '0.85rem', color: 'var(--earth-muted)', marginTop: '0.2rem' }}>
                        {cg.variety} • {cg.allocated_acres} Acres
                      </div>
                    </div>
                    <span className="badge badge-primary" style={{ fontSize: '0.75rem' }}>
                      {cg.growth_stage}
                    </span>
                  </div>

                  {cg.days_since_sowing > 0 && (
                    <div style={{ fontSize: '0.82rem', color: 'var(--earth-muted)' }}>
                      <strong>{cg.days_since_sowing}</strong> Days elapsed since sowing
                    </div>
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.88rem' }}>
                    <div style={{ backgroundColor: 'var(--bg-muted)', padding: '0.85rem', borderRadius: 'var(--radius-md)' }}>
                      <strong style={{ color: '#0284C7', display: 'block', marginBottom: '0.2rem' }}>Irrigation:</strong>
                      {cg.water_guidance}
                    </div>

                    <div style={{ backgroundColor: 'var(--bg-muted)', padding: '0.85rem', borderRadius: 'var(--radius-md)' }}>
                      <strong style={{ color: '#7C3AED', display: 'block', marginBottom: '0.2rem' }}>Fertilizer Directive:</strong>
                      {cg.fertilizer_guidance}
                    </div>
                  </div>

                  <div style={{ marginTop: 'auto', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)', fontSize: '0.82rem' }}>
                    <strong style={{ display: 'block', marginBottom: '0.35rem' }}>Key Milestones:</strong>
                    <ul style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--earth-muted)' }}>
                      {cg.key_tasks?.map((kt, i) => (
                        <li key={i}>{kt}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Soil & Water Specific Directives */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: '1.75rem' }}>
            <div className="card" style={{ padding: '1.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <Layers size={20} color="var(--terracotta)" />
                <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Soil Management Advice</h3>
              </div>
              <p style={{ fontSize: '0.92rem', color: 'var(--earth-dark)', lineHeight: 1.6, margin: 0 }}>
                {recommendations.soil_and_irrigation_advisories?.[0]?.advice}
              </p>
            </div>

            <div className="card" style={{ padding: '1.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <Droplets size={20} color="#0284C7" />
                <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Irrigation Efficiency Directive</h3>
              </div>
              <p style={{ fontSize: '0.92rem', color: 'var(--earth-dark)', lineHeight: 1.6, margin: 0 }}>
                {recommendations.soil_and_irrigation_advisories?.[1]?.advice}
              </p>
            </div>
          </div>

          {/* Section 4: Pest & Disease Risk Watch */}
          <div className="card" style={{ padding: '2rem', backgroundColor: '#FEF2F2', border: '1px solid #FECACA' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <Bug size={22} color="#DC2626" />
              <h3 style={{ fontSize: '1.35rem', margin: 0, color: '#991B1B' }}>Pest & Pathogen Surveillance Advisory</h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {recommendations.pest_disease_vigilance?.map((pv, idx) => (
                <div key={idx} style={{ backgroundColor: '#FFFFFF', padding: '1.1rem', borderRadius: 'var(--radius-md)', border: '1px solid #FCA5A5' }}>
                  <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#B91C1C', marginBottom: '0.35rem' }}>
                    {pv.crop}: {pv.threat}
                  </div>
                  <div style={{ fontSize: '0.88rem', color: 'var(--earth-dark)', lineHeight: 1.5 }}>
                    <strong>Action:</strong> {pv.action}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 5: Market Timing Intelligence */}
          <div className="card" style={{ padding: '1.75rem', backgroundColor: '#FEF3C7', border: '1px solid #FCD34D' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <TrendingUp size={20} color="#D97706" />
              <h3 style={{ fontSize: '1.25rem', margin: 0, color: '#92400E' }}>Wholesale Market Timing Intelligence</h3>
            </div>
            <p style={{ fontSize: '0.92rem', color: '#78350F', margin: 0, lineHeight: 1.5 }}>
              {recommendations.market_timing_advice}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default PersonalizedRecommendations;
