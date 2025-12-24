import React, { useState, useEffect } from "react";
import { achievementService } from "../../Services/api";
import { useAuth } from "../../context/AuthContext";
import "../../styles/AchievementManager.css";

// SVG Icons matching EventCard style
const Icons = {
  Trophy: () => (
    <svg className="price-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path>
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path>
      <path d="M4 22h16"></path>
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"></path>
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"></path>
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"></path>
    </svg>
  ),
  Edit: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
    </svg>
  ),
  Delete: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="3 6 5 6 21 6"></polyline>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
      <line x1="10" y1="11" x2="10" y2="17"></line>
      <line x1="14" y1="11" x2="14" y2="17"></line>
    </svg>
  ),
  Save: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
      <polyline points="17 21 17 13 7 13 7 21"></polyline>
      <polyline points="7 3 7 8 15 8"></polyline>
    </svg>
  ),
  Cancel: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  ),
  Plus: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  ),
  Calendar: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
      <line x1="16" y1="2" x2="16" y2="6"></line>
      <line x1="8" y1="2" x2="8" y2="6"></line>
      <line x1="3" y1="10" x2="21" y2="10"></line>
    </svg>
  ),
  Users: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
      <circle cx="9" cy="7" r="4"></circle>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
      <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
    </svg>
  ),
  Coins: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9"></circle>
      <path d="M9 9h.01"></path>
      <path d="M15 9h.01"></path>
      <path d="M9 15h6"></path>
      <path d="M12 12h.01"></path>
    </svg>
  ),
  CheckCircle: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
      <polyline points="22 4 12 14.01 9 11.01"></polyline>
    </svg>
  )
};

// Type descriptions for help text
const typeDescriptions = {
  0: "Awarded when a user reaches a certain number of attendee requests",
  1: "Awarded when a user attends a specific number of events",
  2: "Awarded when a user attends a specific event",
  3: "Awarded when a user volunteers for a certain number of events",
  4: "Awarded when a user reaches total attendance count across all events",
  6: "Awarded when a user reaches a specific coin balance"
};

const typeLabels = {
  0: "Attendee Requests Count",
  1: "Events Attended Count",
  2: "Specific Event Attended",
  3: "Volunteered Events Count",
  4: "Total Events Attended",
  6: "Coin Balance"
};

