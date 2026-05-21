'use client';

import { useEffect, useState } from 'react';
import { Calendar, Trash2, Search, ArrowUp, ArrowDown, Clock, X } from 'lucide-react';
import AdminLayout from '../layout';

interface Attendee {
  id: string;
  name: string;
  email: string;
  phone: string;
  attended: boolean;
  scannedAt: string;
  createdAt: string;
}

export default function RegistrationsPage() {
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState<'desc' | 'asc'>('desc');
  const [dateFilter, setDateFilter] = useState('');
  const [availableDates, setAvailableDates] = useState<Date[]>([]);

  const loadData = () => {
    setLoading(true);
    let url = `/api/admin/registrations?sort=${sort}`;
    if (dateFilter) {
      url += `&date=${dateFilter}`;
    }
    fetch(url)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setAttendees(data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [sort, dateFilter]);

  useEffect(() => {
    fetch('/api/admin/registrations?sort=asc')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          const uniqueDates = new Set<string>();
          data.forEach(item => {
            const d = new Date(item.createdAt);
            const dateOnlyStr = `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}`;
            uniqueDates.add(dateOnlyStr);
          });
          
          const sortedDates = Array.from(uniqueDates)
            .map(dateStr => new Date(dateStr + 'T12:00:00'))
            .sort((a, b) => a.getTime() - b.getTime());

          setAvailableDates(sortedDates);
        } else {
          setAvailableDates([]);
        }
      })
      .catch(() => setAvailableDates([]));
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this registration?')) return;
    try {
      const res = await fetch(`/api/admin/attendees?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        loadData();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to delete');
      }
    } catch (err: any) {
      alert('Error deleting registration: ' + err.message);
    }
  };

  return (
    <div style={{ animation: 'fadeIn 0.5s ease-out', paddingBottom: '5rem' }}>
      <div className="dashboard-header" style={{ marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.5rem' }}>
            All <span style={{ color: 'var(--primary)' }}>Registrations</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>View and manage all event registrations.</p>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Custom Date/Time Picker */}
        <div style={{ position: 'relative' }}>
          <div
            onClick={() => {
              const picker = document.getElementById('custom-picker-dropdown');
              if (picker) {
                picker.style.display = picker.style.display === 'none' ? 'block' : 'none';
              }
            }}
            className="input"
            style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', userSelect: 'none', padding: '0.5rem 1rem' }}
          >
            <Calendar size={18} style={{ color: 'var(--primary)' }} />
            {dateFilter ? (
              <span style={{ color: 'white', fontWeight: 500, letterSpacing: '0.5px' }}>
                {new Date(dateFilter + 'T12:00:00').toLocaleDateString('en-US', {
                  weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
                })}
              </span>
            ) : (
              <span style={{ color: 'var(--text-muted)' }}>Filter by Date...</span>
            )}
          </div>

          {/* Unique Dropdown UI */}
          <div
            id="custom-picker-dropdown"
            style={{
              display: 'none', position: 'absolute', top: '100%', left: 0,
              marginTop: '0.5rem', padding: '1.5rem', zIndex: 50,
              boxShadow: '0 20px 40px rgba(0,0,0,0.7)', width: 'max-content', maxWidth: '90vw',
              border: '1px solid rgba(59, 130, 246, 0.3)',
              borderRadius: '16px',
              backgroundColor: '#0f172a',
              backdropFilter: 'none'
            }}
          >
            {/* DATES - Horizontal Scrolling Cards */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>
                <Calendar size={14} /> Select Date
              </div>
              <div style={{
                display: 'flex', gap: '0.75rem', overflowX: 'auto', paddingBottom: '0.5rem',
                scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch'
              }}>
                {availableDates.map((d, i) => {
                  const dateOnlyStr = `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}`;
                  const isSelected = dateFilter === dateOnlyStr;

                  return (
                    <div
                      key={i}
                      onClick={() => {
                        setDateFilter(dateOnlyStr);
                      }}
                      style={{
                        flex: '0 0 auto', width: '70px', height: '90px',
                        borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s',
                        background: isSelected ? 'linear-gradient(135deg, var(--primary), var(--accent))' : 'rgba(15, 23, 42, 0.6)',
                        border: isSelected ? 'none' : '1px solid var(--border-color)',
                        boxShadow: isSelected ? '0 4px 15px rgba(59, 130, 246, 0.4)' : 'none',
                        color: isSelected ? 'white' : 'var(--text-muted)'
                      }}
                    >
                      <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 600, opacity: isSelected ? 0.9 : 0.6 }}>
                        {d.toLocaleDateString('en-US', { weekday: 'short' })}
                      </span>
                      <span style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0.25rem 0', color: isSelected ? 'white' : 'var(--text-main)' }}>
                        {d.getDate()}
                      </span>
                      <span style={{ fontSize: '0.75rem', fontWeight: 500, opacity: isSelected ? 0.9 : 0.6 }}>
                        {d.toLocaleDateString('en-US', { month: 'short' })}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>



            <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
               <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setDateFilter('');
                  const picker = document.getElementById('custom-picker-dropdown');
                  if (picker) picker.style.display = 'none';
                }}
                className="btn"
                style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', background: 'transparent', border: '1px solid var(--danger)', color: 'var(--danger)' }}
              >
                Clear
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  const picker = document.getElementById('custom-picker-dropdown');
                  if (picker) picker.style.display = 'none';
                }}
                className="btn"
                style={{ padding: '0.5rem 1.5rem', fontSize: '0.875rem' }}
              >
                Apply Filter
              </button>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button 
            className="btn" 
            style={{ 
              background: sort === 'desc' ? 'var(--primary)' : 'transparent',
              color: sort === 'desc' ? 'var(--on-primary)' : 'var(--text-main)',
              border: sort === 'desc' ? 'none' : '1px solid var(--border-color)',
              padding: '0.5rem 1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
            onClick={() => setSort('desc')}
          >
            <ArrowDown size={16} /> Newest First
          </button>
          <button 
            className="btn" 
            style={{ 
              background: sort === 'asc' ? 'var(--primary)' : 'transparent',
              color: sort === 'asc' ? 'var(--on-primary)' : 'var(--text-main)',
              border: sort === 'asc' ? 'none' : '1px solid var(--border-color)',
              padding: '0.5rem 1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
            onClick={() => setSort('asc')}
          >
            <ArrowUp size={16} /> Oldest First
          </button>
        </div>

        {dateFilter && (
          <button 
            onClick={() => setDateFilter('')}
            style={{ 
              background: 'transparent', 
              border: 'none', 
              color: 'var(--danger)', 
              cursor: 'pointer', 
              fontWeight: 600,
              fontSize: '0.9rem'
            }}
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Table */}
      <div className="glass-panel" style={{ overflow: 'hidden', borderRadius: '20px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem' }}>
            <div className="loader" style={{ margin: '0 auto' }}></div>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="responsive-table" style={{ margin: 0 }}>
              <thead style={{ background: 'rgba(13, 148, 136, 0.05)' }}>
                <tr>
                  <th style={{ padding: '1.5rem' }}>Attendee Name</th>
                  <th style={{ padding: '1.5rem' }}>Contact Info</th>
                  <th style={{ padding: '1.5rem' }}>Clinical Status</th>
                  <th style={{ padding: '1.5rem' }}>Registration Time</th>
                  <th style={{ padding: '1.5rem', textAlign: 'right' }}>Management</th>
                </tr>
              </thead>
              <tbody>
                {attendees.length > 0 ? (
                  attendees.map((attendee) => (
                    <tr key={attendee.id} style={{ transition: 'background 0.2s' }}>
                      <td className="td-attendee" data-label="Attendee Name" style={{ padding: '1.25rem 1.5rem' }}>
                        <div style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '1.05rem' }}>{attendee.name}</div>
                        <div className="mobile-status-inline">
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            {new Date(attendee.createdAt).toLocaleDateString()} {new Date(attendee.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <span className={`badge ${attendee.attended ? 'badge-success' : 'badge-pending'}`} style={{ padding: '0.2rem 0.5rem', fontSize: '0.65rem' }}>
                            {attendee.attended ? 'COMPLETED' : 'AWAITING'}
                          </span>
                        </div>
                      </td>
                      <td className="td-contact" data-label="Contact Info" style={{ padding: '1.25rem 1.5rem' }}>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{attendee.email}</div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', opacity: 0.7 }}>{attendee.phone || 'No phone'}</div>
                      </td>
                      <td className="td-status" data-label="Clinical Status" style={{ padding: '1.25rem 1.5rem' }}>
                        <span className={`badge ${attendee.attended ? 'badge-success' : 'badge-pending'}`}>
                          {attendee.attended ? 'COMPLETED' : 'AWAITING'}
                        </span>
                      </td>
                      <td className="td-time" data-label="Registration Time" style={{ padding: '1.25rem 1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 500 }}>
                        {new Date(attendee.createdAt).toLocaleDateString()} {new Date(attendee.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="td-manage" style={{ padding: '1.25rem 1.5rem', textAlign: 'right' }}>
                        <button 
                          onClick={() => handleDelete(attendee.id)} 
                          className="btn-danger"
                          style={{ 
                            padding: '0.5rem 1rem', 
                            fontSize: '0.8rem',
                            background: 'transparent',
                            border: '1px solid var(--danger)',
                            color: 'var(--danger)',
                            borderRadius: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginLeft: 'auto'
                          }}
                        >
                          <Trash2 size={14} style={{ marginRight: '4px' }} /> <span>Remove</span>
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)', fontSize: '1.1rem' }}>
                      No registrations found for the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
      
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        tr:hover {
          background: rgba(13, 148, 136, 0.02) !important;
        }
      `}</style>
    </div>
  );
}
