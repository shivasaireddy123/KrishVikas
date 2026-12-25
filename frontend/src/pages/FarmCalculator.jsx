import React, { useState, useEffect } from 'react';
import { calculatorAPI, cropsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  Calculator,
  Save,
  Trash2,
  TrendingUp,
  DollarSign,
  PieChart,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  Printer
} from 'lucide-react';

const FarmCalculator = () => {
  const { user, isAuthenticated } = useAuth();
  const profile = user?.farmer_profile;

  const [form, setForm] = useState({
    crop_name: 'Wheat',
    season: 'Rabi 2026-27',
    land_acres: profile?.total_land_acres || '3.0',
    seed_cost: '4500',
    land_prep_cost: '6000',
    fertilizer_cost: '7200',
    pesticide_cost: '2400',
    irrigation_cost: '3500',
    labor_cost: '11000',
    machinery_cost: '7500',
    transport_cost: '3000',
    other_cost: '1500',
    expected_yield_quintals: '60',
    market_price_per_quintal: '2450',
    subsidies_received: '2000',
    notes: 'Seasonal crop budget plan'
  });

  const [calcResult, setCalcResult] = useState(null);
  const [computing, setComputing] = useState(false);
  const [savedBudgets, setSavedBudgets] = useState([]);
  const [savingBudget, setSavingBudget] = useState(false);

  const { success, error: toastError } = useToast();

  const handleCompute = async () => {
    setComputing(true);
    try {
      const res = await calculatorAPI.computeBudget(form);
      setCalcResult(res.data);
    } catch (err) {
      console.error("Compute error:", err);
    } finally {
      setComputing(false);
    }
  };

  const loadSavedBudgets = async () => {
    if (isAuthenticated) {
      try {
        const res = await calculatorAPI.getSavedBudgets();
        setSavedBudgets(res.data?.results || res.data || []);
      } catch (err) {
        console.error("Failed to load budgets", err);
      }
    }
  };

  useEffect(() => {
    handleCompute();
    loadSavedBudgets();
  }, [isAuthenticated]);

  const handleChange = (e) => {
    const updated = { ...form, [e.target.name]: e.target.value };
    setForm(updated);
  };

  const handleRecalculate = (e) => {
    e.preventDefault();
    handleCompute();
  };

  const handleSaveBudget = async () => {
    if (!isAuthenticated) {
      toastError('Please log in to save seasonal farm budgets to your account.');
      return;
    }

    setSavingBudget(true);
    try {
      await calculatorAPI.saveBudget(form);
      success('Seasonal farm budget saved to your account!');
      loadSavedBudgets();
    } catch (err) {
      toastError('Failed to save budget.');
    } finally {
      setSavingBudget(false);
    }
  };

  const handleDeleteSavedBudget = async (id) => {
    if (!window.confirm('Delete this saved budget record?')) return;
    try {
      await calculatorAPI.deleteBudget(id);
      success('Budget record deleted.');
      loadSavedBudgets();
    } catch (err) {
      toastError('Failed to delete budget.');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="container" style={{ padding: '3.5rem 1.5rem 5rem' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 2.5rem auto' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: '#ECFDF5', color: '#059669', padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.5rem', textTransform: 'uppercase' }}>
          <Calculator size={15} /> Financial Planning & Farm Economics
        </div>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Farming Expense & Profit Calculator</h1>
        <p style={{ color: 'var(--earth-muted)', fontSize: '1rem', lineHeight: 1.6 }}>
          Itemize inputs, labor, and machinery costs against expected crop yields to estimate gross sales, net profit margins, and return on investment.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '2rem', alignItems: 'flex-start', marginBottom: '3.5rem' }}>
        {/* Left Column: Form Inputs */}
        <div className="card" style={{ padding: '2.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.35rem', margin: 0 }}>Budget Inputs</h3>
            <button type="button" onClick={handlePrint} className="btn btn-sm btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <Printer size={14} /> Print Plan
            </button>
          </div>

          <form onSubmit={handleRecalculate} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* General parameters */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem' }}>
              <div>
                <label className="form-label">Crop Name *</label>
                <input type="text" name="crop_name" value={form.crop_name} onChange={handleChange} className="form-control" />
              </div>
              <div>
                <label className="form-label">Season *</label>
                <input type="text" name="season" value={form.season} onChange={handleChange} className="form-control" />
              </div>
              <div>
                <label className="form-label">Land (Acres) *</label>
                <input type="number" step="0.5" min="0.1" name="land_acres" value={form.land_acres} onChange={handleChange} className="form-control" />
              </div>
            </div>

            {/* Expenses */}
            <div>
              <h4 style={{ fontSize: '1.05rem', color: 'var(--terracotta)', marginBottom: '0.85rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.35rem' }}>
                Itemized Production Costs (₹ INR)
              </h4>
              <div className="form-grid-2" style={{ gap: '0.85rem' }}>
                <div>
                  <label className="form-label">Seeds & Nursery</label>
                  <input type="number" name="seed_cost" value={form.seed_cost} onChange={handleChange} className="form-control" />
                </div>
                <div>
                  <label className="form-label">Land Preparation (Tilling)</label>
                  <input type="number" name="land_prep_cost" value={form.land_prep_cost} onChange={handleChange} className="form-control" />
                </div>
                <div>
                  <label className="form-label">Fertilizers & Manure</label>
                  <input type="number" name="fertilizer_cost" value={form.fertilizer_cost} onChange={handleChange} className="form-control" />
                </div>
                <div>
                  <label className="form-label">Pesticides & Spraying</label>
                  <input type="number" name="pesticide_cost" value={form.pesticide_cost} onChange={handleChange} className="form-control" />
                </div>
                <div>
                  <label className="form-label">Irrigation / Power / Fuel</label>
                  <input type="number" name="irrigation_cost" value={form.irrigation_cost} onChange={handleChange} className="form-control" />
                </div>
                <div>
                  <label className="form-label">Farm Labor (Weeding/Harvest)</label>
                  <input type="number" name="labor_cost" value={form.labor_cost} onChange={handleChange} className="form-control" />
                </div>
                <div>
                  <label className="form-label">Machinery & Combine Rental</label>
                  <input type="number" name="machinery_cost" value={form.machinery_cost} onChange={handleChange} className="form-control" />
                </div>
                <div>
                  <label className="form-label">Transport & Mandi Cess</label>
                  <input type="number" name="transport_cost" value={form.transport_cost} onChange={handleChange} className="form-control" />
                </div>
              </div>
            </div>

            {/* Expected Output & Revenue */}
            <div>
              <h4 style={{ fontSize: '1.05rem', color: 'var(--forest-green)', marginBottom: '0.85rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.35rem' }}>
                Expected Yield & Wholesale Price
              </h4>
              <div className="form-grid-3">
                <div>
                  <label className="form-label">Yield (Quintals)</label>
                  <input type="number" step="0.5" name="expected_yield_quintals" value={form.expected_yield_quintals} onChange={handleChange} className="form-control" />
                </div>
                <div>
                  <label className="form-label">Price (₹/Quintal)</label>
                  <input type="number" step="10" name="market_price_per_quintal" value={form.market_price_per_quintal} onChange={handleChange} className="form-control" />
                </div>
                <div>
                  <label className="form-label">Govt Subsidies (₹)</label>
                  <input type="number" name="subsidies_received" value={form.subsidies_received} onChange={handleChange} className="form-control" />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button type="submit" disabled={computing} className="btn btn-primary" style={{ flex: 1, padding: '0.8rem', fontWeight: 800 }}>
                {computing ? 'Calculating...' : 'Recalculate Profit Metrics'}
              </button>
              <button
                type="button"
                onClick={handleSaveBudget}
                disabled={savingBudget}
                className="btn btn-outline"
                style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <Save size={16} /> Save Plan
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Financial Results Summary */}
        {calcResult && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
            {/* Primary Metrics Card */}
            <div style={{
              backgroundColor: '#1E3B27',
              color: '#FFFFFF',
              borderRadius: 'var(--radius-xl)',
              padding: '2.25rem',
              boxShadow: 'var(--shadow-xl)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <span style={{ fontSize: '0.8rem', color: '#A3E635', fontWeight: 800, textTransform: 'uppercase' }}>
                  Financial Projection ({form.land_acres} Acres)
                </span>
                <span style={{
                  backgroundColor: calcResult.net_profit >= 0 ? '#059669' : '#DC2626',
                  color: '#FFF',
                  fontSize: '0.75rem',
                  padding: '0.2rem 0.65rem',
                  borderRadius: 'var(--radius-full)',
                  fontWeight: 800
                }}>
                  {calcResult.financial_health}
                </span>
              </div>

              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <div style={{ fontSize: '0.9rem', color: '#CBD5E1' }}>Estimated Net Profit</div>
                <div style={{
                  fontSize: '3.2rem',
                  fontWeight: 800,
                  color: calcResult.net_profit >= 0 ? '#4ADE80' : '#F87171',
                  margin: '0.25rem 0'
                }}>
                  ₹{Number(calcResult.net_profit).toLocaleString()}
                </div>
                <div style={{ fontSize: '1rem', color: '#FCD34D', fontWeight: 700 }}>
                  Return on Investment: {calcResult.roi_percentage}% ROI
                </div>
              </div>

              <div className="form-grid-2" style={{
                backgroundColor: 'rgba(255,255,255,0.08)',
                padding: '1.25rem',
                borderRadius: 'var(--radius-lg)',
                fontSize: '0.9rem'
              }}>
                <div>
                  <div style={{ color: '#CBD5E1', fontSize: '0.78rem' }}>Total Cost of Cultivation</div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#F87171' }}>
                    ₹{Number(calcResult.total_investment).toLocaleString()}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#CBD5E1', marginTop: '0.2rem' }}>
                    ₹{calcResult.cost_per_acre} per acre
                  </div>
                </div>

                <div>
                  <div style={{ color: '#CBD5E1', fontSize: '0.78rem' }}>Total Gross Revenue</div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#4ADE80' }}>
                    ₹{Number(calcResult.gross_revenue).toLocaleString()}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#CBD5E1', marginTop: '0.2rem' }}>
                    ₹{calcResult.profit_per_acre} profit / acre
                  </div>
                </div>
              </div>
            </div>

            {/* Cost Breakdown Visual Distribution */}
            <div className="card" style={{ padding: '1.75rem' }}>
              <h4 style={{ fontSize: '1.15rem', marginBottom: '1.25rem' }}>Cost Distribution Breakdown</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {calcResult.cost_breakdown?.filter((c) => c.amount > 0).map((c, i) => (
                  <div key={i}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                      <span style={{ fontWeight: 600 }}>{c.category}</span>
                      <span>₹{c.amount.toLocaleString()} ({c.percentage}%)</span>
                    </div>
                    <div style={{
                      height: '8px',
                      backgroundColor: 'var(--bg-muted)',
                      borderRadius: 'var(--radius-full)',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        height: '100%',
                        width: `${c.percentage}%`,
                        backgroundColor: 'var(--forest-green)',
                        borderRadius: 'var(--radius-full)'
                      }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Saved Seasonal Budgets History */}
      {isAuthenticated && savedBudgets.length > 0 && (
        <div style={{ marginTop: '2rem' }}>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '1.25rem' }}>Saved Seasonal Farm Budgets</h3>
          <div className="table-container">
            <table className="agri-table">
              <thead>
                <tr>
                  <th>Crop & Season</th>
                  <th>Area</th>
                  <th>Total Investment</th>
                  <th>Gross Revenue</th>
                  <th>Net Profit</th>
                  <th>ROI %</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {savedBudgets.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{b.crop_name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--earth-muted)' }}>{b.season}</div>
                    </td>
                    <td>{b.land_acres} Acres</td>
                    <td>₹{Number(b.total_cost).toLocaleString()}</td>
                    <td>₹{Number(b.gross_revenue).toLocaleString()}</td>
                    <td style={{ fontWeight: 800, color: b.net_profit >= 0 ? 'var(--forest-green)' : 'var(--error)' }}>
                      ₹{Number(b.net_profit).toLocaleString()}
                    </td>
                    <td>{b.roi_percentage}%</td>
                    <td>
                      <button
                        onClick={() => handleDeleteSavedBudget(b.id)}
                        className="btn btn-sm btn-outline"
                        style={{ color: 'var(--error)', borderColor: 'var(--error-bg)' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default FarmCalculator;
