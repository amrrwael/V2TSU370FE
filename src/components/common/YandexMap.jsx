import React, { useEffect, useState, useRef, useCallback } from 'react';
import '../../styles/YandexMap.css';
const YandexMap = ({ 
  onLocationSelect, 
  initialLatitude = '', 
  initialLongitude = '',
  initialAddress = '',
  height = '400px',
  showAddressField = true,
  mapId = 'yandex-map'
}) => {
  const [mapLoaded, setMapLoaded] = useState(false);
  const [error, setError] = useState('');
  const [address, setAddress] = useState(initialAddress);
  const [latitude, setLatitude] = useState(initialLatitude);
  const [longitude, setLongitude] = useState(initialLongitude);
  
  const mapRef = useRef(null);
  const placemarkRef = useRef(null);

  // Load Yandex Maps API
  useEffect(() => {
    if (window.ymaps && window.ymaps.isReady) {
      setMapLoaded(true);
      initializeMap();
      return;
    }

    // Check if script is already loading
    if (document.querySelector('script[src*="api-maps.yandex.ru"]')) {
      const checkInterval = setInterval(() => {
        if (window.ymaps && window.ymaps.isReady) {
          clearInterval(checkInterval);
          setMapLoaded(true);
          initializeMap();
        }
      }, 100);
      
      return () => clearInterval(checkInterval);
    }

    const script = document.createElement('script');
    script.src = 'https://api-maps.yandex.ru/2.1/?apikey=5f79b8fc-598a-465f-af65-5c61b31fb855&lang=en_US';
    script.async = true;
    
    script.onload = () => {
      window.ymaps.ready(() => {
        setMapLoaded(true);
        initializeMap();
      });
    };
    
    script.onerror = () => {
      console.error('Failed to load Yandex Maps API');
      setError('Failed to load Yandex Maps. Please check your internet connection.');
    };
    
    document.head.appendChild(script);
  }, []);

  // Initialize map once API is loaded
  const initializeMap = useCallback(() => {
    if (!window.ymaps || !mapRef.current) {
      return;
    }

    try {
      // Destroy existing map if present
      if (window.yandexMapInstances && window.yandexMapInstances[mapId]) {
        window.yandexMapInstances[mapId].destroy();
      }

      const map = new window.ymaps.Map(mapRef.current, {
        center: [56.46, 84.94], // Default center (Tomsk)
        zoom: 10,
        controls: ['zoomControl', 'searchControl', 'typeSelector', 'fullscreenControl']
      });

      // Store map instance globally for cleanup
      if (!window.yandexMapInstances) {
        window.yandexMapInstances = {};
      }
      window.yandexMapInstances[mapId] = map;

      // Add click handler for location selection
      map.events.add('click', handleMapClick);

      // If initial coordinates are provided, add placemark
      if (initialLatitude && initialLongitude) {
        addPlacemark([parseFloat(initialLatitude), parseFloat(initialLongitude)], map);
      }

      // Configure search control
      const searchControl = map.controls.get('searchControl');
      if (searchControl) {
        searchControl.events.add('resultselect', async (e) => {
          const results = searchControl.getResultsArray();
          const selectedResult = results[e.get('index')];
          const coords = selectedResult.geometry.getCoordinates();
          
          const address = selectedResult.properties.get('name');
          handleLocationUpdate(coords, address, map);
        });
      }

    } catch (error) {
      console.error('Error initializing map:', error);
      setError('Failed to initialize map. Please try again.');
    }
  }, [mapId, initialLatitude, initialLongitude]);

  // Handle map click
  const handleMapClick = async (e) => {
    if (!window.ymaps || !window.yandexMapInstances || !window.yandexMapInstances[mapId]) {
      return;
    }

    const coords = e.get('coords');
    const map = window.yandexMapInstances[mapId];
    
    try {
      // Get address from coordinates
      const geocoder = await window.ymaps.geocode(coords);
      const firstGeoObject = geocoder.geoObjects.get(0);
      const address = firstGeoObject ? firstGeoObject.getAddressLine() : '';
      
      handleLocationUpdate(coords, address, map);
    } catch (err) {
      console.error('Geocoding failed:', err);
      handleLocationUpdate(coords, '', map);
    }
  };

  // Update location and add placemark
  const handleLocationUpdate = (coords, addressText, map) => {
    const lat = parseFloat(coords[0]).toFixed(6);
    const lng = parseFloat(coords[1]).toFixed(6);
    
    setLatitude(lat);
    setLongitude(lng);
    setAddress(addressText);
    
    // Add or update placemark
    addPlacemark(coords, map);
    
    // Call parent callback
    if (onLocationSelect) {
      onLocationSelect({
        latitude: lat,
        longitude: lng,
        address: addressText
      });
    }
  };

  // Add or update placemark on map
  const addPlacemark = (coords, map) => {
    if (placemarkRef.current) {
      map.geoObjects.remove(placemarkRef.current);
    }
    
    const placemark = new window.ymaps.Placemark(coords, {
      hintContent: 'Event Location',
      balloonContent: 'Selected location'
    });
    
    placemarkRef.current = placemark;
    map.geoObjects.add(placemark);
    map.setCenter(coords, 15); // Zoom to location
  };

  // Manual coordinate input handler
  const handleManualCoordinateChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'latitude') {
      setLatitude(value);
    } else if (name === 'longitude') {
      setLongitude(value);
    }
    
    // If both coordinates are provided and valid, update map
    if (latitude && longitude && window.yandexMapInstances && window.yandexMapInstances[mapId]) {
      const coords = [parseFloat(latitude), parseFloat(longitude)];
      const map = window.yandexMapInstances[mapId];
      addPlacemark(coords, map);
      
      if (onLocationSelect) {
        onLocationSelect({
          latitude,
          longitude,
          address
        });
      }
    }
  };

  // Manual address input handler
  const handleAddressChange = (e) => {
    setAddress(e.target.value);
    
    if (onLocationSelect) {
      onLocationSelect({
        latitude,
        longitude,
        address: e.target.value
      });
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (window.yandexMapInstances && window.yandexMapInstances[mapId]) {
        window.yandexMapInstances[mapId].destroy();
        delete window.yandexMapInstances[mapId];
      }
    };
  }, [mapId]);

  return (
    <div className="yandex-map-container">
      <div className="map-instructions">
        <p><strong>Click anywhere on the map to select the event location</strong></p>
        <p className="help-text">
          You can also use the search bar on the map to find locations by name or address
        </p>
      </div>
      
      {/* Map Container */}
      <div 
        ref={mapRef} 
        id={mapId}
        className="interactive-map-container"
        style={{ height }}
      />
      
      {!mapLoaded && !error && (
        <div className="map-loading">
          Loading map... If this takes too long, please check your internet connection.
        </div>
      )}
      
      {error && (
        <div className="map-error">
          <p>{error}</p>
          <p>Please refresh the page or check your internet connection.</p>
        </div>
      )}
      
      {/* Coordinate Display */}
      <div className="coordinate-display">
        <div className="coordinate-field">
          <label htmlFor={`${mapId}-latitude`}>Latitude:</label>
          <input
            type="number"
            id={`${mapId}-latitude`}
            name="latitude"
            value={latitude}
            onChange={handleManualCoordinateChange}
            step="0.000001"
            placeholder="e.g., 55.7558"
          />
        </div>
        
        <div className="coordinate-field">
          <label htmlFor={`${mapId}-longitude`}>Longitude:</label>
          <input
            type="number"
            id={`${mapId}-longitude`}
            name="longitude"
            value={longitude}
            onChange={handleManualCoordinateChange}
            step="0.000001"
            placeholder="e.g., 37.6173"
          />
        </div>
      </div>
      
      {/* Address Display */}
      {showAddressField && (
        <div className="address-field">
          <label htmlFor={`${mapId}-address`}>Address:</label>
          <input
            type="text"
            id={`${mapId}-address`}
            name="address"
            value={address}
            onChange={handleAddressChange}
            placeholder="Address will be filled automatically when you click on map"
          />
        </div>
      )}
    </div>
  );
};

export default YandexMap;