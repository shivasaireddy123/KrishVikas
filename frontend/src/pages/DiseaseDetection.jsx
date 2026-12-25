import React, { useState, useEffect } from 'react';
import { diseaseAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  ScanSearch,
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
  Bug,
  ShieldCheck,
  FlaskConical,
  Sprout,
  History,
  Cpu,
  RefreshCw,
  Activity,
  X
} from 'lucide-react';

const SEVERITY_COLORS = {
  LOW: { border: '#16A34A', badgeBg: '#DCFCE7', badgeText: '#166534' },
  MEDIUM: { border: '#D97706', badgeBg: '#FEF3C7', badgeText: '#92400E' },
  HIGH: { border: '#DC2626', badgeBg: '#FEE2E2', badgeText: '#991B1B' },
  CRITICAL: { border: '#991B1B', badgeBg: '#FEE2E2', badgeText: '#7F1D1D' },
};

const DiseaseDetection = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [cropName, setCropName] = useState('Wheat');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [retraining, setRetraining] = useState(false);
  const [modelStatus, setModelStatus] = useState(null);
  const [scanResult, setScanResult] = useState(null);
  const [scanHistory, setScanHistory] = useState([]);

  const { isAuthenticated } = useAuth();
  const { success, error: toastError } = useToast();

  useEffect(() => {
    const fetchInit = async () => {
      try {
        const statusRes = await diseaseAPI.getModelStatus();
        setModelStatus(statusRes.data);

        if (isAuthenticated) {
          const histRes = await diseaseAPI.getHistory();
          setScanHistory(histRes.data?.results || histRes.data || []);
        }
      } catch (err) {
        console.error("Init disease page error", err);
      }
    };
    fetchInit();
  }, [isAuthenticated]);

  const handleRetrainModel = async () => {
    setRetraining(true);
    try {
      const res = await diseaseAPI.retrainModel();
      setModelStatus(res.data);
      success(`Trained pathology model (${res.data.validation_accuracy}% validation accuracy across ${res.data.disease_classes_count} classes).`);
    } catch (err) {
      toastError('Unable to train pathology dataset.');
    } finally {
      setRetraining(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toastError('Image file size must be less than 5MB.');
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setScanResult(null);
    }
  };

  const handleClearImage = () => {
    setSelectedFile(null);
    setPreviewUrl('');
    setScanResult(null);
  };

  const handleScanSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      toastError('Please choose or upload a plant leaf photo.');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('image', selectedFile);
    formData.append('crop_name', cropName);
    formData.append('notes', notes);

    try {
      const res = await diseaseAPI.scanImage(formData);
      setScanResult(res.data);
      success('Diagnosis completed with trained pathology analysis!');

      if (isAuthenticated) {
        const histRes = await diseaseAPI.getHistory();
        setScanHistory(histRes.data?.results || histRes.data || []);
      }
    } catch (err) {
      const msg = err.response?.data?.error || 'Diagnostic processing failed. Please verify image format.';
      toastError(msg);
    } finally {
      setLoading(false);
    }
  };

  const sevLevel = scanResult?.diagnosis?.severity_level || 'HIGH';
  const sevStyle = SEVERITY_COLORS[sevLevel] || SEVERITY_COLORS.HIGH;
  const isHealthy = scanResult?.diagnosis?.name?.toLowerCase().includes('healthy');

  return (
    <div className="container" style={{ padding: '3.5rem 1.5rem 5rem' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', maxWidth: '760px', margin: '0 auto 2.5rem auto' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: '#FEE2E2', color: '#DC2626', padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.65rem', textTransform: 'uppercase' }}>
          <ScanSearch size={15} /> Trained Plant Pathology CV Engine
        </div>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Crop Disease Identification</h1>
        <p style={{ color: 'var(--earth-muted)', fontSize: '1rem', lineHeight: 1.6 }}>
          Upload a clear photo of affected crop leaves, stems, or fruits. Our trained computer vision classifier extracts HSV chlorophyll, chlorosis, rust, blight, and lesion texture features to deliver accurate pathology diagnosis and treatment plans.
        </p>

        {/* Trained Model Status Bar */}
        {modelStatus && (
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.85rem',
            flexWrap: 'wrap',
            justifyContent: 'center',
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-full)',
            padding: '0.45rem 1rem',
            marginTop: '1rem',
            fontSize: '0.8rem',
            color: 'var(--earth-dark)',
            boxShadow: 'var(--shadow-sm)'
          }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 700, color: 'var(--forest-green)' }}>
              <Cpu size={15} /> {modelStatus.model_version}
            </span>
            <span>•</span>
            <span><strong>{modelStatus.disease_classes_count}</strong> Disease &amp; Healthy Classes</span>
            <span>•</span>
            <span><strong>{modelStatus.total_training_samples}</strong> Training Samples</span>
            <span>•</span>
            <span style={{ color: '#047857', fontWeight: 700 }}>
              {modelStatus.validation_accuracy}% Validation Accuracy
            </span>
            <button
              type="button"
              onClick={handleRetrainModel}
              disabled={retraining}
              className="btn btn-outline btn-sm"
              style={{ padding: '0.2rem 0.65rem', fontSize: '0.75rem' }}
            >
              <RefreshCw size={12} /> {retraining ? 'Training...' : 'Retrain Dataset'}
            </button>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '2rem', alignItems: 'flex-start', marginBottom: '4rem' }}>
        {/* Left Column: Image Upload & Crop Context */}
        <div className="card" style={{ padding: '2.25rem' }}>
          <h3 style={{ fontSize: '1.35rem', marginBottom: '1.25rem' }}>Upload Plant Photo for Analysis</h3>

          <form onSubmit={handleScanSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Upload Dropzone */}
            {!previewUrl ? (
              <label className="upload-dropzone" style={{ display: 'block' }}>
                <UploadCloud size={48} color="var(--forest-green)" style={{ margin: '0 auto 0.75rem auto' }} />
                <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--earth-dark)', marginBottom: '0.35rem' }}>
                  Click or drag photo of affected crop leaf
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--earth-muted)' }}>
                  Supports JPEG, PNG, WEBP (Max size: 5MB)
                </div>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
              </label>
            ) : (
              <div style={{ position: 'relative', borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                <img
                  src={previewUrl}
                  alt="Crop sample"
                  style={{ width: '100%', height: '260px', objectFit: 'cover', display: 'block' }}
                />
                <button
                  type="button"
                  onClick={handleClearImage}
                  style={{
                    position: 'absolute',
                    top: '12px',
                    right: '12px',
                    backgroundColor: 'rgba(0,0,0,0.7)',
                    color: '#FFF',
                    border: 'none',
                    borderRadius: '50%',
                    width: '32px',
                    height: '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}
                  title="Remove image"
                >
                  <X size={18} />
                </button>
              </div>
            )}

            <div>
              <label className="form-label" htmlFor="disease-crop-select">Affected Crop Type *</label>
              <select
                id="disease-crop-select"
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                className="form-select"
              >
                <option value="Wheat">Wheat</option>
                <option value="Paddy / Rice">Paddy / Rice</option>
                <option value="Cotton">Cotton</option>
                <option value="Tomato">Tomato</option>
                <option value="Maize / Corn">Maize / Corn</option>
                <option value="Potato">Potato</option>
                <option value="Soybean">Soybean</option>
                <option value="Chili">Chili</option>
                <option value="Mustard">Mustard</option>
                <option value="General">Other / Auto-Detect Across All Crops</option>
              </select>
            </div>

            <div>
              <label className="form-label" htmlFor="disease-notes-input">Visible Symptoms / Notes (Optional)</label>
              <textarea
                id="disease-notes-input"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Yellow powdery streaks, brown target spots on lower leaves..."
                className="form-textarea"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !selectedFile}
              className="btn btn-primary"
              style={{ padding: '0.85rem', fontWeight: 800, fontSize: '1rem', marginTop: '0.5rem' }}
            >
              {loading ? 'Running Trained CV Analysis...' : (
                <>
                  <ScanSearch size={18} /> Run Disease Identification
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Diagnostic Result Card */}
        <div>
          {scanResult ? (
            <div className="card" style={{ padding: '2.25rem', borderLeft: `5px solid ${isHealthy ? '#16A34A' : sevStyle.border}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div>
                  <span
                    className="badge"
                    style={{
                      fontSize: '0.75rem',
                      marginBottom: '0.4rem',
                      display: 'inline-flex',
                      backgroundColor: isHealthy ? '#DCFCE7' : sevStyle.badgeBg,
                      color: isHealthy ? '#166534' : sevStyle.badgeText,
                    }}
                  >
                    {isHealthy ? 'Healthy Leaf Detected' : (scanResult.diagnosis?.severity_display || 'High Severity')}
                  </span>
                  <h2 style={{ fontSize: '1.75rem', margin: 0, color: 'var(--earth-dark)' }}>
                    {scanResult.diagnosis?.name || 'Pathology Matched'}
                  </h2>
                  <div style={{ fontSize: '0.85rem', color: 'var(--earth-muted)', marginTop: '0.2rem' }}>
                    Crop: <strong>{scanResult.crop_detected}</strong>
                    {!isHealthy && (
                      <> • Pathogen: <strong>{scanResult.diagnosis?.pathogen_display || 'Fungal'}</strong></>
                    )}
                  </div>
                </div>

                <div style={{
                  backgroundColor: '#ECFDF5',
                  border: '1px solid #A7F3D0',
                  borderRadius: 'var(--radius-lg)',
                  padding: '0.65rem 1rem',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#047857', textTransform: 'uppercase' }}>
                    Confidence Score
                  </div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#065F46' }}>
                    {scanResult.confidence_score}%
                  </div>
                </div>
              </div>

              {/* Visual Leaf Biomarkers */}
              {scanResult.visual_metrics && (
                <div style={{
                  backgroundColor: '#F8FAFC',
                  border: '1px solid var(--border-color)',
                  padding: '1rem 1.15rem',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '1.15rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 800, fontSize: '0.82rem', color: 'var(--forest-green)', marginBottom: '0.65rem', textTransform: 'uppercase' }}>
                    <Activity size={15} /> Extracted Leaf Image Biomarkers
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '0.6rem', fontSize: '0.8rem' }}>
                    <div>
                      <span style={{ color: 'var(--earth-muted)' }}>Healthy Green:</span>{' '}
                      <strong style={{ color: '#15803D' }}>{scanResult.visual_metrics.healthy_green_pct}%</strong>
                    </div>
                    <div>
                      <span style={{ color: 'var(--earth-muted)' }}>Chlorosis (Yellow):</span>{' '}
                      <strong style={{ color: '#B45309' }}>{scanResult.visual_metrics.chlorosis_yellow_pct}%</strong>
                    </div>
                    <div>
                      <span style={{ color: 'var(--earth-muted)' }}>Rust / Orange:</span>{' '}
                      <strong style={{ color: '#C2410C' }}>{scanResult.visual_metrics.rust_orange_pct}%</strong>
                    </div>
                    <div>
                      <span style={{ color: 'var(--earth-muted)' }}>Necrotic / Dark:</span>{' '}
                      <strong style={{ color: '#991B1B' }}>{scanResult.visual_metrics.necrosis_brown_pct}%</strong>
                    </div>
                    <div>
                      <span style={{ color: 'var(--earth-muted)' }}>Powdery / White:</span>{' '}
                      <strong style={{ color: '#475569' }}>{scanResult.visual_metrics.powdery_mildew_pct}%</strong>
                    </div>
                    <div>
                      <span style={{ color: 'var(--earth-muted)' }}>Lesion Edges:</span>{' '}
                      <strong>{scanResult.visual_metrics.lesion_edge_density_pct}%</strong>
                    </div>
                  </div>
                  {scanResult.analysis_notes && (
                    <p style={{ fontSize: '0.8rem', color: 'var(--earth-muted)', marginTop: '0.6rem', marginBottom: 0 }}>
                      {scanResult.analysis_notes}
                    </p>
                  )}
                </div>
              )}

              {/* Symptoms */}
              <div style={{ backgroundColor: 'var(--bg-muted)', padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem' }}>
                <strong style={{ display: 'block', fontSize: '0.85rem', color: 'var(--earth-dark)', marginBottom: '0.25rem' }}>
                  {isHealthy ? 'Leaf Health Assessment:' : 'Pathological Symptoms Identified:'}
                </strong>
                <p style={{ fontSize: '0.88rem', margin: 0, color: 'var(--earth-dark)', lineHeight: 1.5 }}>
                  {scanResult.diagnosis?.visual_symptoms}
                </p>
              </div>

              {/* Action Plan */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ border: '1px solid #FCD34D', backgroundColor: '#FEF3C7', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 800, fontSize: '0.85rem', color: '#92400E', marginBottom: '0.35rem' }}>
                    <AlertTriangle size={16} /> Immediate Containment (Within 24 Hours)
                  </div>
                  <div style={{ fontSize: '0.88rem', color: '#78350F', lineHeight: 1.5 }}>
                    {scanResult.diagnosis?.immediate_action}
                  </div>
                </div>

                <div style={{ border: '1px solid #BBF7D0', backgroundColor: '#F0FDF4', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 800, fontSize: '0.85rem', color: '#166534', marginBottom: '0.35rem' }}>
                    <Sprout size={16} /> Organic &amp; Biological Treatment
                  </div>
                  <div style={{ fontSize: '0.88rem', color: '#14532D', lineHeight: 1.5 }}>
                    {scanResult.diagnosis?.organic_treatment}
                  </div>
                </div>

                <div style={{ border: '1px solid #E9D5FF', backgroundColor: '#FAF5FF', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 800, fontSize: '0.85rem', color: '#6B21A8', marginBottom: '0.35rem' }}>
                    <FlaskConical size={16} /> Recommended Chemical Spray &amp; Dosage
                  </div>
                  <div style={{ fontSize: '0.88rem', color: '#581C87', lineHeight: 1.5 }}>
                    {scanResult.diagnosis?.chemical_treatment}
                  </div>
                </div>

                <div style={{ border: '1px solid var(--border-color)', backgroundColor: '#FFFFFF', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 800, fontSize: '0.85rem', color: 'var(--forest-green)', marginBottom: '0.35rem' }}>
                    <ShieldCheck size={16} /> Prevention for Future Crops
                  </div>
                  <div style={{ fontSize: '0.88rem', color: 'var(--earth-dark)', lineHeight: 1.5 }}>
                    {scanResult.diagnosis?.prevention_tips}
                  </div>
                </div>

                {/* Top Differential Matches */}
                {scanResult.differential_diagnoses?.length > 1 && (
                  <div style={{ border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-muted)', padding: '0.9rem 1rem', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ fontWeight: 800, fontSize: '0.8rem', color: 'var(--earth-muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                      Top Candidate Matches (Differential Classification)
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.83rem' }}>
                      {scanResult.differential_diagnoses.map((d, idx) => (
                        <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontWeight: idx === 0 ? 700 : 500, color: 'var(--earth-dark)' }}>
                            {idx + 1}. {d.name}
                          </span>
                          <span style={{ fontWeight: 700, color: idx === 0 ? 'var(--forest-green)' : 'var(--earth-muted)' }}>
                            {d.probability_pct}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="card" style={{ padding: '3.5rem 2rem', textAlign: 'center', border: '2px dashed var(--border-color)', backgroundColor: 'transparent' }}>
              <Bug size={48} color="var(--border-color)" style={{ margin: '0 auto 1rem auto' }} />
              <h3 style={{ fontSize: '1.4rem', marginBottom: '0.5rem', color: 'var(--earth-dark)' }}>
                Diagnostic Report Awaiting Upload
              </h3>
              <p style={{ color: 'var(--earth-muted)', maxWidth: '400px', margin: '0 auto', fontSize: '0.92rem', lineHeight: 1.5 }}>
                Select an affected leaf image on the left and run analysis to receive trained disease identification, leaf biomarker breakdown, organic cures, and chemical dosages.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Farmer's Past Scans Gallery */}
      {isAuthenticated && scanHistory.length > 0 && (
        <div style={{ marginTop: '3rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <History size={22} color="var(--forest-green)" />
            <h2 style={{ fontSize: '1.8rem', margin: 0 }}>My Recent Diagnostic Scans</h2>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '1.5rem'
          }}>
            {scanHistory.map((scan) => (
              <div key={scan.id} className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span className="badge badge-primary" style={{ fontSize: '0.72rem' }}>
                    {scan.crop_name}
                  </span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--earth-muted)' }}>
                    {new Date(scan.scanned_at).toLocaleDateString()}
                  </span>
                </div>
                <h4 style={{ fontSize: '1.1rem', margin: 0 }}>
                  {scan.detected_disease?.name || 'Diagnostic Record'}
                </h4>
                <div style={{ fontSize: '0.85rem', color: 'var(--forest-green)', fontWeight: 700 }}>
                  Confidence: {scan.confidence_score}%
                </div>
                {scan.farmer_notes && (
                  <p style={{ fontSize: '0.82rem', color: 'var(--earth-muted)', margin: 0 }}>
                    "{scan.farmer_notes}"
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DiseaseDetection;
