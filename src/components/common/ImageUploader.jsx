import React, { useState, useRef } from 'react';
import './ImageUploader.css';

// SVG Icons
const Icons = {
  Upload: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  ),
  Image: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  ),
  Cloud: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
    </svg>
  ),
  Link: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  ),
  Camera: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  ),
  X: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
};

const ImageUploader = ({ onImageSelect, initialImage = null, label = "Cover Image" }) => {
  const [selectedImage, setSelectedImage] = useState(initialImage);
  const [driveUrl, setDriveUrl] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert('Please select a valid image file (JPG, PNG, GIF, or WebP)');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size should be less than 5MB');
      return;
    }

    setLoading(true);
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const base64String = e.target.result;
      setSelectedImage(base64String);
      setLoading(false);
      
      onImageSelect({
        image: base64String,
        type: 'base64',
        fileName: file.name
      });
    };
    
    reader.onerror = () => {
      alert('Error reading file. Please try again.');
      setLoading(false);
    };
    
    reader.readAsDataURL(file);
  };

  const handleGoogleDriveSelect = async () => {
    if (!driveUrl.trim()) {
      alert('Please enter a Google Drive URL');
      return;
    }

    if (!driveUrl.includes('drive.google.com')) {
      alert('Please enter a valid Google Drive URL');
      return;
    }

    setLoading(true);
    try {
      // Convert Google Drive URL to direct link
      let directUrl = driveUrl;
      const fileIdMatch = driveUrl.match(/\/file\/d\/([^\/]+)/);
      if (fileIdMatch) {
        directUrl = `https://drive.google.com/uc?export=download&id=${fileIdMatch[1]}`;
      }

      // Fetch and validate image
      const response = await fetch(directUrl);
      if (!response.ok) throw new Error('Failed to fetch image');
      
      const blob = await response.blob();
      if (!blob.type.startsWith('image/')) {
        throw new Error('The selected file is not an image');
      }

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target.result);
        onImageSelect({
          image: driveUrl,
          type: 'url',
          fileName: 'google_drive_image.jpg'
        });
      };
      reader.readAsDataURL(blob);
    } catch (error) {
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleExternalUrlSelect = async () => {
    if (!externalUrl.trim()) {
      alert('Please enter an image URL');
      return;
    }

    try {
      new URL(externalUrl);
    } catch {
      alert('Please enter a valid URL');
      return;
    }

    setLoading(true);
    try {
      // Fetch and validate image
      const response = await fetch(externalUrl);
      if (!response.ok) throw new Error('Failed to fetch image');
      
      const blob = await response.blob();
      if (!blob.type.startsWith('image/')) {
        throw new Error('The URL does not point to an image');
      }

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target.result);
        onImageSelect({
          image: externalUrl,
          type: 'url',
          fileName: new URL(externalUrl).pathname.split('/').pop() || 'image.jpg'
        });
      };
      reader.readAsDataURL(blob);
    } catch (error) {
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setDriveUrl('');
    setExternalUrl('');
    onImageSelect(null);
  };

  const openFilePicker = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="image-uploader">
      <div className="upload-header">
        <Icons.Image className="upload-icon" />
        <h4>{label}</h4>
      </div>

      {/* Preview Section */}
      <div className="preview-section">
        <div className="image-preview">
          {selectedImage ? (
            <>
              <img 
                src={selectedImage} 
                alt="Preview" 
                className="preview-image"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJjdXJyZW50Q29sb3IiIHN0cm9rZS13aWR0aD0iMiI+PHJlY3QgeD0iMyIgeT0iMyIgd2lkdGg9IjE4IiBoZWlnaHQ9IjE4IiByeD0iMiI+PC9yZWN0PjxjaXJjbGUgY3g9IjguNSIgY3k9IjguNSIgcj0iMS41Ij48L2NpcmNsZT48cG9seWxpbmUgcG9pbnRzPSIyMSAxNSAxNiAxMCA1IDIxIj48L3BvbHlsaW5lPjwvc3ZnPg==';
                }}
              />
              <button 
                type="button" 
                className="remove-btn"
                onClick={handleRemoveImage}
                disabled={loading}
                title="Remove image"
              >
                <Icons.X />
              </button>
            </>
          ) : (
            <div className="preview-placeholder">
              <Icons.Camera />
              <p>No image selected</p>
              <p style={{ fontSize: '12px', marginTop: '4px' }}>Choose an image below</p>
            </div>
          )}
        </div>
      </div>

      {/* Upload Options */}
      <div className="upload-options">
        {/* Option 1: Local Upload */}
        <div className="upload-option">
          <div className="option-header">
            <Icons.Upload className="option-icon" />
            <h5>Upload from Device</h5>
          </div>
          <div className="option-content">
            <div className="file-input-wrapper">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept="image/*"
                disabled={loading}
              />
              <button
                type="button"
                className={`upload-btn ${loading ? 'loading' : ''}`}
                onClick={openFilePicker}
                disabled={loading}
              >
                <Icons.Upload />
                {loading ? 'Uploading...' : 'Choose File'}
              </button>
            </div>
            <p className="help-text">Supports JPG, PNG, GIF, WebP • Max 5MB</p>
          </div>
        </div>

        {/* Option 2: Google Drive */}
        <div className="upload-option">
          <div className="option-header">
            <Icons.Cloud className="option-icon" />
            <h5>Google Drive</h5>
          </div>
          <div className="option-content">
            <div className="url-input">
              <input
                type="text"
                value={driveUrl}
                onChange={(e) => setDriveUrl(e.target.value)}
                placeholder="Paste Google Drive link"
                disabled={loading}
              />
              <button
                type="button"
                className={`upload-btn ${loading ? 'loading' : ''}`}
                onClick={handleGoogleDriveSelect}
                disabled={loading || !driveUrl.trim()}
              >
                <Icons.Cloud />
                {loading ? 'Loading...' : 'Use'}
              </button>
            </div>
            <p className="help-text">Paste a shareable Google Drive link</p>
          </div>
        </div>

        {/* Option 3: External URL */}
        <div className="upload-option">
          <div className="option-header">
            <Icons.Link className="option-icon" />
            <h5>External URL</h5>
          </div>
          <div className="option-content">
            <div className="url-input">
              <input
                type="text"
                value={externalUrl}
                onChange={(e) => setExternalUrl(e.target.value)}
                placeholder="Paste direct image URL"
                disabled={loading}
              />
              <button
                type="button"
                className={`upload-btn ${loading ? 'loading' : ''}`}
                onClick={handleExternalUrlSelect}
                disabled={loading || !externalUrl.trim()}
              >
                <Icons.Link />
                {loading ? 'Loading...' : 'Use'}
              </button>
            </div>
            <p className="help-text">Use any public image URL</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageUploader;