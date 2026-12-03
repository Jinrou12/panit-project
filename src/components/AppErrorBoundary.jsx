import React from 'react';

const STORAGE_KEY = 'phanit_wat_khemavan_real_v3';

/**
 * Global React ErrorBoundary — Prevents blank white crashes and lets users
 * rescue their full pagoda backup JSON directly even if a component throws.
 */
export default class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      backupStatus: ''
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: String(error?.message || error || 'Unexpected UI error')
    };
  }

  componentDidCatch(error) {
    if (typeof console !== 'undefined' && typeof console.error === 'function') {
      console.error('[WatKhemavan ErrorBoundary]', error);
    }
  }

  handleEmergencyBackup = () => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        this.setState({ backupStatus: 'មិនមានទិន្នន័យរក្សាទុកក្នុង Browser ទេ' });
        return;
      }
      const stamp = new Date().toISOString().slice(0, 10);
      const blob = new Blob([raw], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `wat-khemavan-emergency-backup-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 2500);
      this.setState({ backupStatus: '✅ បានទាញយកឯកសារ Backup ជោគជ័យ!' });
    } catch {
      this.setState({ backupStatus: '❌ មិនអាចទាញយក Backup បានទេ' });
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          background: '#f1f5f9',
          fontFamily: "'Kantumruy Pro', 'Khmer OS Siemreap', sans-serif",
          color: '#0f172a'
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '460px',
            background: '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: '16px',
            padding: '24px 20px',
            boxShadow: '0 10px 30px rgba(15, 23, 42, 0.1)',
            textAlign: 'center'
          }}
        >
          <div style={{ fontSize: '36px', marginBottom: '8px' }}>⚠️</div>
          <h2 style={{ margin: '0 0 8px', fontSize: '18px', fontWeight: 700, color: '#0d0a6e' }}>
            កម្មវិធីជួបបញ្ហាបច្ចេកទេសបណ្ដោះអាសន្ន
          </h2>
          <p style={{ margin: '0 0 16px', fontSize: '13.5px', lineHeight: 1.6, color: '#475569' }}>
            ទិន្នន័យថវិកា និងពិធីបុណ្យរបស់វត្តនៅរក្សាទុកមានសុវត្ថិភាពដដែល។ សូមចុច «ផ្ទុកកម្មវិធីឡើងវិញ»
            ឬទាញយកឯកសារ Backup ទុកជាមុន។
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                padding: '11px 16px',
                borderRadius: '10px',
                border: 'none',
                background: '#0d0a6e',
                color: '#ffffff',
                fontFamily: 'inherit',
                fontSize: '14px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              🔄 ផ្ទុកកម្មវិធីឡើងវិញ
            </button>

            <button
              type="button"
              onClick={this.handleEmergencyBackup}
              style={{
                padding: '10px 16px',
                borderRadius: '10px',
                border: '1.25px solid #cbd5e1',
                background: '#f8fafc',
                color: '#0f172a',
                fontFamily: 'inherit',
                fontSize: '13.5px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              💾 ទាញយកទិន្នន័យ Backup (.json)
            </button>
          </div>

          {this.state.backupStatus && (
            <div style={{ marginTop: '10px', fontSize: '12.5px', fontWeight: 600, color: '#0f766e' }}>
              {this.state.backupStatus}
            </div>
          )}

          {this.state.errorMessage && (
            <details style={{ marginTop: '14px', textAlign: 'left', fontSize: '11.5px', color: '#64748b' }}>
              <summary style={{ cursor: 'pointer', fontWeight: 600 }}>ព័ត៌មានបច្ចេកទេស</summary>
              <pre
                style={{
                  marginTop: '6px',
                  padding: '8px',
                  background: '#f8fafc',
                  borderRadius: '8px',
                  overflowX: 'auto',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word'
                }}
              >
                {this.state.errorMessage}
              </pre>
            </details>
          )}
        </div>
      </div>
    );
  }
}
