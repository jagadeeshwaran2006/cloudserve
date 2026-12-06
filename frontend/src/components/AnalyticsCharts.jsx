import React from 'react';
import { MONTHLY_REVENUE_SERIES } from '../data/seedData';

export default function AnalyticsCharts({ services = [], bookings = [] }) {
  const maxRev = Math.max(...MONTHLY_REVENUE_SERIES.map((d) => d.revenue), 1);

  const categoryCounts = services.reduce((acc, srv) => {
    acc[srv.category] = (acc[srv.category] || 0) + 1;
    return acc;
  }, {});
  const categoryEntries = Object.entries(categoryCounts);
  const maxCat = Math.max(...categoryEntries.map(([, c]) => c), 1);

  return (
    <div className="grid-2">
      <div className="card card-padded">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Monthly Revenue Trend</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Platform GMV (USD) across recent months</p>
          </div>
          <span className="badge badge-success">+18.6% MoM</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 180, paddingTop: 18 }}>
          {MONTHLY_REVENUE_SERIES.map((item) => {
            const pct = Math.round((item.revenue / maxRev) * 100);
            return (
              <div key={item.month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, height: '100%', justifyContent: 'flex-end' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  ${(item.revenue / 1000).toFixed(1)}k
                </span>
                <div
                  style={{
                    width: '100%',
                    maxWidth: 38,
                    height: `${Math.max(pct, 12)}%`,
                    borderRadius: '8px 8px 4px 4px',
                    background: 'linear-gradient(180deg, #4f46e5, #0ea5e9)'
                  }}
                  title={`${item.month}: $${item.revenue} (${item.bookings} bookings)`}
                />
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>{item.month}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card card-padded">
        <div style={{ marginBottom: 14 }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Marketplace Supply & Bookings</h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Active services by category ({bookings.length} tracked bookings)
          </p>
        </div>

        <div style={{ display: 'grid', gap: 12 }}>
          {categoryEntries.map(([name, count]) => {
            const widthPct = Math.round((count / maxCat) * 100);
            return (
              <div key={name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: 4 }}>
                  <span style={{ fontWeight: 600 }}>{name}</span>
                  <span style={{ color: 'var(--text-muted)' }}>{count} services</span>
                </div>
                <div style={{ height: 10, background: 'var(--surface-muted)', borderRadius: 999, overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${widthPct}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, #4f46e5, #0ea5e9)',
                      borderRadius: 999
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