export default function AchievementManager() {
  const { token } = useAuth();
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    Name: "",
    Description: "",
    ImageUrl: "",
    Type: 0,
    RequiredCount: "",
    RequiredEventId: "",
    RequiredCoinBalance: "",
    IsActive: true,
  });

  useEffect(() => {
    loadAchievements();
  }, []);

  const loadAchievements = async () => {
    try {
      setLoading(true);
      const data = await achievementService.getAllAchievements(token);
      setAchievements(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load achievements");
    } finally {
      setLoading(false);
    }
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : 
              (type === "number" ? (value === "" ? "" : Number(value)) : value),
    }));
  };

  const buildCleanDto = () => {
    const dto = {
      Name: form.Name,
      Description: form.Description,
      ImageUrl: form.ImageUrl,
      Type: Number(form.Type),
      IsActive: form.IsActive,
    };

    const typeNum = Number(form.Type);
    
    switch (typeNum) {
      case 0: // Attendee Requests Count
      case 1: // Events Attended Count
      case 3: // Volunteered Events Count
      case 4: // Total Events Attended
        dto.RequiredCount = form.RequiredCount ? Number(form.RequiredCount) : 0;
        break;
      
      case 2: // Specific Event Attended
        dto.RequiredEventId = form.RequiredEventId || null;
        break;
      
      case 6: // Coin Balance
        dto.RequiredCoinBalance = form.RequiredCoinBalance ? Number(form.RequiredCoinBalance) : 0;
        break;
      
      default:
        // No additional fields
        break;
    }

    return dto;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.Name.trim()) {
      setError("Achievement name is required");
      return;
    }

    const dto = buildCleanDto();
    
    try {
      setError("");
      if (editingId) {
        await achievementService.updateAchievement(token, editingId, dto);
      } else {
        await achievementService.createAchievement(token, dto);
      }

      setEditingId(null);
      resetForm();
      loadAchievements();
    } catch (err) {
      setError(err.message || `Failed to ${editingId ? "update" : "create"} achievement`);
    }
  };

  const resetForm = () => {
    setForm({
      Name: "",
      Description: "",
      ImageUrl: "",
      Type: 0,
      RequiredCount: "",
      RequiredEventId: "",
      RequiredCoinBalance: "",
      IsActive: true,
    });
  };

  const handleEdit = (achievement) => {
    setEditingId(achievement.id);
    setForm({
      Name: achievement.name || "",
      Description: achievement.description || "",
      ImageUrl: achievement.imageUrl || "",
      Type: achievement.type || 0,
      RequiredCount: achievement.requiredCount || "",
      RequiredEventId: achievement.requiredEventId || "",
      RequiredCoinBalance: achievement.requiredCoinBalance || "",
      IsActive: achievement.isActive !== undefined ? achievement.isActive : true,
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this achievement?")) return;

    try {
      await achievementService.deleteAchievement(token, id);
      loadAchievements();
    } catch (err) {
      setError(err.message || "Failed to delete achievement");
    }
  };

  const handleCancelEdit = () => {
    resetForm();
    setEditingId(null);
  };

  const getTypeBadgeClass = (type) => {
    const typeNum = Number(type);
    if (typeNum === 2) return "event";
    if (typeNum === 6) return "coin";
    return "count";
  };

  const getTypeIcon = (type) => {
    const typeNum = Number(type);
    if (typeNum === 2) return <Icons.Calendar />;
    if (typeNum === 6) return <Icons.Coins />;
    return <Icons.Users />;
  };

  const defaultImage = "https://images.unsplash.com/photo-1492707892479-7bc8d5a4ee93?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80";

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading achievements...</p>
      </div>
    );
  }

  return (
    <div className="achievement-manager">
      <h3>{editingId ? "Edit Achievement" : "Create Achievement"}</h3>

      {error && (
        <div className="error-container">
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="achievement-form">
        <div className="form-section">
          <h4>Basic Information</h4>
          
          <div className="form-row">
            <div className="form-group">
              <label>Name *</label>
              <input 
                type="text" 
                name="Name" 
                value={form.Name} 
                onChange={handleFormChange} 
                required 
                placeholder="Enter achievement name"
              />
            </div>

            <div className="form-group">
              <label>Type</label>
              <select name="Type" value={form.Type} onChange={handleFormChange}>
                {Object.entries(typeLabels).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
              <div className="type-description">
                <h5>Description</h5>
                <p>{typeDescriptions[form.Type]}</p>
              </div>
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea 
              name="Description" 
              value={form.Description} 
              onChange={handleFormChange} 
              rows="3"
              placeholder="Enter achievement description"
            />
          </div>

          <div className="form-group">
            <label>Image URL</label>
            <input 
              type="text" 
              name="ImageUrl" 
              value={form.ImageUrl} 
              onChange={handleFormChange} 
              placeholder="https://example.com/image.jpg"
            />
            <div className="help-text">Optional. Leave empty for default trophy image.</div>
          </div>
        </div>

        <div className="form-section">
          <h4>Achievement Requirements</h4>
          
          {[0, 1, 3, 4].includes(Number(form.Type)) && (
            <div className="form-group">
              <label>Required Count *</label>
              <input 
                type="number" 
                name="RequiredCount" 
                value={form.RequiredCount} 
                onChange={handleFormChange} 
                min="1"
                required={[0, 1, 3, 4].includes(Number(form.Type))}
                placeholder="Enter required count"
              />
              <div className="help-text">
                {form.Type == 0 && "Number of attendee requests required"}
                {form.Type == 1 && "Number of events to attend"}
                {form.Type == 3 && "Number of volunteer events required"}
                {form.Type == 4 && "Total attendance count required"}
              </div>
            </div>
          )}

          {Number(form.Type) === 2 && (
            <div className="form-group">
              <label>Required Event ID *</label>
              <input 
                type="text" 
                name="RequiredEventId" 
                value={form.RequiredEventId} 
                onChange={handleFormChange} 
                required={Number(form.Type) === 2}
                placeholder="Enter event ID"
              />
              <div className="help-text">The specific event ID that must be attended</div>
            </div>
          )}

          {Number(form.Type) === 6 && (
            <div className="form-group">
              <label>Required Coin Balance *</label>
              <input 
                type="number" 
                name="RequiredCoinBalance" 
                value={form.RequiredCoinBalance} 
                onChange={handleFormChange} 
                min="0"
                required={Number(form.Type) === 6}
                placeholder="Enter coin balance"
              />
              <div className="help-text">Minimum coin balance required to earn this achievement</div>
            </div>
          )}
        </div>

        <div className="form-section">
          <h4>Status</h4>
          <div className="checkbox-group">
            <input 
              type="checkbox"
              name="IsActive"
              id="IsActive"
              checked={form.IsActive}
              onChange={handleFormChange}
            />
            <label htmlFor="IsActive">Active (available for users to earn)</label>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="button primary">
            {editingId ? (
              <>
                <Icons.Save /> Update Achievement
              </>
            ) : (
              <>
                <Icons.Plus /> Create Achievement
              </>
            )}
          </button>

          {editingId && (
            <button 
              type="button" 
              className="button secondary" 
              onClick={handleCancelEdit}
            >
              <Icons.Cancel /> Cancel
            </button>
          )}
        </div>
      </form>

      <h3>Achievements ({achievements.length})</h3>

      {achievements.length === 0 ? (
        <div className="no-achievements">
          <h3>No achievements found</h3>
          <p>Create your first achievement using the form above.</p>
        </div>
      ) : (
        <div className="achievements-grid-admin">
          {achievements.map((achievement) => (
            <div key={achievement.id} className="achievement-card-admin">
              <div className="achievement-image-container">
                {achievement.imageUrl ? (
                  <img
                    src={`${import.meta.env.VITE_API_BASE_URL || ''}${achievement.imageUrl}`}
                    alt={achievement.name}
                    className="achievement-image"
                    onError={(e) => {
                      e.target.src = defaultImage;
                    }}
                  />
                ) : (
                  <div className="achievement-image-fallback">
                    <Icons.Trophy />
                  </div>
                )}
              </div>

              <div className="achievement-content">
                <div className="achievement-header">
                  <h4 className="achievement-title">{achievement.name}</h4>
                  <span className={`achievement-type-badge ${getTypeBadgeClass(achievement.type)}`}>
                    {getTypeIcon(achievement.type)}
                    {typeLabels[achievement.type]?.split(" ")[0]}
                  </span>
                </div>

                <div className="achievement-description">
                  {achievement.description || "No description provided"}
                </div>

                <div className="achievement-requirements">
                  <div className="requirement-item">
                    <span className="requirement-label">Type:</span>
                    <span className="requirement-value">{typeLabels[achievement.type]}</span>
                  </div>

                  {achievement.requiredCount !== null && (
                    <div className="requirement-item">
                      <span className="requirement-label">Required:</span>
                      <span className="requirement-value">{achievement.requiredCount}</span>
                    </div>
                  )}

                  {achievement.requiredEventId && (
                    <div className="requirement-item">
                      <span className="requirement-label">Event ID:</span>
                      <span className="requirement-value">{achievement.requiredEventId}</span>
                    </div>
                  )}

                  {achievement.requiredCoinBalance !== null && (
                    <div className="requirement-item">
                      <span className="requirement-label">Coins Required:</span>
                      <span className="requirement-value">{achievement.requiredCoinBalance}</span>
                    </div>
                  )}

                  <div className="requirement-item">
                    <span className="requirement-label">Status:</span>
                    <span className={`status-badge ${achievement.isActive ? 'active' : 'inactive'}`}>
                      {achievement.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>

                <div className="achievement-actions">
                  <button 
                    className="button secondary small"
                    onClick={() => handleEdit(achievement)}
                  >
                    <Icons.Edit /> Edit
                  </button>

                  <button 
                    className="button danger small"
                    onClick={() => handleDelete(achievement.id)}
                  >
                    <Icons.Delete /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}