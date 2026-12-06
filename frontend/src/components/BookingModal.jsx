import React, { useMemo, useState } from 'react';
import { X, Calendar, CreditCard, ShieldCheck, AlertCircle } from 'lucide-react';
import { TIME_SLOTS } from '../data/seedData';
import { useApp } from '../context/AppContext';

export default function BookingModal({ service, onClose }) {
  const { state, currentUser, createBooking, openAuth } = useApp();

  const tomorrow = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().slice(0, 10);
  }, []);

  const [date, setDate] = useState(tomorrow);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Visa •••• 4242');
  const [error, setError] = useState('');

  if (!service) return null;

  const takenSlots = state.bookings
    .filter(
      (b) =>
        b.providerId === service.providerId &&
        b.date === date &&
        !['CANCELLED', 'REJECTED'].includes(b.status)
    )
    .map((b) => b.timeSlot);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    try {
      createBooking({ service, date, timeSlot, notes, paymentMethod });
      onClose();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="badge badge-primary">{service.category}</span>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginTop: 6 }}>Book Appointment</h2>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close booking modal">
            <X size={18} />
          </button>
        </div>

        <div className="card card-padded" style={{ background: 'var(--surface-muted)', padding: 14, marginBottom: 16 }}>
          <div style={{ fontWeight: 700 }}>{service.title}</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            <span>Provider: {service.providerName}</span>
            <strong>${service.price}</strong>
          </div>
        </div>

        {!currentUser ? (
          <div style={{ textAlign: 'center', padding: '16px 0' }}>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 14 }}>
              Sign in (or use a 1-click Demo Account) to schedule and confirm your booking.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onClose();
                openAuth('CUSTOMER');
              }}
            >
              Sign In to Book
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
            {error && (
              <div className="badge badge-danger" style={{ padding: '10px 12px', borderRadius: 10, whiteSpace: 'normal' }}>
                <AlertCircle size={16} /> {error}
              </div>
            )}

            <div className="field">
              <label htmlFor="booking-date">
                <Calendar size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                Preferred Date
              </label>
              <input
                id="booking-date"
                type="date"
                className="input"
                value={date}
                min={new Date().toISOString().slice(0, 10)}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label>Available Time Slots (Conflict-Protected)</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
                {TIME_SLOTS.map((slot) => {
                  const isTaken = takenSlots.includes(slot);
                  const active = timeSlot === slot && !isTaken;
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={isTaken}
                      onClick={() => setTimeSlot(slot)}
                      className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
                    >
                      {isTaken ? `${slot} (Booked)` : slot}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="field">
              <label htmlFor="booking-payment">
                <CreditCard size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                Payment Method (Tokenized Checkout)
              </label>
              <select
                id="booking-payment"
                className="select"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="Visa •••• 4242">Visa •••• 4242 (Sandbox Instant)</option>
                <option value="Mastercard •••• 8810">Mastercard •••• 8810</option>
                <option value="UPI •••• cloudserve@okicici">UPI Instant Pay</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="booking-notes">Project Requirements / Notes</label>
              <textarea
                id="booking-notes"
                className="textarea"
                placeholder="Share your goals, tech stack, or questions for the consultation..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              <ShieldCheck size={16} color="var(--success)" />
              Card details are never stored in DynamoDB. Full refund on eligible cancellations.
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Confirm & Pay ${service.price}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
