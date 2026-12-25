import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { cropsAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  Sprout,
  Plus,
  Calendar,
  Clock,
  Layers,
  Droplets,
  FlaskConical,
  Bug,
  Trash2,
  CheckCircle2,
  Sparkles,
  ArrowRight
} from 'lucide-react';

const MyCrops = () => {
  const [myCrops, setMyCrops] = useState([]);
  const [cropsCatalog, setCropsCatalog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    crop_id: '',
    variety: '',
    acres_allocated: '2.0',
    sowing_date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  const { success, error: toastError } = useToast();

  const loadData = async () => {
    setLoading(true);
    try {
      const [myRes, catalogRes] = await Promise.all([
        cropsAPI.getMyCrops(),
        cropsAPI.getCrops()
      ]);
      const myItems = myRes.data?.results || myRes.data || [];
      const catalogItems = catalogRes.data?.results || catalogRes.data || [];
      setMyCrops(myItems);
      setCropsCatalog(catalogItems);
      if (catalogItems.length > 0 && !formData.crop_id) {
        setFormData((prev) => ({ ...prev, crop_id: catalogItems[0].id }));
      }
    } catch (err) {
      console.error("Failed to load standing crops", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddCrop = async (e) => {
    e.preventDefault();
    try {
      await cropsAPI.addMyCrop(formData);
      success('New standing crop added to your farm record!');
      setShowAddModal(false);
      setFormData({
        crop_id: cropsCatalog[0]?.id || '',
        variety: '',
        acres_allocated: '2.0',
        sowing_date: new Date().toISOString().split('T')[0],
        notes: ''
      });
      loadData();
    } catch (err) {
      toastError('Failed to add crop.');
    }
  };

  const handleDeleteCrop = async (id, name) => {
    if (!window.confirm(`Are you sure you want to remove ${name} from your standing crops?`)) return;
    try {
      await cropsAPI.deleteMyCrop(id);
      success('Crop removed from farm record.');
      loadData();
    } catch (err) {
      toastError('Failed to remove crop.');
    }
  };

  const handleMarkHarvested = async (crop) => {
    try {
      await cropsAPI.updateMyCrop(crop.id, {
        status: crop.status === 'ACTIVE' ? 'HARVESTED' : 'ACTIVE'
      });
      success(`Crop marked as ${crop.status === 'ACTIVE' ? 'Harvested' : 'Active'}.`);
      loadData();
    } catch (err) {
      toastError('Failed to update crop status.');
    }
  };

  return (
    <div className="container" style={{ padding: '3.5rem 1.5rem 5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1.5rem' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'var(--forest-light)', color: 'var(--forest-green)', padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.5rem', textTransform: 'uppercase' }}>
            <Sprout size={15} /> Farm Plot Manager
          </div>
          <h1 style={{ fontSize: '2.4rem', margin: 0 }}>My Active Standing Crops</h1>
          <p style={{ color: 'var(--earth-muted)', fontSize: '0.95rem', marginTop: '0.35rem' }}>
            Track days since sowing, monitor current growth milestones, and follow weekly nutrient advisories.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to="/recommendations" className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Sparkles size={16} color="var(--forest-green)" /> View Smart Advisory
          </Link>
          <button onClick={() => setShowAddModal(true)} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Plus size={18} /> Add Standing Crop
          </button>
        </div>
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
          <p style={{ color: 'var(--earth-muted)' }}>Loading your active crops...</p>
        </div>
      ) : myCrops.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {myCrops.map((item) => {
            const cropName = item.crop_details?.name || 'Crop';
            const stage = item.current_stage || {};

            return (
              <div key={item.id} className="card" style={{ padding: '2rem', borderLeft: item.status === 'ACTIVE' ? '5px solid var(--forest-green)' : '5px solid var(--earth-muted)' }}>
                {/* Top Title Bar */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <h2 style={{ fontSize: '1.6rem', margin: 0 }}>{cropName}</h2>
                      <span className={`badge ${item.status === 'ACTIVE' ? 'badge-primary' : 'badge-warning'}`} style={{ fontSize: '0.75rem' }}>
                        {item.status}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--earth-muted)', marginTop: '0.2rem' }}>
                      Variety: <strong>{item.variety || 'Standard'}</strong> • Allocated Area: <strong>{item.acres_allocated} Acres</strong>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={() => handleMarkHarvested(item)}
                      className="btn btn-sm btn-outline"
                      style={{ fontSize: '0.8rem' }}
                    >
                      <CheckCircle2 size={14} /> {item.status === 'ACTIVE' ? 'Mark Harvested' : 'Reactivate'}
                    </button>
                    <button
                      onClick={() => handleDeleteCrop(item.id, cropName)}
                      className="btn btn-sm btn-outline"
                      style={{ color: 'var(--error)', borderColor: 'var(--error-bg)', fontSize: '0.8rem' }}
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                </div>

                {/* Sowing Timeline Meta */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '1rem',
                  backgroundColor: 'var(--bg-muted)',
                  padding: '1rem 1.25rem',
                  borderRadius: 'var(--radius-lg)',
                  marginBottom: '1.5rem',
                  fontSize: '0.88rem'
                }}>
                  <div>
                    <span style={{ color: 'var(--earth-muted)', display: 'block', fontSize: '0.75rem', fontWeight: 700 }}>SOWING DATE</span>
                    <strong>{item.sowing_date}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--earth-muted)', display: 'block', fontSize: '0.75rem', fontWeight: 700 }}>DAYS IN FIELD</span>
                    <strong style={{ color: 'var(--forest-green)' }}>{item.days_since_sowing} Days Elapsed</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--earth-muted)', display: 'block', fontSize: '0.75rem', fontWeight: 700 }}>CURRENT GROWTH STAGE</span>
                    <strong style={{ color: 'var(--terracotta)' }}>{stage.display || 'Vegetative Stage'}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--earth-muted)', display: 'block', fontSize: '0.75rem', fontWeight: 700 }}>EXPECTED HARVEST</span>
                    <strong>{item.expected_harvest_date || 'In ~60 days'}</strong>
                  </div>
                </div>

                {/* Live Stage Guidance */}
                <h4 style={{ fontSize: '1.05rem', marginBottom: '0.75rem' }}>
                  Current Stage Agronomic Directives ({stage.display || 'Active'})
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                  <div style={{ backgroundColor: '#F0F9FF', border: '1px solid #BAE6FD', padding: '0.85rem', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 700, fontSize: '0.82rem', color: '#0369A1', marginBottom: '0.3rem' }}>
                      <Droplets size={15} /> Irrigation Action
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#0C4A6E', lineHeight: 1.4 }}>
                      {stage.water_guidance || 'Maintain optimal moisture; avoid water stress during active stage.'}
                    </div>
                  </div>

                  <div style={{ backgroundColor: '#FAF5FF', border: '1px solid #E9D5FF', padding: '0.85rem', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 700, fontSize: '0.82rem', color: '#7E22CE', marginBottom: '0.3rem' }}>
                      <FlaskConical size={15} /> Nutrient Schedule
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#581C87', lineHeight: 1.4 }}>
                      {stage.fertilizer_guidance || 'Follow balanced fertilizer split schedule.'}
                    </div>
                  </div>

                  <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', padding: '0.85rem', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 700, fontSize: '0.82rem', color: '#B91C1C', marginBottom: '0.3rem' }}>
                      <Bug size={15} /> Pest Surveillance
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#7F1D1D', lineHeight: 1.4 }}>
                      {stage.pest_watch || 'Scout for foliar symptoms and early pest emergence.'}
                    </div>
                  </div>
                </div>

                {item.notes && (
                  <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)', fontSize: '0.85rem', color: 'var(--earth-muted)' }}>
                    <strong>Farmer Notes:</strong> {item.notes}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '4rem 1.5rem', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-color)' }}>
          <Sprout size={52} color="var(--border-color)" style={{ margin: '0 auto 1rem auto' }} />
          <h2 style={{ fontSize: '1.6rem', marginBottom: '0.5rem' }}>No Standing Crops Recorded</h2>
          <p style={{ color: 'var(--earth-muted)', maxWidth: '500px', margin: '0 auto 1.5rem auto' }}>
            Add your current standing crops to unlock stage-by-stage farming guidance, harvest countdowns, and spray timings.
          </p>
          <button onClick={() => setShowAddModal(true)} className="btn btn-primary">
            <Plus size={18} /> Add Your First Standing Crop
          </button>
        </div>
      )}

      {/* Add Crop Modal */}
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
            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.35rem' }}>Add Active Standing Crop</h3>
            <p style={{ color: 'var(--earth-muted)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
              Log crop sowing date to activate automated growth stage tracking.
            </p>

            <form onSubmit={handleAddCrop} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label className="form-label">Select Crop Type *</label>
                <select
                  required
                  value={formData.crop_id}
                  onChange={(e) => setFormData({ ...formData, crop_id: e.target.value })}
                  className="form-control"
                >
                  {cropsCatalog.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.season})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Seed Variety Name</label>
                <input
                  type="text"
                  value={formData.variety}
                  onChange={(e) => setFormData({ ...formData, variety: e.target.value })}
                  placeholder="e.g. HD-2967, Sharbati, BT Cotton"
                  className="form-control"
                />
              </div>

              <div>
                <label className="form-label">Allocated Acreage *</label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  required
                  value={formData.acres_allocated}
                  onChange={(e) => setFormData({ ...formData, acres_allocated: e.target.value })}
                  className="form-control"
                />
              </div>

              <div>
                <label className="form-label">Date of Sowing / Transplanting *</label>
                <input
                  type="date"
                  required
                  value={formData.sowing_date}
                  onChange={(e) => setFormData({ ...formData, sowing_date: e.target.value })}
                  className="form-control"
                />
              </div>

              <div>
                <label className="form-label">Notes & Field Status</label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="e.g. Good basal emergence, weeded once..."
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
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                >
                  Save Standing Crop
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyCrops;
