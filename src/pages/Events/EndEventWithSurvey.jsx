import React, { useState } from 'react';
import { apiFetch } from '../../Services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import '../../styles/EndEventWithSurvey.css';

// SVG Icons
const Icons = {
  Plus: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 5v14M5 12h14" />
    </svg>
  ),
  X: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  ),
  Alert: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="12" y1="8" x2="12" y2="12"></line>
      <line x1="12" y1="16" x2="12.01" y2="16"></line>
    </svg>
  ),
  Survey: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
      <polyline points="14 2 14 8 20 8"></polyline>
      <line x1="16" y1="13" x2="8" y2="13"></line>
      <line x1="16" y1="17" x2="8" y2="17"></line>
      <polyline points="10 9 9 9 8 9"></polyline>
    </svg>
  ),
  CalendarCheck: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
      <line x1="16" y1="2" x2="16" y2="6"></line>
      <line x1="8" y1="2" x2="8" y2="6"></line>
      <line x1="3" y1="10" x2="21" y2="10"></line>
      <path d="M9 16l2 2 4-4"></path>
    </svg>
  )
};

export default function EndEventWithSurvey({ eventId, eventTitle, onClose, onEventEnded }) {
  const { token } = useAuth();
  const [step, setStep] = useState(1); // 1: Confirm, 2: Survey setup, 3: Success
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [endWithoutSurvey, setEndWithoutSurvey] = useState(false);
  
  // Survey state
  const [createSurvey, setCreateSurvey] = useState(true);
  const [surveyTitle, setSurveyTitle] = useState('');
  const [questions, setQuestions] = useState([{ content: '', orderIndex: 0 }]);
  const [surveyCreated, setSurveyCreated] = useState(false);
  const [createdSurveyId, setCreatedSurveyId] = useState(null);

  // Initialize survey title with event name
  React.useEffect(() => {
    if (eventTitle) {
      setSurveyTitle(`Post-Event Feedback: ${eventTitle}`);
    }
  }, [eventTitle]);

  const handleEndEvent = async () => {
    if (endWithoutSurvey) {
      await endEventOnly();
    } else if (step === 1) {
      setStep(2);
    } else if (step === 2) {
      await endEventWithSurvey();
    }
  };

  const endEventOnly = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await apiFetch(`/api/Event/${eventId}/end`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({})
      });

      if (onEventEnded) {
        onEventEnded({
          surveyCreated: false,
          surveyId: null
        });
      }
      
      setStep(3);
    } catch (err) {
      setError(err.message || 'Failed to end event');
    } finally {
      setLoading(false);
    }
  };

  const endEventWithSurvey = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Validate survey questions
      const validQuestions = questions.filter(q => q.content.trim() !== '');
      if (validQuestions.length === 0) {
        setError('Please add at least one survey question');
        return;
      }

      const endEventDto = {
        createFeedbackSurvey: true,
        questions: validQuestions.map((q, index) => ({
          content: q.content,
          orderIndex: index
        }))
      };

      const response = await apiFetch(`/api/Event/${eventId}/end`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(endEventDto)
      });

      // Check if survey was created
      if (response.surveyCreated && response.surveyId) {
        setSurveyCreated(true);
        setCreatedSurveyId(response.surveyId);
      }

      if (onEventEnded) {
        onEventEnded({
          surveyCreated: response.surveyCreated,
          surveyId: response.surveyId
        });
      }
      
      setStep(3);
    } catch (err) {
      setError(err.message || 'Failed to end event with survey');
    } finally {
      setLoading(false);
    }
  };

  const addQuestion = () => {
    setQuestions([...questions, { content: '', orderIndex: questions.length }]);
  };

  const removeQuestion = (index) => {
    if (questions.length > 1) {
      const newQuestions = questions.filter((_, i) => i !== index);
      // Re-index the questions
      setQuestions(newQuestions.map((q, i) => ({ ...q, orderIndex: i })));
    }
  };

  const updateQuestion = (index, content) => {
    const newQuestions = [...questions];
    newQuestions[index] = { ...newQuestions[index], content };
    setQuestions(newQuestions);
  };

  const handleBack = () => {
    if (step === 2) {
      setStep(1);
    }
  };

  const handleFinish = () => {
    if (onClose) {
      onClose();
    }
  };

  // Step 1: Confirmation
  if (step === 1) {
    return (
      <div className="end-event-modal">
        <div className="modal-header">
          <h2>End Event</h2>
          <button className="close-button" onClick={onClose} disabled={loading}>
            <Icons.X />
          </button>
        </div>

        <div className="modal-content">
          <div className="warning-section">
            <div className="warning-icon">
              <Icons.Alert />
            </div>
            <div className="warning-text">
              <h3>Are you sure you want to end this event?</h3>
              <p>
                Ending the event will change its status to "Ended" and prevent further check-ins.
                {eventTitle && <strong> Event: {eventTitle}</strong>}
              </p>
            </div>
          </div>

          <div className="action-section">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={endWithoutSurvey}
                onChange={(e) => setEndWithoutSurvey(e.target.checked)}
                disabled={loading}
              />
              <span>End without creating feedback survey</span>
            </label>

            <div className="action-buttons">
              <button 
                className="button secondary"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </button>
              <button 
                className={`button ${endWithoutSurvey ? 'warning' : 'primary'}`}
                onClick={handleEndEvent}
                disabled={loading}
              >
                {loading ? 'Processing...' : endWithoutSurvey ? 'End Event' : 'Next: Add Feedback Survey'}
              </button>
            </div>
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Step 2: Survey Setup
  if (step === 2) {
    return (
      <div className="end-event-modal">
        <div className="modal-header">
          <h2>Create Post-Event Survey</h2>
          <button className="close-button" onClick={onClose} disabled={loading}>
            <Icons.X />
          </button>
        </div>

        <div className="modal-content">
          <div className="survey-intro">
            <div className="survey-icon">
              <Icons.Survey />
            </div>
            <div className="survey-intro-text">
              <h3>Collect Feedback</h3>
              <p>
                Create a survey to collect feedback from attendees. This will help improve future events.
                Survey will be available to all attendees who checked in to the event.
              </p>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="surveyTitle">Survey Title</label>
            <input
              type="text"
              id="surveyTitle"
              value={surveyTitle}
              onChange={(e) => setSurveyTitle(e.target.value)}
              placeholder="Enter survey title"
              disabled={loading}
            />
          </div>

          <div className="survey-questions">
            <div className="questions-header">
              <h4>Survey Questions</h4>
              <button 
                type="button" 
                className="button secondary small"
                onClick={addQuestion}
                disabled={loading}
              >
                <Icons.Plus /> Add Question
              </button>
            </div>

            <div className="questions-list">
              {questions.map((question, index) => (
                <div key={index} className="question-item">
                  <div className="question-number">Q{index + 1}</div>
                  <input
                    type="text"
                    value={question.content}
                    onChange={(e) => updateQuestion(index, e.target.value)}
                    placeholder={`Enter question ${index + 1}`}
                    disabled={loading}
                  />
                  {questions.length > 1 && (
                    <button
                      type="button"
                      className="remove-question-button"
                      onClick={() => removeQuestion(index)}
                      disabled={loading}
                      title="Remove question"
                    >
                      <Icons.X />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="questions-help">
              <p>Tip: Ask about event organization, content quality, speaker performance, and suggestions for improvement.</p>
            </div>
          </div>

          <div className="action-buttons">
            <button 
              className="button secondary"
              onClick={handleBack}
              disabled={loading}
            >
              Back
            </button>
            <button 
              className="button primary"
              onClick={handleEndEvent}
              disabled={loading || questions.every(q => q.content.trim() === '')}
            >
              {loading ? 'Ending Event...' : 'End Event & Create Survey'}
            </button>
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Step 3: Success
  if (step === 3) {
    return (
      <div className="end-event-modal">
        <div className="modal-header">
          <h2>Event Ended Successfully</h2>
          <button className="close-button" onClick={handleFinish} disabled={loading}>
            <Icons.X />
          </button>
        </div>

        <div className="modal-content">
          <div className="success-section">
            <div className="success-icon">
              <Icons.CalendarCheck />
            </div>
            <div className="success-text">
              <h3>Event Status Updated</h3>
              <p>The event has been successfully ended and marked as "Ended".</p>
              
              {surveyCreated && createdSurveyId && (
                <div className="survey-success">
                  <p className="survey-success-text">
                    ✅ A post-event feedback survey has been created and is now available to attendees.
                  </p>
                  <p className="survey-id">
                    Survey ID: <code>{createdSurveyId}</code>
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="next-steps">
            <h4>Next Steps:</h4>
            <ul>
              <li>Event statistics can now be analyzed</li>
              <li>Attendees can provide feedback through the survey</li>
              <li>Event will no longer appear in active events list</li>
              {surveyCreated && <li>Review survey responses in the survey management section</li>}
            </ul>
          </div>

          <div className="action-buttons center">
            <button 
              className="button primary"
              onClick={handleFinish}
            >
              Done
            </button>
          </div>
        </div>
      </div>
    );
  }
}