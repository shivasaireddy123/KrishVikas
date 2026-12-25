import React, { useState, useEffect } from 'react';
import { fertilizersAPI, cropsAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  FlaskConical,
  Calculator,
  Search,
  Filter,
  ShieldCheck,
  AlertTriangle,
  Clock,
  Layers,
  CheckCircle2,
  Package
} from 'lucide-react';

const FertilizerGuide = () => {
  const [activeTab, setActiveTab] = useState('calculator'); // 'calculator' | 'directory'
  const [calcForm, setCalcForm] = useState({
    crop_name: 'Wheat',
    acres: '3.0'
  });
  const [calcResult, setCalcResult] = useState(null);
  const [calcLoading, setCalcLoading] = useState(false);

  // Directory state
  const [products, setProducts] = useState([]);
  const [productLoading, setProductLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [toxicity, setToxicity] = useState('');

  const { success, error: toastError } = useToast();

  const handleCalculate = async (e) => {
    if (e) e.preventDefault();
    setCalcLoading(true);
    try {
      const res = await fertilizersAPI.calculateNPK({
        crop_name: calcForm.crop_name,
        acres: calcForm.acres
      });
      setCalcResult(res.data);
      success('NPK fertilization schedule calculated successfully!');
    } catch (err) {
      toastError('Failed to calculate dosage.');
    } finally {
      setCalcLoading(false);
    }
  };

  const fetchProducts = async () => {
    setProductLoading(true);
    try {
      const res = await fertilizersAPI.getProducts({ search, category, toxicity });
      setProducts(res.data?.results || res.data || []);
    } catch (err) {
      console.error("Products load error:", err);
    } finally {
      setProductLoading(false);
    }
  };

  useEffect(() => {
    handleCalculate();
  }, []);

  useEffect(() => {
    if (activeTab === 'directory') {
      fetchProducts();
    }
  }, [activeTab, category, toxicity]);

  return (
    <div className="container" style={{ padding: '3.5rem 1.5rem 5rem' }}>
      {/* Header & Tabs */}
      <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 2.5rem auto' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: '#EDE9FE', color: '#7C3AED', padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.5rem', textTransform: 'uppercase' }}>
          <FlaskConical size={15} /> Plant Nutrition & Protection
        </div>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Fertilizers & Crop Chemicals</h1>
        <p style={{ color: 'var(--earth-muted)', fontSize: '1rem', lineHeight: 1.6 }}>
          Calculate scientific NPK nutritional dosages and browse safety standards for approved agricultural chemicals.
        </p>

        {/* View Switcher */}
        <div style={{
          display: 'inline-flex',
          backgroundColor: '#FFFFFF',
          padding: '0.35rem',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-color)',
          marginTop: '1.5rem',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <button
            onClick={() => setActiveTab('calculator')}
            className={`tab-btn ${activeTab === 'calculator' ? 'active' : ''}`}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <Calculator size={16} /> NPK Dosage Calculator
          </button>
          <button
            onClick={() => setActiveTab('directory')}
            className={`tab-btn ${activeTab === 'directory' ? 'active' : ''}`}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <Package size={16} /> Fertilizer & Chemical Directory
          </button>
        </div>
      </div>

      {/* VIEW 1: NPK CALCULATOR */}
      {activeTab === 'calculator' && (
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          {/* Input Card */}
          <div className="card" style={{ padding: '2rem', marginBottom: '2.5rem' }}>
            <h3 style={{ fontSize: '1.35rem', marginBottom: '1.25rem' }}>Enter Your Crop & Farm Area</h3>
            <form onSubmit={handleCalculate} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem', alignItems: 'flex-end' }}>
              <div>
                <label className="form-label">Crop Name *</label>
                <select
                  value={calcForm.crop_name}
                  onChange={(e) => setCalcForm({ ...calcForm, crop_name: e.target.value })}
                  className="form-control"
                >
                  <option value="Wheat">Wheat</option>
                  <option value="Paddy / Rice">Paddy / Rice</option>
                  <option value="Cotton">Cotton</option>
                  <option value="Tomato">Tomato</option>
                  <option value="Maize">Maize / Corn</option>
                  <option value="Potato">Potato</option>
                  <option value="Soybean">Soybean</option>
                  <option value="Mustard">Mustard</option>
                  <option value="Chili">Chili</option>
                  <option value="Sugarcane">Sugarcane</option>
                </select>
              </div>

              <div>
                <label className="form-label">Total Cultivated Area (Acres) *</label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  required
                  value={calcForm.acres}
                  onChange={(e) => setCalcForm({ ...calcForm, acres: e.target.value })}
                  className="form-control"
                />
              </div>

              <div>
                <button
                  type="submit"
                  disabled={calcLoading}
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '0.75rem', fontWeight: 800 }}
                >
                  {calcLoading ? 'Computing...' : 'Calculate Commercial Bags'}
                </button>
              </div>
            </form>
          </div>

          {/* Results Output */}
          {calcResult && (
            <div>
              {/* Bags Summary Card */}
              <div style={{
                backgroundColor: '#1E3B27',
                color: '#FFFFFF',
                borderRadius: 'var(--radius-xl)',
                padding: '2.25rem',
                marginBottom: '2rem',
                boxShadow: 'var(--shadow-xl)'
              }}>
                <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
                  <div style={{ fontSize: '0.8rem', color: '#A3E635', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Commercial Bag Requirements for {calcResult.farm_acres} Acres of {calcResult.crop_name}
                  </div>
                  <h2 style={{ color: '#FFFFFF', fontSize: '2rem', margin: '0.25rem 0 0 0' }}>
                    Total Fertilizer Requirements
                  </h2>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', textAlign: 'center' }}>
                  <div style={{ backgroundColor: 'rgba(255,255,255,0.08)', padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
                    <div style={{ fontSize: '0.82rem', color: '#CBD5E1', textTransform: 'uppercase', fontWeight: 700 }}>
                      Urea (46% N)
                    </div>
                    <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#FCD34D', margin: '0.25rem 0' }}>
                      {calcResult.commercial_fertilizers?.urea_50kg_bags}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#CBD5E1' }}>
                      Bags ({calcResult.commercial_fertilizers?.urea_total_kg} kg)
                    </div>
                  </div>

                  <div style={{ backgroundColor: 'rgba(255,255,255,0.08)', padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
                    <div style={{ fontSize: '0.82rem', color: '#CBD5E1', textTransform: 'uppercase', fontWeight: 700 }}>
                      DAP (18:46:0)
                    </div>
                    <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#FCD34D', margin: '0.25rem 0' }}>
                      {calcResult.commercial_fertilizers?.dap_50kg_bags}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#CBD5E1' }}>
                      Bags ({calcResult.commercial_fertilizers?.dap_total_kg} kg)
                    </div>
                  </div>

                  <div style={{ backgroundColor: 'rgba(255,255,255,0.08)', padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
                    <div style={{ fontSize: '0.82rem', color: '#CBD5E1', textTransform: 'uppercase', fontWeight: 700 }}>
                      MOP (60% K2O)
                    </div>
                    <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#FCD34D', margin: '0.25rem 0' }}>
                      {calcResult.commercial_fertilizers?.mop_50kg_bags}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#CBD5E1' }}>
                      Bags ({calcResult.commercial_fertilizers?.mop_total_kg} kg)
                    </div>
                  </div>
                </div>
              </div>

              {/* Split Schedule Table */}
              <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1.4rem', marginBottom: '0.4rem' }}>Application Split Schedule</h3>
                <p style={{ color: 'var(--earth-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                  Split applications avoid nitrogen leaching and match crop nutrient uptake curves.
                </p>

                <div className="table-container">
                  <table className="agri-table">
                    <thead>
                      <tr>
                        <th>Phase & Timing</th>
                        <th>DAP</th>
                        <th>MOP</th>
                        <th>Urea</th>
                        <th>Method & Instructions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {calcResult.split_schedule?.map((item, idx) => (
                        <tr key={idx}>
                          <td style={{ fontWeight: 700 }}>
                            <div>{item.phase}</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--forest-green)' }}>{item.timing}</div>
                          </td>
                          <td>{item.dap_bags > 0 ? `${item.dap_bags} Bags (${item.dap_kg} kg)` : '—'}</td>
                          <td>{item.mop_bags > 0 ? `${item.mop_bags} Bags (${item.mop_kg} kg)` : '—'}</td>
                          <td><strong>{item.urea_bags > 0 ? `${item.urea_bags} Bags (${item.urea_kg} kg)` : '—'}</strong></td>
                          <td style={{ fontSize: '0.85rem', maxWidth: '300px' }}>{item.instructions}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Micronutrients */}
              <div className="card" style={{ padding: '1.75rem', backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0' }}>
                <h4 style={{ fontSize: '1.15rem', color: 'var(--forest-green)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <ShieldCheck size={18} /> Essential Micronutrient Recommendations
                </h4>
                <ul style={{ margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.9rem', color: '#14532D' }}>
                  {calcResult.micronutrient_recommendations?.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: PRODUCT DIRECTORY */}
      {activeTab === 'directory' && (
        <div>
          {/* Filters */}
          <div style={{
            backgroundColor: '#FFFFFF',
            padding: '1.5rem',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-sm)',
            marginBottom: '2rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1rem',
            alignItems: 'center'
          }}>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 700, display: 'block', marginBottom: '0.3rem' }}>Search Product</label>
              <input
                type="text"
                placeholder="Product name or keyword..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onBlur={fetchProducts}
                className="form-control"
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 700, display: 'block', marginBottom: '0.3rem' }}>Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="form-control">
                <option value="">All Categories</option>
                <option value="CHEMICAL_NPK">Chemical NPK Complexes</option>
                <option value="BIO_FERTILIZER">Bio-Fertilizer / Microbials</option>
                <option value="FUNGICIDE">Fungicide</option>
                <option value="PESTICIDE">Pesticide / Insecticide</option>
                <option value="HERBICIDE">Herbicide</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 700, display: 'block', marginBottom: '0.3rem' }}>Toxicity Classification</label>
              <select value={toxicity} onChange={(e) => setToxicity(e.target.value)} className="form-control">
                <option value="">All Toxicity Levels</option>
                <option value="GREEN">Green (Slightly Toxic / Safe)</option>
                <option value="BLUE">Blue (Moderately Toxic)</option>
                <option value="YELLOW">Yellow (Highly Toxic / Danger)</option>
                <option value="RED">Red (Extremely Toxic / Poison)</option>
              </select>
            </div>
          </div>

          {/* Cards Grid */}
          {productLoading ? (
            <div style={{ textAlign: 'center', padding: '4rem 0' }}>
              <p style={{ color: 'var(--earth-muted)' }}>Loading products...</p>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
              gap: '1.75rem'
            }}>
              {products.map((p) => {
                let toxBg = '#ECFDF5';
                let toxCol = '#047857';
                if (p.toxicity_level === 'YELLOW') {
                  toxBg = '#FEF3C7';
                  toxCol = '#B45309';
                } else if (p.toxicity_level === 'RED') {
                  toxBg = '#FEE2E2';
                  toxCol = '#B91C1C';
                } else if (p.toxicity_level === 'BLUE') {
                  toxBg = '#E0F2FE';
                  toxCol = '#0369A1';
                }

                return (
                  <div key={p.id} className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span className="badge badge-primary" style={{ fontSize: '0.72rem' }}>
                        {p.category_display || p.category}
                      </span>
                      <span style={{
                        backgroundColor: toxBg,
                        color: toxCol,
                        fontSize: '0.7rem',
                        padding: '0.2rem 0.55rem',
                        borderRadius: '4px',
                        fontWeight: 800
                      }}>
                        {p.toxicity_level}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.25rem', margin: 0 }}>{p.name}</h3>
                    {p.npk_ratio !== 'N/A' && (
                      <div style={{ fontSize: '0.85rem', color: 'var(--forest-green)', fontWeight: 700 }}>
                        NPK Ratio: {p.npk_ratio}
                      </div>
                    )}

                    <p style={{ fontSize: '0.88rem', color: 'var(--earth-dark)', lineHeight: 1.5, margin: 0 }}>
                      {p.description}
                    </p>

                    <div style={{
                      backgroundColor: 'var(--bg-muted)',
                      padding: '0.85rem',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.82rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.35rem',
                      marginTop: 'auto'
                    }}>
                      <div><strong>Standard Dosage:</strong> {p.standard_dosage}</div>
                      <div><strong>Application:</strong> {p.application_method_display || p.application_method}</div>
                      <div><strong>Withholding Period:</strong> {p.withholding_period_days} days before harvest</div>
                    </div>

                    <div style={{ fontSize: '0.78rem', color: 'var(--earth-muted)', borderTop: '1px solid var(--border-color)', paddingTop: '0.65rem' }}>
                      <strong>Precautions:</strong> {p.safety_precautions}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FertilizerGuide;
