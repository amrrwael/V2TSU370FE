import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiFetch } from '../../Services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';


export default function QRCodePage() {
  const { eventId } = useParams();
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        const data = await apiFetch(`/api/Event/${eventId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setEvent(data);
      } catch (err) {
        setError(err.message || 'Failed to load event details');
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [eventId, token]);

  const isAuthorized = () => {
  if (!user || !event) return false;
  return event.adminId === user.userId || 
         user.role === 'Admin' || 
         event.createdById === user.userId;  // ← camelCase
};

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');

    printWindow.document.write(`
      <html>
        <head>
          <title>QR Code for ${event?.title}</title>
          <style>
            body { 
              display: flex; 
              flex-direction: column; 
              align-items: center; 
              justify-content: center; 
              min-height: 100vh; 
              margin: 0; 
              font-family: Arial, sans-serif;
            }
            .qr-container {
              text-align: center;
              padding: 20px;
            }
            .event-title {
              font-size: 24px;
              margin-bottom: 20px;
              font-weight: bold;
            }
            .short-code {
              font-size: 32px;
              margin-bottom: 10px;
              font-family: monospace;
              letter-spacing: 2px;
              font-weight: bold;
              padding: 10px 20px;
              border: 2px dashed #333;
              border-radius: 8px;
            }
            .qr-code {
              margin: 20px 0;
            }
            .qr-code img {
              width: 300px;
              height: 300px;
              object-fit: contain;
            }
            .print-button {
              margin-top: 20px;
              padding: 10px 20px;
              background-color: #007bff;
              color: white;
              border: none;
              border-radius: 4px;
              cursor: pointer;
              font-size: 16px;
            }
            @media print {
              .print-button {
                display: none;
              }
            }
          </style>
        </head>
        <body>
          <div class="qr-container">
            <div class="event-title">${event?.title}</div>
            ${event?.shortCode ? `<div class="short-code">Short Code: <strong>${event.shortCode}</strong></div>` : ''}
            <div class="qr-code">
              <img src="data:image/png;base64,${event?.qrCodeImage}" alt="QR Code" />
            </div>
            <button class="print-button" onclick="window.print()">Print QR Code</button>
          </div>
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.download = `qr-code-${event?.title.replace(/\s+/g, '-')}.png`;
    link.href = `data:image/png;base64,${event?.qrCodeImage}`;
    link.click();
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading QR code...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="error-container">
          <h2>Error</h2>
          <p>{error}</p>
          <button className="button primary" onClick={() => navigate(-1)}>
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="page-container">
        <div className="error-container">
          <h2>Event Not Found</h2>
          <p>The requested event could not be found.</p>
          <button className="button primary" onClick={() => navigate(-1)}>
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!isAuthorized()) {
    return (
      <div className="page-container">
        <div className="error-container">
          <h2>Access Denied</h2>
          <p>You are not authorized to view the QR code for this event.</p>
          <p>Only the event creator or administrators can access this page.</p>
          <button className="button primary" onClick={() => navigate(-1)}>
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!event.enableQrCheckIn) {
    return (
      <div className="page-container">
        <div className="error-container">
          <h2>QR Check-in Not Enabled</h2>
          <p>This event does not have QR check-in enabled.</p>
          <button className="button primary" onClick={() => navigate(-1)}>
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!event.qrCodeImage) {
    return (
      <div className="page-container">
        <div className="error-container">
          <h2>QR Code Not Available</h2>
          <p>The QR code for this event is not available.</p>
          <button className="button primary" onClick={() => navigate(-1)}>
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="qr-code-page">
        <div className="page-header">
          <h1>QR Code for {event.title}</h1>
          <button className="button secondary" onClick={() => navigate(-1)}>
            ← Back to Event
          </button>
        </div>

        <div className="qr-code-container">
          <div className="event-info">
            <h2>{event.title}</h2>
            <p><strong>Date:</strong> {new Date(event.startDate).toLocaleDateString()}</p>
            <p><strong>Time:</strong> {event.startTime} - {event.endTime}</p>
            {event.address && <p><strong>Location:</strong> {event.address}</p>}
          </div>

          <div className="qr-code-display">
            {event.shortCode && (
              <div className="short-code-display" style={{
                marginBottom: '20px',
                textAlign: 'center',
                padding: '15px',
                backgroundColor: '#f8f9fa',
                borderRadius: '8px',
                border: '1px dashed #dee2e6'
              }}>
                <p style={{ margin: 0, fontSize: '14px', color: '#6c757d' }}>Event Short Code</p>
                <p style={{ margin: '5px 0 0', fontSize: '32px', fontWeight: 'bold', fontFamily: 'monospace', letterSpacing: '2px' }}>
                  {event.shortCode}
                </p>
              </div>
            )}
            <img
              src={`data:image/png;base64,${event.qrCodeImage}`}
              alt={`QR Code for ${event.title}`}
              style={{ maxWidth: '100%', height: 'auto' }}
            />
          </div>

          <div className="qr-code-actions">
            <button className="button primary" onClick={handlePrint}>
              🖨️ Print QR Code
            </button>
            <button className="button secondary" onClick={handleDownload}>
              💾 Download as Image
            </button>
          </div>



          <div className="qr-code-info">
            <h3>How to Use</h3>
            <ul>
              <li>Attendees can scan this QR code to check in to the event</li>
              <li>Make sure the QR code is clearly visible and not obstructed</li>
              <li>You can print this QR code or save it as an image for use at the event</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
