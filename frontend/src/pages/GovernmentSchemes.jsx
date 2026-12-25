import React, { useState, useEffect } from 'react';
import { schemesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { INDIAN_STATES, resolveStateName } from '../data/indiaLocations';
import {
  Landmark,
  Search,
  CheckCircle2,
  FileText,
  ExternalLink,
  PhoneCall,
  ShieldCheck,
  ChevronRight,
  Filter,
  Sparkles,
  X
} from 'lucide-react';

const GovernmentSchemes = () => {
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [selectedScheme, setSelectedScheme] = useState(null);

  // Eligibility Checker state
  const { user } = useAuth();
  const profile = user?.farmer_profile;
  const [eligibilityModalOpen, setEligibilityModalOpen] = useState(false);
  const [eligibilityForm, setEligibilityForm] = useState({
    land_acres: profile?.total_land_acres || '3.5',
    state: resolveStateName(profile?.state || 'Maharashtra'),
    category: ''
  });
  const [eligibilityResults, setEligibilityResults] = useState(null);
  const [checkingEligibility, setCheckingEligibility] = useState(false);

  const { success, error: toastError } = useToast();

  const fetchSchemes = async () => {
    setLoading(true);
    try {
      const res = await schemesAPI.getSchemes({ search, category });
      setSchemes(res.data?.results || res.data || []);
    } catch (err) {
      console.error("Schemes load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchemes();
  }, [category]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchSchemes();
  };

  const handleCheckEligibility = async (e) => {
    e.preventDefault();
    setCheckingEligibility(true);
    try {
      const res = await schemesAPI.checkEligibility(eligibilityForm);
      setEligibilityResults(res.data);
      success(`Found ${res.data.eligible_count} schemes you qualify for!`);
    } catch (err) {
      toastError('Eligibility evaluation failed.');
    } finally {
      setCheckingEligibility(false);
    }
  };

  return (
    <div className="container" style={{ padding: '3.5rem 1.5rem 5rem' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', maxWidth: '750px', margin: '0 auto 2.5rem auto' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: '#E0F2FE', color: '#0284C7', padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.5rem', textTransform: 'uppercase' }}>
          <Landmark size={15} /> Direct Benefit & Government Subsidies
        </div>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Government Agricultural Schemes</h1>
        <p style={{ color: 'var(--earth-muted)', fontSize: '1rem', lineHeight: 1.6 }}>
          Explore central and state agricultural welfare schemes, crop insurance policies, machinery subsidies, and evaluate your eligibility with our automated checker.
        </p>

        <button
          onClick={() => { setEligibilityModalOpen(true); setEligibilityResults(null); }}
          className="btn btn-primary"
          style={{ marginTop: '1.25rem', padding: '0.75rem 1.75rem', fontWeight: 800 }}
        >
          <Sparkles size={18} /> Check My Scheme Eligibility
        </button>
      </div>

      {/* Filter and Search */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-xl)',
        padding: '1.5rem',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow-sm)',
        marginBottom: '2.5rem',
        display: 'flex',
        gap: '1rem',
        flexWrap: 'wrap',
        alignItems: 'center'
      }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.75rem', flex: '1 1 240px', minWidth: 'min(100%, 240px)', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <input
              type="text"
              placeholder="Search by scheme title, code, benefit keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-control"
              style={{ paddingLeft: '2.5rem' }}
            />
            <Search size={18} color="var(--earth-muted)" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
          </div>
          <button type="submit" className="btn btn-primary">Search</button>
        </form>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="form-control"
          style={{ flex: '1 1 180px', maxWidth: '260px' }}
        >
          <option value="">All Categories</option>
          <option value="DIRECT_BENEFIT">Income Support (DBT)</option>
          <option value="INSURANCE">Crop Insurance (PMFBY)</option>
          <option value="CREDIT_LOAN">Kisan Credit & Loans</option>
          <option value="SUBSIDY_MACHINERY">Tractor & Drone Subsidy</option>
          <option value="IRRIGATION">Micro-Irrigation (Drip)</option>
          <option value="ORGANIC_FARMING">Organic & Soil Health</option>
        </select>
      </div>

      {/* Schemes Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 0' }}>
          <p style={{ color: 'var(--earth-muted)' }}>Loading government schemes...</p>
        </div>
      ) : schemes.length > 0 ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
          gap: '2rem'
        }}>
          {schemes.map((s) => (
            <div key={s.id} className="card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span className="badge badge-primary" style={{ fontSize: '0.75rem' }}>
                  {s.code}
                </span>
                <span style={{ fontSize: '0.78rem', color: 'var(--earth-muted)', fontWeight: 600 }}>
                  {s.sponsoring_agency}
                </span>
              </div>

              <h3 style={{ fontSize: '1.3rem', margin: 0 }}>{s.title}</h3>

              <div style={{
                backgroundColor: 'var(--bg-muted)',
                padding: '1rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.88rem',
                color: 'var(--earth-dark)',
                lineHeight: 1.5
              }}>
                <strong style={{ color: 'var(--forest-green)', display: 'block', marginBottom: '0.25rem' }}>Financial Benefit:</strong>
                {s.financial_benefit}
              </div>

              <div style={{ fontSize: '0.85rem', color: 'var(--earth-muted)' }}>
                <strong>Eligibility:</strong> {s.eligibility_summary}
              </div>

              <div style={{
                marginTop: 'auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingTop: '1rem',
                borderTop: '1px solid var(--border-color)'
              }}>
                <button
                  onClick={() => setSelectedScheme(s)}
                  className="btn btn-outline"
                  style={{ padding: '0.45rem 1rem', fontSize: '0.85rem' }}
                >
                  View Application Details
                </button>
                <a
                  href={s.official_portal_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--forest-green)', fontWeight: 700, fontSize: '0.85rem' }}
                >
                  <span>Portal</span>
                  <ExternalLink size={15} />
                </a>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '4rem 1.5rem', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)' }}>
          <h3>No Schemes Found</h3>
          <p style={{ color: 'var(--earth-muted)' }}>Try resetting your category or search term.</p>
        </div>
      )}

      {/* Scheme Detail Modal */}
      {selectedScheme && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2000,
          padding: '1.5rem'
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            padding: '2.5rem',
            maxWidth: '650px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: 'var(--shadow-xl)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
              <div>
                <span className="badge badge-primary">{selectedScheme.code}</span>
                <h2 style={{ fontSize: '1.6rem', marginTop: '0.35rem', marginBottom: '0.2rem' }}>{selectedScheme.title}</h2>
                <div style={{ fontSize: '0.85rem', color: 'var(--earth-muted)' }}>
                  Sponsoring Body: {selectedScheme.agency_display || selectedScheme.sponsoring_agency} • Scope: {selectedScheme.state}
                </div>
              </div>
              <button
                onClick={() => setSelectedScheme(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.3rem' }}
              >
                <X size={22} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', fontSize: '0.92rem' }}>
              <div style={{ backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                <strong style={{ color: '#047857', display: 'block', marginBottom: '0.3rem' }}>Assistance & Financial Benefit:</strong>
                <div style={{ lineHeight: 1.5, color: '#065F46' }}>{selectedScheme.financial_benefit}</div>
              </div>

              <div>
                <strong style={{ display: 'block', marginBottom: '0.3rem' }}>Eligibility Criteria:</strong>
                <p style={{ color: 'var(--earth-muted)', margin: 0, lineHeight: 1.5 }}>{selectedScheme.eligibility_summary}</p>
              </div>

              <div>
                <strong style={{ display: 'block', marginBottom: '0.3rem' }}>Required Documents Checklist:</strong>
                <div style={{ backgroundColor: 'var(--bg-muted)', padding: '1rem', borderRadius: 'var(--radius-md)', whiteSpace: 'pre-line', lineHeight: 1.6 }}>
                  {selectedScheme.required_documents}
                </div>
              </div>

              <div>
                <strong style={{ display: 'block', marginBottom: '0.3rem' }}>How to Apply:</strong>
                <p style={{ color: 'var(--earth-muted)', margin: 0, lineHeight: 1.5 }}>{selectedScheme.application_process}</p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', backgroundColor: '#FEF3C7', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', color: '#92400E' }}>
                <PhoneCall size={18} />
                <span>Helpline: <strong>{selectedScheme.helpline_number}</strong></span>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                <button onClick={() => setSelectedScheme(null)} className="btn btn-outline" style={{ flex: 1 }}>
                  Close
                </button>
                <a
                  href={selectedScheme.official_portal_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                  style={{ flex: 1, textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
                >
                  <span>Apply on Official Portal</span>
                  <ExternalLink size={16} />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Eligibility Assessment Modal */}
      {eligibilityModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2000,
          padding: '1.5rem'
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            padding: '2.5rem',
            maxWidth: '620px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: 'var(--shadow-xl)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
              <div>
                <h2 style={{ fontSize: '1.6rem', margin: '0 0 0.2rem 0' }}>Interactive Eligibility Checker</h2>
                <p style={{ color: 'var(--earth-muted)', fontSize: '0.88rem', margin: 0 }}>
                  Enter your farm details to instantly discover matching schemes & subsidies.
                </p>
              </div>
              <button onClick={() => setEligibilityModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleCheckEligibility} className="form-grid-2" style={{ marginBottom: '1.5rem' }}>
              <div>
                <label className="form-label">Total Land Holding (Acres) *</label>
                <input
                  type="number"
                  step="0.5"
                  required
                  value={eligibilityForm.land_acres}
                  onChange={(e) => setEligibilityForm({ ...eligibilityForm, land_acres: e.target.value })}
                  className="form-control"
                />
              </div>

              <div>
                <label className="form-label">Farmer State *</label>
                <select
                  value={eligibilityForm.state}
                  onChange={(e) => setEligibilityForm({ ...eligibilityForm, state: e.target.value })}
                  className="form-select"
                >
                  <option value="All India">All India</option>
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div className="span-2-desktop">
                <button type="submit" disabled={checkingEligibility} className="btn btn-primary" style={{ width: '100%', padding: '0.75rem', fontWeight: 800 }}>
                  {checkingEligibility ? 'Evaluating Eligibility...' : 'Find Eligible Schemes'}
                </button>
              </div>
            </form>

            {/* Results Display */}
            {eligibilityResults && (
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
                <h4 style={{ fontSize: '1.1rem', marginBottom: '0.75rem', color: 'var(--forest-green)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={18} /> You Qualify for {eligibilityResults.eligible_count} Government Schemes:
                </h4>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {eligibilityResults.eligible_schemes?.map((item, idx) => (
                    <div key={idx} style={{
                      backgroundColor: 'var(--bg-muted)',
                      padding: '1rem',
                      borderRadius: 'var(--radius-md)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.35rem'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong style={{ fontSize: '0.95rem' }}>{item.scheme.title}</strong>
                        <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>Qualified</span>
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--earth-muted)' }}>
                        {item.scheme.financial_benefit}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--forest-green)', fontWeight: 600 }}>
                        Reason: {item.eligibility_reasons?.[0]}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default GovernmentSchemes;
