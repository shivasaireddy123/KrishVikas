import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { cropsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  Sprout,
  ArrowLeft,
  Calendar,
  Droplets,
  Layers,
  Thermometer,
  Clock,
  FlaskConical,
  Bug,
  CheckCircle2,
  Plus,
  ShieldAlert
} from 'lucide-react';

const CropDetail = () => {
  const { id } = useParams();
  const [crop, setCrop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({
    variety: '',
    acres_allocated: '2.0',
    sowing_date: new Date().toISOString().split('T')[0],
    notes: ''
  });
  const [addingCrop, setAddingCrop] = useState(false);

  const { isAuthenticated, isFarmer } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await cropsAPI.getCropDetail(id);
        setCrop(res.data);
      } catch (err) {
        console.error("Failed to load crop detail", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  const handleAddToMyCrops = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toastError('Please log in to add crops to your farm dashboard.');
      navigate('/login');
      return;
    }

    setAddingCrop(true);
    try {
      await cropsAPI.addMyCrop({
        crop_id: crop.id,
        variety: addForm.variety || 'Standard Variety',
        acres_allocated: addForm.acres_allocated,
        sowing_date: addForm.sowing_date,
        notes: addForm.notes
      });
      success(`${crop.name} added to your active standing crops!`);
      setShowAddModal(false);
      navigate('/my-crops');
    } catch (err) {
      toastError('Failed to add crop to your record.');
    } finally {
      setAddingCrop(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '6rem 0' }}>
        <div style={{
          width: '40px',
          height: '40px',
          border: '3px solid var(--border-color)',
          borderTopColor: 'var(--forest-green)',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
          margin: '0 auto 1rem auto'
        }}></div>
        <p style={{ color: 'var(--earth-muted)' }}>Loading cultivation guide...</p>
      </div>
    );
  }

  if (!crop) {
    return (
      <div className="container" style={{ padding: '5rem 1.5rem', textAlign: 'center' }}>
        <h2>Crop Not Found</h2>
        <p style={{ color: 'var(--earth-muted)', margin: '1rem 0' }}>The requested crop guide could not be located.</p>
        <Link to="/crops" className="btn btn-primary">Return to Crops Guide</Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '3.5rem 1.5rem 5rem' }}>
      {/* Back button */}
      <Link to="/crops" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--earth-muted)', fontSize: '0.88rem', marginBottom: '1.5rem', fontWeight: 600 }}>
        <ArrowLeft size={16} /> Back to Crops Catalog
      </Link>

      {/* Hero Banner */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-xl)',
        padding: '2.5rem',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow-md)',
        marginBottom: '2.5rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '1.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem' }}>
              <span className="badge badge-primary">{crop.season_display || crop.season}</span>
              <span className="badge badge-warning">{crop.category_display || crop.category}</span>
            </div>
            <h1 style={{ fontSize: '2.5rem', margin: '0 0 0.25rem 0' }}>{crop.name}</h1>
            <div style={{ fontSize: '1rem', color: 'var(--earth-muted)', fontStyle: 'italic' }}>
              {crop.botanical_name}
            </div>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="btn btn-primary"
            style={{ padding: '0.75rem 1.6rem', fontSize: '0.95rem', fontWeight: 700 }}
          >
            <Plus size={18} /> Add to My Standing Crops
          </button>
        </div>

        <p style={{ fontSize: '1.05rem', lineHeight: 1.6, color: 'var(--earth-dark)', marginBottom: '2rem' }}>
          {crop.description}
        </p>

        {/* Agronomic specs grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1.25rem',
          backgroundColor: 'var(--bg-muted)',
          padding: '1.5rem',
          borderRadius: 'var(--radius-lg)'
        }}>
          <div>
            <span style={{ fontSize: '0.78rem', color: 'var(--earth-muted)', display: 'block', fontWeight: 700 }}>OPTIMAL TEMPERATURE</span>
            <strong style={{ fontSize: '1.1rem' }}>{crop.optimal_temp_min}°C - {crop.optimal_temp_max}°C</strong>
          </div>
          <div>
            <span style={{ fontSize: '0.78rem', color: 'var(--earth-muted)', display: 'block', fontWeight: 700 }}>CROP DURATION</span>
            <strong style={{ fontSize: '1.1rem' }}>{crop.duration_days} Days</strong>
          </div>
          <div>
            <span style={{ fontSize: '0.78rem', color: 'var(--earth-muted)', display: 'block', fontWeight: 700 }}>RECOMMENDED SEED RATE</span>
            <strong style={{ fontSize: '1.1rem' }}>{crop.seed_rate}</strong>
          </div>
          <div>
            <span style={{ fontSize: '0.78rem', color: 'var(--earth-muted)', display: 'block', fontWeight: 700 }}>LINE SPACING</span>
            <strong style={{ fontSize: '1.1rem' }}>{crop.spacing}</strong>
          </div>
          <div>
            <span style={{ fontSize: '0.78rem', color: 'var(--earth-muted)', display: 'block', fontWeight: 700 }}>AVERAGE YIELD EXPECTED</span>
            <strong style={{ fontSize: '1.1rem' }}>{crop.yield_per_acre_avg}</strong>
          </div>
        </div>
      </div>

      {/* Step-by-Step Cultivation Stages Timeline */}
      <div style={{ marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '1.85rem', marginBottom: '0.5rem' }}>Step-by-Step Cultivation Lifecycle</h2>
        <p style={{ color: 'var(--earth-muted)', marginBottom: '2rem', fontSize: '0.95rem' }}>
          Agronomic guidelines for each physiological growth milestone from sowing to harvest.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {crop.stages && crop.stages.length > 0 ? (
            crop.stages.map((stg, idx) => (
              <div key={stg.id || idx} className="card" style={{ padding: '1.75rem', borderLeft: '5px solid var(--forest-green)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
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
                      fontSize: '0.85rem'
                    }}>
                      {idx + 1}
                    </div>
                    <h3 style={{ fontSize: '1.3rem', margin: 0 }}>{stg.stage_display || stg.stage_name}</h3>
                  </div>
                  <span style={{
                    backgroundColor: 'var(--forest-light)',
                    color: 'var(--forest-green)',
                    padding: '0.3rem 0.75rem',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '0.82rem',
                    fontWeight: 700
                  }}>
                    Days {stg.day_start} - {stg.day_end}
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem', marginTop: '1rem' }}>
                  <div style={{ backgroundColor: 'var(--bg-muted)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, fontSize: '0.85rem', color: '#0284C7', marginBottom: '0.35rem' }}>
                      <Droplets size={16} /> Water & Irrigation Guidance
                    </div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--earth-dark)', lineHeight: 1.5 }}>
                      {stg.water_guidance}
                    </div>
                  </div>

                  <div style={{ backgroundColor: 'var(--bg-muted)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, fontSize: '0.85rem', color: '#7C3AED', marginBottom: '0.35rem' }}>
                      <FlaskConical size={16} /> Fertilizer & Nutrient Schedule
                    </div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--earth-dark)', lineHeight: 1.5 }}>
                      {stg.fertilizer_guidance}
                    </div>
                  </div>

                  <div style={{ backgroundColor: 'var(--bg-muted)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, fontSize: '0.85rem', color: '#DC2626', marginBottom: '0.35rem' }}>
                      <Bug size={16} /> Pest & Disease Watch
                    </div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--earth-dark)', lineHeight: 1.5 }}>
                      {stg.pest_watch}
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)', fontSize: '0.88rem' }}>
                  <strong>Key Intercultural Activities:</strong> {stg.key_activities}
                </div>
              </div>
            ))
          ) : (
            <p style={{ color: 'var(--earth-muted)' }}>Cultivation stages are being compiled for this crop.</p>
          )}
        </div>
      </div>

      {/* Add to Active Crops Modal */}
      {showAddModal && (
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
            maxWidth: '520px',
            width: '100%',
            boxShadow: 'var(--shadow-xl)'
          }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.35rem' }}>Add {crop.name} to My Standing Crops</h3>
            <p style={{ color: 'var(--earth-muted)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
              Log this crop in your personal farm record to receive stage-by-stage weekly alerts.
            </p>

            <form onSubmit={handleAddToMyCrops} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label className="form-label">Seed Variety Name</label>
                <input
                  type="text"
                  value={addForm.variety}
                  onChange={(e) => setAddForm({ ...addForm, variety: e.target.value })}
                  placeholder="e.g. HD-2967, Basmati 1121, Hybrid Red"
                  className="form-control"
                />
              </div>

              <div>
                <label className="form-label">Allocated Land Area (Acres) *</label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  required
                  value={addForm.acres_allocated}
                  onChange={(e) => setAddForm({ ...addForm, acres_allocated: e.target.value })}
                  className="form-control"
                />
              </div>

              <div>
                <label className="form-label">Sowing Date *</label>
                <input
                  type="date"
                  required
                  value={addForm.sowing_date}
                  onChange={(e) => setAddForm({ ...addForm, sowing_date: e.target.value })}
                  className="form-control"
                />
              </div>

              <div>
                <label className="form-label">Field Notes / Observations</label>
                <textarea
                  rows={2}
                  value={addForm.notes}
                  onChange={(e) => setAddForm({ ...addForm, notes: e.target.value })}
                  placeholder="e.g. Sown with tractor drill; good basal moisture..."
                  className="form-control"
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn btn-outline"
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingCrop}
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                >
                  {addingCrop ? 'Saving...' : 'Add to My Crops'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CropDetail;
