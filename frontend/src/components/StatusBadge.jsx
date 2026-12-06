import React from 'react';

const STATUS_STYLE = {
  PENDING: 'badge-warning',
  ACCEPTED: 'badge-info',
  IN_PROGRESS: 'badge-primary',
  COMPLETED: 'badge-success',
  APPROVED: 'badge-success',
  PAID: 'badge-success',
  PUBLISHED: 'badge-success',
  RESOLVED: 'badge-success',
  OPEN: 'badge-warning',
  REJECTED: 'badge-danger',
  CANCELLED: 'badge-danger',
  REFUNDED: 'badge-neutral',
  HIDDEN: 'badge-neutral'
};

export default function StatusBadge({ status }) {
  const key = (status || 'PENDING').toUpperCase();
  const cls = STATUS_STYLE[key] || 'badge-neutral';
  return <span className={`badge ${cls}`}>{key.replaceAll('_', ' ')}</span>;
}
