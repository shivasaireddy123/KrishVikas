import React, { useState, useEffect } from 'react';
import { adminAPI, weatherAPI, marketAPI, cropsAPI, schemesAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import { INDIAN_STATES, getDistrictsForState, resolveDistrictForState } from '../data/indiaLocations';
import {
  ShieldCheck,
  Users,
  MapPin,
  Send,
  Plus,
  TrendingUp,
  AlertTriangle,
  Landmark,
  CheckCircle2,
  XCircle,
  Search,
  Layers
} from 'lucide-react';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'advisory' | 'farmers' | 'mandi'
  const [overview, setOverview] = useState(null);
  const [farmers, setFarmers] = useState([]);
  const [farmerSearch, setFarmerSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Broadcast Advisory form state
  const [advisoryForm, setAdvisoryForm] = useState({
    title: '',
    advisory_type: 'WEATHER',
    severity: 'WARNING',
    target_state: 'Maharashtra',
    target_district: 'Pune',
    affected_crop: 'All Crops',
    description: '',
    action_recommendation: '',
    valid_until: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]
  });

  // Mandi Price form state
  const [mandiForm, setMandiForm] = useState({
    commodity: 'Wheat',
    variety: 'FAQ / Standard',
    state: 'Maharashtra',
    district: 'Pune',
    market_center: 'Pune APMC',
    min_price: '2400',
    max_price: '2750',
    modal_price: '2600',
    price_date: new Date().toISOString().split('T')[0],
    trend_change_percent: '1.2'
  });

  const { success, error: toastError } = useToast();

  const loadData = async () => {
    setLoading(true);
    try {
      const [overviewRes, farmersRes] = await Promise.all([
        adminAPI.getOverview(),
        adminAPI.getFarmers({ search: farmerSearch })
      ]);
      setOverview(overviewRes.data);
      setFarmers(farmersRes.data || []);
    } catch (err) {
      console.error("Admin data load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [farmerSearch]);

  const handleBroadcastAdvisory = async (e) => {
    e.preventDefault();
    try {
      await weatherAPI.broadcastAdvisory(advisoryForm);
      success('Agricultural advisory broadcasted successfully to regional farmers!');
      setAdvisoryForm({
        ...advisoryForm,
        title: '',
        description: '',
        action_recommendation: ''
      });
      loadData();
    } catch (err) {
      toastError('Failed to broadcast advisory. Check required fields.');
    }
  };

  const handleAddMandiPrice = async (e) => {
    e.preventDefault();
    try {
      await marketAPI.addMandiPrice(mandiForm);
      success('Mandi price updated on public board successfully!');
    } catch (err) {
      toastError('Failed to publish mandi price.');
    }
  };

  const handleToggleFarmer = async (farmerId, currentActive) => {
    try {
      await adminAPI.toggleFarmerStatus(farmerId, !currentActive);
      success(`Farmer account status updated.`);
      loadData();
    } catch (err) {
      toastError('Failed to update status.');
    }
  };

  return (
    <div className="container" style={{ padding: '3rem 1.5rem 5rem' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: '#FEF3C7', color: '#92400E', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.4rem' }}>
            <ShieldCheck size={14} /> Official Extension Dashboard
          </div>
          <h1 style={{ fontSize: '2.2rem', margin: 0 }}>Agricultural Officer Control Center</h1>
        </div>

        {/* Tab switchers */}
        <div style={{
          display: 'flex',
          backgroundColor: '#FFFFFF',
          padding: '0.35rem',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-color)',
          gap: '0.25rem'
        }}>
          <button
            onClick={() => setActiveTab('overview')}
            className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('advisory')}
            className={`tab-btn ${activeTab === 'advisory' ? 'active' : ''}`}
          >
            Broadcast Advisory
          </button>
          <button
            onClick={() => setActiveTab('farmers')}
            className={`tab-btn ${activeTab === 'farmers' ? 'active' : ''}`}
          >
            Farmers Directory
          </button>
          <button
            onClick={() => setActiveTab('mandi')}
            className={`tab-btn ${activeTab === 'mandi' ? 'active' : ''}`}
          >
            Update Mandi Rates
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.25rem',
        marginBottom: '2.5rem'
      }}>
        <div className="stat-card">
          <div style={{ width: '46px', height: '46px', borderRadius: '12px', backgroundColor: 'var(--forest-light)', color: 'var(--forest-green)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Users size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--earth-muted)', textTransform: 'uppercase' }}>Registered Farmers</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>{overview?.metrics?.total_farmers || 1}</div>
          </div>
        </div>

        <div className="stat-card">
          <div style={{ width: '46px', height: '46px', borderRadius: '12px', backgroundColor: '#FEF3C7', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Layers size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--earth-muted)', textTransform: 'uppercase' }}>Monitored Farm Land</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>{overview?.metrics?.total_monitored_acres || 5.0} Acres</div>
          </div>
        </div>

        <div className="stat-card">
          <div style={{ width: '46px', height: '46px', borderRadius: '12px', backgroundColor: '#E0F2FE', color: '#0284C7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShieldCheck size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--earth-muted)', textTransform: 'uppercase' }}>Extension Officers</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>{overview?.metrics?.total_officers || 1}</div>
          </div>
        </div>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '2rem' }}>
          <div className="card" style={{ padding: '1.75rem' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Recent Farmer Registrations</h3>
            <div className="table-container">
              <table className="agri-table">
                <thead>
                  <tr>
                    <th>Farmer Name</th>
                    <th>Email</th>
                    <th>State / District</th>
                    <th>Acreage</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {farmers.slice(0, 5).map((f) => (
                    <tr key={f.id}>
                      <td style={{ fontWeight: 600 }}>{f.first_name || f.username} {f.last_name}</td>
                      <td style={{ fontSize: '0.85rem' }}>{f.email}</td>
                      <td>{f.farmer_profile?.district || 'Pune'}, {f.farmer_profile?.state || 'MH'}</td>
                      <td>{f.farmer_profile?.total_land_acres || '3.5'} ac</td>
                      <td>
                        <span className={`badge ${f.is_active ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: '0.7rem' }}>
                          {f.is_active ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Officer Quick Actions</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--earth-muted)', margin: 0 }}>
              Broadcast urgent notifications, update wholesale mandi commodity prices, or verify local farming records.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button onClick={() => setActiveTab('advisory')} className="btn btn-outline" style={{ justifyContent: 'flex-start' }}>
                <Send size={16} color="var(--forest-green)" /> Send Weather / Pest Warning
              </button>
              <button onClick={() => setActiveTab('mandi')} className="btn btn-outline" style={{ justifyContent: 'flex-start' }}>
                <TrendingUp size={16} color="var(--terracotta)" /> Post APMC Mandi Quotations
              </button>
              <button onClick={() => setActiveTab('farmers')} className="btn btn-outline" style={{ justifyContent: 'flex-start' }}>
                <Users size={16} color="#0284C7" /> Inspect Farmer Directory
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: BROADCAST ADVISORY */}
      {activeTab === 'advisory' && (
        <div className="card" style={{ padding: '2.5rem', maxWidth: '800px', margin: '0 auto' }}>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '0.4rem' }}>Broadcast Agricultural Warning / Advisory</h3>
          <p style={{ color: 'var(--earth-muted)', fontSize: '0.9rem', marginBottom: '1.75rem' }}>
            Alert farmers in your jurisdiction regarding extreme weather, pest infestations, or sowing windows.
          </p>

          <form onSubmit={handleBroadcastAdvisory} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label className="form-label">Advisory Headline / Title *</label>
              <input
                type="text"
                required
                value={advisoryForm.title}
                onChange={(e) => setAdvisoryForm({ ...advisoryForm, title: e.target.value })}
                placeholder="e.g. Unseasonal Hailstorm Warning in Marathwada"
                className="form-control"
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
              <div>
                <label className="form-label">Advisory Type</label>
                <select
                  value={advisoryForm.advisory_type}
                  onChange={(e) => setAdvisoryForm({ ...advisoryForm, advisory_type: e.target.value })}
                  className="form-control"
                >
                  <option value="WEATHER">Weather Alert</option>
                  <option value="PEST_WARNING">Pest & Disease Outbreak</option>
                  <option value="IRRIGATION_ALERT">Irrigation Guidance</option>
                  <option value="GENERAL">General Cultivation Advisory</option>
                </select>
              </div>

              <div>
                <label className="form-label">Severity Level</label>
                <select
                  value={advisoryForm.severity}
                  onChange={(e) => setAdvisoryForm({ ...advisoryForm, severity: e.target.value })}
                  className="form-control"
                >
                  <option value="NORMAL">Info / Normal</option>
                  <option value="WARNING">Warning (Action Recommended)</option>
                  <option value="CRITICAL">Critical (Immediate Danger)</option>
                </select>
              </div>

              <div>
                <label className="form-label">Target State / UT</label>
                <select
                  value={advisoryForm.target_state}
                  onChange={(e) => {
                    const nextState = e.target.value;
                    setAdvisoryForm({
                      ...advisoryForm,
                      target_state: nextState,
                      target_district: nextState === 'All India' ? 'All Districts' : resolveDistrictForState(nextState, ''),
                    });
                  }}
                  className="form-select"
                >
                  <option value="All India">All India</option>
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Target District</label>
                {advisoryForm.target_state === 'All India' ? (
                  <input
                    type="text"
                    value={advisoryForm.target_district}
                    onChange={(e) => setAdvisoryForm({ ...advisoryForm, target_district: e.target.value })}
                    className="form-input"
                  />
                ) : (
                  <select
                    value={advisoryForm.target_district}
                    onChange={(e) => setAdvisoryForm({ ...advisoryForm, target_district: e.target.value })}
                    className="form-select"
                  >
                    {getDistrictsForState(advisoryForm.target_state).map((dist) => (
                      <option key={dist} value={dist}>{dist}</option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="form-label">Affected Crop(s)</label>
                <input
                  type="text"
                  value={advisoryForm.affected_crop}
                  onChange={(e) => setAdvisoryForm({ ...advisoryForm, affected_crop: e.target.value })}
                  placeholder="e.g. Wheat, Tomato, Cotton"
                  className="form-control"
                />
              </div>

              <div>
                <label className="form-label">Valid Until Date</label>
                <input
                  type="date"
                  value={advisoryForm.valid_until}
                  onChange={(e) => setAdvisoryForm({ ...advisoryForm, valid_until: e.target.value })}
                  className="form-control"
                />
              </div>
            </div>

            <div>
              <label className="form-label">Detailed Agronomic Description *</label>
              <textarea
                rows={3}
                required
                value={advisoryForm.description}
                onChange={(e) => setAdvisoryForm({ ...advisoryForm, description: e.target.value })}
                placeholder="Explain the weather pattern, pest lifecycle, or risk factors..."
                className="form-control"
              />
            </div>

            <div>
              <label className="form-label">Immediate Action Plan for Farmers *</label>
              <textarea
                rows={3}
                required
                value={advisoryForm.action_recommendation}
                onChange={(e) => setAdvisoryForm({ ...advisoryForm, action_recommendation: e.target.value })}
                placeholder="Step-by-step instructions: e.g. drain water, postpone nitrogen spraying, spray recommended fungicide..."
                className="form-control"
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ padding: '0.85rem', fontWeight: 800 }}>
              <Send size={18} /> Broadcast to Regional Farmers
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: FARMERS DIRECTORY */}
      {activeTab === 'farmers' && (
        <div className="card" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.4rem', margin: 0 }}>Registered Farmers Directory</h3>
            <div style={{ position: 'relative', width: '100%', maxWidth: '280px' }}>
              <input
                type="text"
                placeholder="Search by name, email, phone..."
                value={farmerSearch}
                onChange={(e) => setFarmerSearch(e.target.value)}
                className="form-control"
                style={{ paddingLeft: '2.4rem' }}
              />
              <Search size={16} color="var(--earth-muted)" style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)' }} />
            </div>
          </div>

          <div className="table-container">
            <table className="agri-table">
              <thead>
                <tr>
                  <th>Farmer</th>
                  <th>Contact Info</th>
                  <th>Location</th>
                  <th>Farm Size</th>
                  <th>Soil & Irrigation</th>
                  <th>Joined Date</th>
                  <th>Account Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {farmers.map((f) => (
                  <tr key={f.id}>
                    <td style={{ fontWeight: 700 }}>{f.first_name || f.username} {f.last_name}</td>
                    <td style={{ fontSize: '0.85rem' }}>
                      <div>{f.email}</div>
                      <div style={{ color: 'var(--earth-muted)' }}>{f.phone_number || 'No phone'}</div>
                    </td>
                    <td>{f.farmer_profile?.district || 'Pune'}, {f.farmer_profile?.state || 'MH'}</td>
                    <td>{f.farmer_profile?.total_land_acres || '3.5'} Acres</td>
                    <td style={{ fontSize: '0.85rem' }}>
                      <div>{f.farmer_profile?.soil_type}</div>
                      <div style={{ color: 'var(--earth-muted)' }}>{f.farmer_profile?.primary_water_source}</div>
                    </td>
                    <td style={{ fontSize: '0.82rem' }}>{new Date(f.date_joined).toLocaleDateString()}</td>
                    <td>
                      <span className={`badge ${f.is_active ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: '0.72rem' }}>
                        {f.is_active ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => handleToggleFarmer(f.id, f.is_active)}
                        className={`btn btn-sm ${f.is_active ? 'btn-outline' : 'btn-primary'}`}
                        style={{ fontSize: '0.75rem' }}
                      >
                        {f.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: UPDATE MANDI RATES */}
      {activeTab === 'mandi' && (
        <div className="card" style={{ padding: '2.5rem', maxWidth: '750px', margin: '0 auto' }}>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '0.4rem' }}>Publish Daily APMC Mandi Quotations</h3>
          <p style={{ color: 'var(--earth-muted)', fontSize: '0.9rem', marginBottom: '1.75rem' }}>
            Update wholesale commodity price records visible to farmers across the state.
          </p>

          <form onSubmit={handleAddMandiPrice} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
              <div>
                <label className="form-label">Commodity Name *</label>
                <input
                  type="text"
                  required
                  value={mandiForm.commodity}
                  onChange={(e) => setMandiForm({ ...mandiForm, commodity: e.target.value })}
                  placeholder="e.g. Wheat, Cotton, Soybean, Onion"
                  className="form-control"
                />
              </div>

              <div>
                <label className="form-label">Variety</label>
                <input
                  type="text"
                  value={mandiForm.variety}
                  onChange={(e) => setMandiForm({ ...mandiForm, variety: e.target.value })}
                  placeholder="e.g. Sharbati, Desi, Red"
                  className="form-control"
                />
              </div>

              <div>
                <label className="form-label">State / UT *</label>
                <select
                  required
                  value={mandiForm.state}
                  onChange={(e) => {
                    const nextState = e.target.value;
                    setMandiForm({
                      ...mandiForm,
                      state: nextState,
                      district: resolveDistrictForState(nextState, ''),
                    });
                  }}
                  className="form-select"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">District *</label>
                <select
                  required
                  value={mandiForm.district}
                  onChange={(e) => setMandiForm({ ...mandiForm, district: e.target.value })}
                  className="form-select"
                >
                  {getDistrictsForState(mandiForm.state).map((dist) => (
                    <option key={dist} value={dist}>{dist}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">APMC Market Yard Name *</label>
                <input
                  type="text"
                  required
                  value={mandiForm.market_center}
                  onChange={(e) => setMandiForm({ ...mandiForm, market_center: e.target.value })}
                  placeholder="e.g. Lasalgaon Mandi"
                  className="form-control"
                />
              </div>

              <div>
                <label className="form-label">Quotation Date</label>
                <input
                  type="date"
                  value={mandiForm.price_date}
                  onChange={(e) => setMandiForm({ ...mandiForm, price_date: e.target.value })}
                  className="form-control"
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
              <div>
                <label className="form-label">Min Price (₹/Quintal) *</label>
                <input
                  type="number"
                  step="10"
                  required
                  value={mandiForm.min_price}
                  onChange={(e) => setMandiForm({ ...mandiForm, min_price: e.target.value })}
                  className="form-control"
                />
              </div>

              <div>
                <label className="form-label">Max Price (₹/Quintal) *</label>
                <input
                  type="number"
                  step="10"
                  required
                  value={mandiForm.max_price}
                  onChange={(e) => setMandiForm({ ...mandiForm, max_price: e.target.value })}
                  className="form-control"
                />
              </div>

              <div>
                <label className="form-label">Modal / Avg (₹/Quintal) *</label>
                <input
                  type="number"
                  step="10"
                  required
                  value={mandiForm.modal_price}
                  onChange={(e) => setMandiForm({ ...mandiForm, modal_price: e.target.value })}
                  className="form-control"
                />
              </div>

              <div>
                <label className="form-label">Trend Change %</label>
                <input
                  type="number"
                  step="0.1"
                  value={mandiForm.trend_change_percent}
                  onChange={(e) => setMandiForm({ ...mandiForm, trend_change_percent: e.target.value })}
                  placeholder="e.g. +1.5 or -0.8"
                  className="form-control"
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ padding: '0.85rem', fontWeight: 800, marginTop: '0.5rem' }}>
              <Plus size={18} /> Publish Price Record
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
