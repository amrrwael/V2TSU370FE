import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { apiFetch } from '../../Services/api.js';
import jsQR from 'jsqr';

export default function CheckInButton() {
  const { token, user } = useAuth();
  const [showScanner, setShowScanner] = useState(false);
  const [checkingIn, setCheckingIn] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState(''); // 'success' or 'error'
  const [cameraReady, setCameraReady] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const canvasRef = useRef(null);
  const scanningRef = useRef(false);
  const animationFrameRef = useRef(null);

  // Function to start the camera
  const startCamera = async () => {
    try {
      setCameraReady(false);
      setShowScanner(true);
      
      // Wait for the modal to render before starting camera
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        
        // Wait for video to be ready
        videoRef.current.onloadedmetadata = () => {
          console.log('Video metadata loaded');
          setCameraReady(true);
        };
        
        videoRef.current.onplay = () => {
          console.log('Video started playing');
          setCameraReady(true);
        };
      }
      
      scanningRef.current = true;
    } catch (err) {
      console.error('Camera error:', err);
      setMessage('Could not access camera. Please ensure you have granted camera permissions.');
      setMessageType('error');
      setShowScanner(false);
    }
  };

  // Function to stop the camera
  const stopCamera = () => {
    scanningRef.current = false;
    
    // Stop animation frame
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    
    // Stop video stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        track.stop();
      });
      streamRef.current = null;
    }
    
    // Clear video element
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    
    setCameraReady(false);
    setShowScanner(false);
  };

  // QR code scanning function
  const scanQRCode = () => {
    if (!videoRef.current || 
        !scanningRef.current || 
        videoRef.current.readyState !== 4 || 
        videoRef.current.videoWidth === 0) {
      // Conditions not met, try again
      if (showScanner && scanningRef.current) {
        animationFrameRef.current = requestAnimationFrame(scanQRCode);
      }
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    if (!canvas) return;
    
    const context = canvas.getContext('2d');

    // Set canvas size to match video
    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }
    
    // Draw video frame to canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Get image data for QR scanning
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(imageData.data, imageData.width, imageData.height);

    if (code) {
      console.log('QR code detected:', code.data);
      // QR code detected
      scanningRef.current = false;
      handleScan(code.data);
    } else {
      // Continue scanning
      if (showScanner && scanningRef.current) {
        animationFrameRef.current = requestAnimationFrame(scanQRCode);
      }
    }
  };

  // Start scanning when camera is ready
  useEffect(() => {
    if (showScanner && cameraReady && videoRef.current) {
      console.log('Starting QR scanner...');
      scanQRCode();
    }
    
    return () => {
      // Cleanup on unmount
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [showScanner, cameraReady]);

  // Auto-close scanner when component unmounts
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Function to handle scanned QR code
  const handleScan = async (qrData) => {
    if (!qrData) return;
    
    setCheckingIn(true);
    setMessage('');
    
    try {
      console.log('Scanned QR data:', qrData);
      
      // Extract short code from QR data
      let shortCode = qrData;
      
      // Handle different formats:
      // 1. Just the short code: "ABC123"
      // 2. Full URL: "http://localhost:5173/api/Event/by-shortcode/ABC123" or similar
      if (qrData.includes('/')) {
        // If it's a URL with our endpoint, extract the short code
        if (qrData.includes('/by-shortcode/')) {
          const parts = qrData.split('/by-shortcode/');
          if (parts.length > 1) {
            shortCode = parts[1].split('?')[0].split('#')[0]; // Remove query params and fragments
          }
        } 
        // If it's any other URL, try to find the short code at the end
        else {
          const urlParts = qrData.split('/');
          // Find the part that looks like a short code (6 characters, alphanumeric)
          for (let i = urlParts.length - 1; i >= 0; i--) {
            const part = urlParts[i];
            if (part && part.length === 6 && /^[A-Z0-9]+$/.test(part)) {
              shortCode = part;
              break;
            }
          }
        }
      }
      
      // Validate that we have a proper short code
      if (!shortCode || shortCode.length !== 6 || !/^[A-Z0-9]+$/.test(shortCode)) {
        throw new Error('Invalid QR code format. Please make sure you are scanning a valid event QR code.');
      }
      
      console.log('Extracted short code:', shortCode);
      
      // First, get the event by short code
      console.log('Fetching event data...');
      let eventData;
      try {
        eventData = await apiFetch(`/api/Event/by-shortcode/${shortCode}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Event data:', eventData);
      } catch (err) {
        console.error('Error fetching event data:', err);
        throw new Error(`Failed to fetch event data: ${err.message}`);
      }
      
      // Then check if user is registered and accepted for this event
      console.log('Fetching user applications...');
      let applications;
      try {
        applications = await apiFetch(`/api/Application/user/${eventData.eventId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Applications:', applications);
      } catch (err) {
        console.error('Error fetching applications:', err);
        throw new Error(`Failed to fetch applications: ${err.message}`);
      }
      
      // Find accepted application (either volunteer or attendee)
      const acceptedApplication = applications.find(app => 
        app.status === 'Accepted' && 
        (app.applicationType === 0 || app.applicationType === 1)
      );
      
      console.log('Accepted application:', acceptedApplication);
      
      if (!acceptedApplication) {
        setMessage('You are not registered or accepted for this event.');
        setMessageType('error');
        setCheckingIn(false);
        stopCamera();
        return;
      }
      
      // Check if user already checked in
      try {
        console.log('Checking check-in status...');
        const checkInStatus = await apiFetch(`/api/CheckIn/status/${eventData.eventId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        console.log('Check-in status:', checkInStatus);
        if (checkInStatus && checkInStatus.isCheckedIn) {
          setMessage('You have already checked in for this event.');
          setMessageType('error');
          setCheckingIn(false);
          stopCamera();
          return;
        }
      } catch (err) {
        // If check-in status check fails, continue with check-in
        console.log('Could not check existing check-in status, proceeding with check-in');
      }
      
      // Perform check-in
      console.log('Performing check-in...');
      const checkInData = {
        EventId: eventData.eventId,
      };
      
      let checkInResult;
      try {
        checkInResult = await apiFetch('/api/CheckIn', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(checkInData)
        });
        console.log('Check-in result:', checkInResult);
      } catch (err) {
        console.error('Error during check-in:', err);
        throw new Error(`Check-in failed: ${err.message}`);
      }
      
      // Success message based on application type
      const applicationTypeText = acceptedApplication.applicationType === 0 ? 'Volunteer' : 'Attendee';
      setMessage(`Successfully checked in as ${applicationTypeText}!`);
      setMessageType('success');
      
    } catch (err) {
      console.error('Check-in error:', err);
      setMessage(`Check-in failed: ${err.message}`);
      setMessageType('error');
    } finally {
      setCheckingIn(false);
      stopCamera();
    }
  };

  // Simulate scanning by entering short code manually
  const handleManualScan = () => {
    const shortCode = prompt('Enter event short code:');
    if (shortCode) {
      handleScan(shortCode);
    }
  };

  // Close scanner and clear message
  const handleClose = () => {
    stopCamera();
    setMessage('');
  };

  return (
    <>
      <button 
        className="checkin-button"
        onClick={startCamera}
        title="Check In"
        disabled={checkingIn}
      >
        {checkingIn ? '⏳ Checking...' : 'Check In'}
      </button>
      
      {showScanner && (
        <div className="scanner-modal">
          <div className="scanner-content">
            <div className="scanner-header">
              <h3>Scan QR Code</h3>
              <button className="close-button" onClick={handleClose}>×</button>
            </div>
            
            <div className="scanner-video-container">
              <video 
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="scanner-video"
                style={{ 
                  width: '100%', 
                  height: 'auto',
                  backgroundColor: '#000'
                }}
              />
              
              {!cameraReady && (
                <div className="camera-loading">
                  <div className="spinner"></div>
                  <p>Initializing camera...</p>
                </div>
              )}
              
              <div className="scanner-overlay">
                <div className="scanner-frame"></div>
              </div>
            </div>
            
            <div className="scanner-instructions">
              <p>Point your camera at the event QR code</p>
              <button 
                className="button secondary"
                onClick={handleManualScan}
                disabled={checkingIn}
              >
                Enter Code Manually
              </button>
            </div>
            
            {checkingIn && (
              <div className="scanner-loading">
                <div className="spinner"></div>
                <p>Processing check-in...</p>
              </div>
            )}
          </div>
        </div>
      )}
      
      <canvas ref={canvasRef} style={{ display: 'none' }} />
      
      {message && (
        <div className={`message-toast ${messageType}`}>
          <div className="message-content">
            <span>{message}</span>
            <button className="close-message" onClick={() => setMessage('')}>×</button>
          </div>
        </div>
      )}

      <style jsx>{`
        .scanner-modal {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }
        
        .scanner-content {
          background: white;
          border-radius: 12px;
          padding: 20px;
          max-width: 90vw;
          max-height: 90vh;
          width: 400px;
          position: relative;
        }
        
        .scanner-header {
          display: flex;
          justify-content: between;
          align-items: center;
          margin-bottom: 15px;
        }
        
        .scanner-video-container {
          position: relative;
          width: 100%;
          height: 300px;
          overflow: hidden;
          border-radius: 8px;
          background: #000;
        }
        
        .scanner-video {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        
        .camera-loading {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: white;
          background: rgba(0, 0, 0, 0.7);
        }
        
        .scanner-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          pointer-events: none;
        }
        
        .scanner-frame {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 200px;
          height: 200px;
          border: 2px solid #00ff00;
          border-radius: 8px;
        }
        
        .scanner-instructions {
          text-align: center;
          margin-top: 15px;
        }
        
        .scanner-loading {
          text-align: center;
          margin-top: 15px;
        }
        
        .spinner {
          border: 3px solid #f3f3f3;
          border-top: 3px solid #007bff;
          border-radius: 50%;
          width: 20px;
          height: 20px;
          animation: spin 1s linear infinite;
          display: inline-block;
          margin-right: 10px;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        .message-toast {
          position: fixed;
          bottom: 20px;
          left: 50%;
          transform: translateX(-50%);
          padding: 12px 20px;
          border-radius: 8px;
          z-index: 1001;
          max-width: 90vw;
        }
        
        .message-toast.success {
          background: #d4edda;
          color: #155724;
          border: 1px solid #c3e6cb;
        }
        
        .message-toast.error {
          background: #f8d7da;
          color: #721c24;
          border: 1px solid #f5c6cb;
        }
        
        .message-content {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        
        .close-button, .close-message {
          background: none;
          border: none;
          font-size: 20px;
          cursor: pointer;
          padding: 0;
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
      `}</style>
    </>
  );
}