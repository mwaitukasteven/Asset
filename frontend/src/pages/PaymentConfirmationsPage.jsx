import { useEffect, useState } from 'react';
import api from '../api/client';
import { formatMoney } from '../utils/format';

export default function PaymentConfirmationsPage() {
  const [confirmations, setConfirmations] = useState([]);
  const [selectedConfirmation, setSelectedConfirmation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    loadConfirmations();
  }, []);

  const loadConfirmations = () => {
    api.get('/payments/payment-confirmations/').then(({ data }) => setConfirmations(data));
  };

  const handleViewDetails = (confirmation) => {
    setSelectedConfirmation(confirmation);
    setMessage(null);
  };

  const handleCloseDetail = () => {
    setSelectedConfirmation(null);
    setMessage(null);
  };

  const handleConfirmPayment = async () => {
    setLoading(true);
    try {
      await api.post(`/payments/payment-confirmations/${selectedConfirmation.id}/confirm_payment/`);
      setMessage({ type: 'success', text: 'Payment confirmed successfully!' });
      
      setTimeout(() => {
        handleCloseDetail();
        loadConfirmations();
      }, 1500);
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.detail || 'Failed to confirm payment' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRejectPayment = async () => {
    if (!window.confirm('Are you sure you want to reject this payment confirmation?')) {
      return;
    }

    setLoading(true);
    try {
      await api.post(`/payments/payment-confirmations/${selectedConfirmation.id}/reject_payment/`);
      setMessage({ type: 'success', text: 'Payment confirmation rejected.' });
      
      setTimeout(() => {
        handleCloseDetail();
        loadConfirmations();
      }, 1500);
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.detail || 'Failed to reject payment' 
      });
    } finally {
      setLoading(false);
    }
  };

  const pendingConfirmations = confirmations.filter(c => c.status === 'pending');
  const processedConfirmations = confirmations.filter(c => c.status !== 'pending');

  return (
    <>
      <div className="page-header">
        <h2>Payment Confirmations</h2>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <span>Pending Confirmations</span>
          <p>{pendingConfirmations.length}</p>
        </div>
        <div className="stat-card">
          <span>Total Confirmations</span>
          <p>{confirmations.length}</p>
        </div>
      </div>

      {pendingConfirmations.length > 0 && (
        <div className="card">
          <h3>Pending Payment Confirmations</h3>
          <p className="muted">Tenants have submitted payment confirmations that need your review.</p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Tenant</th>
                  <th>Amount</th>
                  <th>Payment Date</th>
                  <th>Method</th>
                  <th>Reference</th>
                  <th>Submitted</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {pendingConfirmations.map((conf) => (
                  <tr key={conf.id}>
                    <td>{conf.invoice_number_display || conf.invoice_number || '—'}</td>
                    <td>{conf.tenant_name}</td>
                    <td>{formatMoney(conf.amount_paid)}</td>
                    <td>{conf.payment_date}</td>
                    <td>{conf.payment_method}</td>
                    <td>{conf.reference_number}</td>
                    <td>{conf.created_at}</td>
                    <td>
                      <button
                        className="btn btn-sm"
                        onClick={() => handleViewDetails(conf)}
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {processedConfirmations.length > 0 && (
        <div className="card">
          <h3>Processed Confirmations</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Tenant</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Processed By</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {processedConfirmations.map((conf) => (
                  <tr key={conf.id}>
                    <td>{conf.invoice_number_display || conf.invoice_number || '—'}</td>
                    <td>{conf.tenant_name}</td>
                    <td>{formatMoney(conf.amount_paid)}</td>
                    <td>
                      <span className={`badge ${conf.status}`}>
                        {conf.status}
                      </span>
                    </td>
                    <td>{conf.confirmed_by_name}</td>
                    <td>{conf.confirmed_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedConfirmation && (
        <div className="modal-overlay" onClick={handleCloseDetail}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={handleCloseDetail}>×</button>
            
            <h3>Review Payment Confirmation</h3>
            
            {message && (
              <div className={`alert alert-${message.type}`}>{message.text}</div>
            )}

            <div className="form-grid">
              <div>
                <label>Invoice Number</label>
                <p><strong>{selectedConfirmation.invoice_number_display || selectedConfirmation.invoice_number}</strong></p>
              </div>
              <div>
                <label>Tenant</label>
                <p><strong>{selectedConfirmation.tenant_name}</strong></p>
              </div>
              <div>
                <label>Property</label>
                <p><strong>{selectedConfirmation.property_name}</strong></p>
              </div>
              <div>
                <label>Amount Paid</label>
                <p><strong>{formatMoney(selectedConfirmation.amount_paid)}</strong></p>
              </div>
              <div>
                <label>Payment Date</label>
                <p><strong>{selectedConfirmation.payment_date}</strong></p>
              </div>
              <div>
                <label>Payment Type</label>
                <p><strong>{selectedConfirmation.payment_type === 'full' ? 'Full Amount' : 'Partial Amount'}</strong></p>
              </div>
              <div>
                <label>Payment Method</label>
                <p><strong>{selectedConfirmation.payment_method}</strong></p>
              </div>
              <div>
                <label>Invoice/Transaction Reference</label>
                <p><strong>{selectedConfirmation.reference_number}</strong></p>
              </div>
              <div>
                <label>Reference</label>
                <p><strong>{selectedConfirmation.reference_number}</strong></p>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label>Additional Note</label>
                <p><strong>{selectedConfirmation.payment_note || '—'}</strong></p>
              </div>
              <div>
                <label>Status</label>
                <p>
                  <span className={`badge ${selectedConfirmation.status}`}>
                    {selectedConfirmation.status}
                  </span>
                </p>
              </div>
              <div>
                <label>Submitted On</label>
                <p><strong>{selectedConfirmation.created_at}</strong></p>
              </div>
            </div>

            {selectedConfirmation.status === 'pending' && (
              <div className="form-actions">
                <button
                  className="btn primary"
                  onClick={handleConfirmPayment}
                  disabled={loading}
                >
                  {loading ? 'Confirming...' : 'Confirm Payment'}
                </button>
                <button
                  className="btn danger"
                  onClick={handleRejectPayment}
                  disabled={loading}
                >
                  {loading ? 'Rejecting...' : 'Reject'}
                </button>
                <button
                  className="btn secondary"
                  onClick={handleCloseDetail}
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }
        .modal-content {
          background: white;
          border-radius: 8px;
          padding: 24px;
          max-width: 600px;
          width: 90%;
          max-height: 90vh;
          overflow-y: auto;
          position: relative;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
        .modal-close {
          position: absolute;
          top: 12px;
          right: 12px;
          background: none;
          border: none;
          font-size: 24px;
          cursor: pointer;
          color: #64748b;
        }
        .modal-close:hover {
          color: #1e293b;
        }
        .form-actions {
          display: flex;
          gap: 8px;
          justify-content: flex-end;
          margin-top: 24px;
          flex-wrap: wrap;
        }
        .btn.danger {
          background-color: #dc2626;
          color: white;
        }
        .btn.danger:hover {
          background-color: #b91c1c;
        }
        .alert {
          padding: 12px;
          border-radius: 4px;
          margin-bottom: 16px;
        }
        .alert-success {
          background-color: #d1fae5;
          color: #065f46;
          border: 1px solid #6ee7b7;
        }
        .alert-error {
          background-color: #fee2e2;
          color: #7f1d1d;
          border: 1px solid #fca5a5;
        }
      `}</style>
    </>
  );
}
