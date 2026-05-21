'use client';

import { useEffect, useState } from 'react';
import { History, User, Clock, Filter, Activity } from 'lucide-react';

interface Log {
  id: string;
  action: string;
  details: string;
  adminName: string;
  createdAt: string;
}

const AVAILABLE_ACTIONS = [
  "Added Talk",
  "Deleted Talk",
  "Created Admin",
  "Deleted Admin",
  "Check-in Success",
  "Deleted Registration",
  "Invited Attendee"
];

export default function LogsPage() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAction, setSelectedAction] = useState<string>('');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      let url = '/api/admin/logs?limit=500'; // Fetch more for full page
      if (selectedAction) {
        url += `&action=${encodeURIComponent(selectedAction)}`;
      }
      const res = await fetch(url);
      const data = await res.json();
      if (Array.isArray(data)) setLogs(data);
    } catch (error) {
      console.error('Failed to fetch logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [selectedAction]);

  return (
    <div style={{ animation: 'fadeIn 0.5s ease-out', paddingBottom: '5rem' }}>
      <div className="dashboard-header" style={{ marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.5rem' }}>
            System <span style={{ color: 'var(--primary)' }}>Activity Logs</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Complete history of administrative actions.</p>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Filter size={20} style={{ color: 'var(--text-muted)' }} />
          <div style={{ position: 'relative' }}>
            <div 
              className="input"
              style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 1rem', cursor: 'pointer', minWidth: '250px', justifyContent: 'space-between', userSelect: 'none' }}
              onClick={() => {
                const picker = document.getElementById('action-filter-dropdown');
                if (picker) {
                  picker.style.display = picker.style.display === 'none' ? 'block' : 'none';
                }
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Activity size={18} style={{ color: 'var(--primary)' }} />
                <span style={{ color: selectedAction ? 'white' : 'var(--text-muted)', fontWeight: selectedAction ? 600 : 400 }}>
                  {selectedAction || 'All Actions'}
                </span>
              </div>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </div>
            
            <div
              id="action-filter-dropdown"
              style={{
                display: 'none', position: 'absolute', top: '100%', left: 0,
                marginTop: '0.5rem', padding: '0.5rem', zIndex: 50,
                boxShadow: '0 20px 40px rgba(0,0,0,0.7)', width: '100%', minWidth: '250px',
                border: '1px solid rgba(59, 130, 246, 0.3)',
                borderRadius: '12px',
                backgroundColor: '#0f172a',
                backdropFilter: 'none'
              }}
            >
              <div 
                onClick={() => {
                  setSelectedAction('');
                  const picker = document.getElementById('action-filter-dropdown');
                  if (picker) picker.style.display = 'none';
                }}
                style={{
                  padding: '0.75rem 1rem', cursor: 'pointer', borderRadius: '8px',
                  color: !selectedAction ? 'var(--primary)' : 'var(--text-main)',
                  background: !selectedAction ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                  fontWeight: !selectedAction ? 600 : 400,
                  transition: 'background 0.2s',
                  display: 'flex', alignItems: 'center', gap: '0.5rem'
                }}
                onMouseOver={(e) => { if (selectedAction) e.currentTarget.style.background = 'rgba(255,255,255,0.05)' }}
                onMouseOut={(e) => { if (selectedAction) e.currentTarget.style.background = 'transparent' }}
              >
                All Actions
              </div>
              
              <div style={{ height: '1px', background: 'var(--border-color)', margin: '0.5rem 0' }}></div>
              
              {AVAILABLE_ACTIONS.map(action => {
                const isSelected = selectedAction === action;
                return (
                  <div
                    key={action}
                    onClick={() => {
                      setSelectedAction(action);
                      const picker = document.getElementById('action-filter-dropdown');
                      if (picker) picker.style.display = 'none';
                    }}
                    style={{
                      padding: '0.75rem 1rem', cursor: 'pointer', borderRadius: '8px',
                      color: isSelected ? 'var(--primary)' : 'var(--text-main)',
                      background: isSelected ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                      fontWeight: isSelected ? 600 : 400,
                      transition: 'background 0.2s',
                      display: 'flex', alignItems: 'center', gap: '0.5rem'
                    }}
                    onMouseOver={(e) => { if (!isSelected) e.currentTarget.style.background = 'rgba(255,255,255,0.05)' }}
                    onMouseOut={(e) => { if (!isSelected) e.currentTarget.style.background = 'transparent' }}
                  >
                    {action}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {selectedAction && (
          <button 
            onClick={() => setSelectedAction('')}
            style={{ 
              background: 'transparent', 
              border: 'none', 
              color: 'var(--danger)', 
              cursor: 'pointer', 
              fontWeight: 600,
              fontSize: '0.9rem'
            }}
          >
            Clear Filter
          </button>
        )}
      </div>

      {/* Logs List */}
      <div className="glass-panel" style={{ padding: '2rem' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem' }}>
            <div className="loader" style={{ margin: '0 auto' }}></div>
          </div>
        ) : logs.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', textAlign: 'center', padding: '4rem 0' }}>No activity logs found for this filter.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {logs.map((log) => (
              <div key={log.id} style={{ 
                position: 'relative', 
                paddingLeft: '2rem', 
                paddingBottom: '1.5rem',
                borderLeft: '2px solid var(--border-color)',
                borderBottom: '1px solid rgba(13, 148, 136, 0.05)',
              }}>
                <div style={{ 
                  position: 'absolute', 
                  left: '-7px', 
                  top: '0', 
                  width: '12px', 
                  height: '12px', 
                  borderRadius: '50%', 
                  background: 'var(--primary)',
                  border: '2px solid var(--bg-main)'
                }} />
                
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.25rem', color: 'var(--text-main)' }}>{log.action}</div>
                    <div style={{ fontSize: '0.95rem', color: 'var(--text-muted)', marginBottom: '0.75rem', maxWidth: '600px' }}>{log.details}</div>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', fontSize: '0.85rem', color: 'var(--text-muted)', background: 'var(--surface-container-highest)', padding: '0.5rem 1rem', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <User size={14} color="var(--primary)" /> <span style={{ fontWeight: 600 }}>{log.adminName}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Clock size={14} color="var(--primary)" /> 
                      {new Date(log.createdAt).toLocaleDateString()} {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
