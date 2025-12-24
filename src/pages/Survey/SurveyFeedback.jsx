import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { apiFetch } from '../../Services/api';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorDisplay } from '../../components/common/ErrorDisplay';
import { FaCheckCircle, FaClock, FaCalendarAlt, FaFileAlt, FaStar, FaArrowLeft } from 'react-icons/fa';

export default function SurveyFeedback() {
  const { surveyId } = useParams();
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [survey, setSurvey] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [answers, setAnswers] = useState({});
  const [ratings, setRatings] = useState({});
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchSurvey = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await apiFetch(`/api/Survey/${surveyId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSurvey(data);
      } catch (err) {
        console.error('Error fetching survey:', err);
        setError(err.message || 'Failed to load survey');
      } finally {
        setLoading(false);
      }
    };

    if (surveyId && token) {
      fetchSurvey();
    }
  }, [surveyId, token]);

  const handleAnswerChange = (questionId, value) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleRatingChange = (questionId, rating) => {
    setRatings(prev => ({
      ...prev,
      [questionId]: rating
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const submissionData = {
        surveyId: survey.surveyId,
        answers: Object.entries(answers).map(([questionId, answer]) => ({
          questionId,
          content: answer
        })),
        ratings: Object.entries(ratings).map(([questionId, rating]) => ({
          questionId,
          rating: parseInt(rating)
        }))
      };

      await apiFetch(`/api/Survey/${surveyId}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(submissionData)
      });

      setSuccess(true);
      setTimeout(() => {
        navigate(`/events/${survey.eventId}`);
      }, 2000);
    } catch (err) {
      console.error('Error submitting survey:', err);
      setError(err.message || 'Failed to submit survey. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(date).toLocaleDateString('en-US', options);
  };

  const renderRatingStars = (questionId) => {
    const currentRating = ratings[questionId] || 0;
    return (
      <div className="rating-stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className={`star-button ${star <= currentRating ? 'active' : ''}`}
            onClick={() => handleRatingChange(questionId, star)}
            disabled={submitting || success}
          >
            <FaStar />
          </button>
        ))}
        <span className="rating-label">
          {currentRating > 0 ? `${currentRating} / 5` : 'Rate this'}
        </span>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="page-container">
        <LoadingSpinner text="Loading survey..." />
      </div>
    );
  }

  if (error && !loading) {
    return (
      <div className="page-container">
        <ErrorDisplay 
          error={error}
          onRetry={() => window.location.reload()}
          message="Failed to load survey"
        />
        <button
          className="button secondary"
          onClick={() => navigate(-1)}
          style={{ marginTop: '20px' }}
        >
          <FaArrowLeft /> Go Back
        </button>
      </div>
    );
  }

  if (!survey) {
    return (
      <div className="page-container">
        <div className="error-state">
          <h2>Survey Not Found</h2>
          <p>The survey you're looking for doesn't exist or you don't have access to it.</p>
          <button
            className="button primary"
            onClick={() => navigate('/events')}
          >
            Browse Events
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="survey-feedback-container">
        {/* Header */}
        <div className="survey-header">
          <button
            className="back-button"
            onClick={() => navigate(`/events/${survey.eventId}`)}
            disabled={submitting}
          >
            <FaArrowLeft /> Back to Event
          </button>
          
          <div className="survey-title-section">
            <div className="survey-icon">
              <FaFileAlt />
            </div>
            <div>
              <h1>{survey.title || 'Survey'}</h1>
              {survey.description && (
                <p className="survey-description">{survey.description}</p>
              )}
            </div>
          </div>

          <div className="survey-meta">
            {survey.eventDate && (
              <div className="meta-item">
                <FaCalendarAlt />
                <span>Event Date: {formatDate(survey.eventDate)}</span>
              </div>
            )}
            {survey.deadline && (
              <div className="meta-item">
                <FaClock />
                <span>Deadline: {formatDate(survey.deadline)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Success Message */}
        {success && (
          <div className="success-message">
            <div className="success-icon">
              <FaCheckCircle />
            </div>
            <h3>Thank You!</h3>
            <p>Your feedback has been submitted successfully.</p>
            <p>Redirecting to event page...</p>
          </div>
        )}

        {/* Survey Form */}
        {!success && (
          <form onSubmit={handleSubmit} className="survey-form">
            <div className="form-intro">
              <h2>Your Feedback Matters</h2>
              <p>Please provide your honest feedback about the event. Your responses will help us improve future events.</p>
              {survey.deadline && (
                <div className="deadline-notice">
                  <FaClock /> Please submit before {formatDate(survey.deadline)}
                </div>
              )}
            </div>

            {/* Survey Questions */}
            <div className="questions-section">
              {survey.questions && survey.questions.length > 0 ? (
                survey.questions.map((question, index) => (
                  <div key={question.questionId} className="question-card">
                    <div className="question-header">
                      <span className="question-number">Question {index + 1}</span>
                      {question.isRequired && (
                        <span className="required-badge">Required</span>
                      )}
                    </div>
                    
                    <div className="question-content">
                      <label htmlFor={`question-${question.questionId}`}>
                        <h3>{question.content}</h3>
                        {question.description && (
                          <p className="question-description">{question.description}</p>
                        )}
                      </label>

                      {/* Text Answer */}
                      {(question.questionType === 'Text' || !question.questionType) && (
                        <textarea
                          id={`question-${question.questionId}`}
                          value={answers[question.questionId] || ''}
                          onChange={(e) => handleAnswerChange(question.questionId, e.target.value)}
                          placeholder="Type your answer here..."
                          required={question.isRequired}
                          disabled={submitting}
                          rows={4}
                        />
                      )}

                      {/* Rating Answer */}
                      {question.questionType === 'Rating' && (
                        <div className="rating-question">
                          <p className="rating-instructions">Please rate from 1 (Poor) to 5 (Excellent)</p>
                          {renderRatingStars(question.questionId)}
                        </div>
                      )}

                      {/* Multiple Choice */}
                      {question.questionType === 'MultipleChoice' && question.options && question.options.length > 0 && (
                        <div className="multiple-choice-options">
                          {question.options.map((option, optionIndex) => (
                            <div key={optionIndex} className="option-item">
                              <input
                                type="radio"
                                id={`option-${question.questionId}-${optionIndex}`}
                                name={`question-${question.questionId}`}
                                value={option}
                                checked={answers[question.questionId] === option}
                                onChange={(e) => handleAnswerChange(question.questionId, e.target.value)}
                                required={question.isRequired}
                                disabled={submitting}
                              />
                              <label htmlFor={`option-${question.questionId}-${optionIndex}`}>
                                {option}
                              </label>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Checkbox Options */}
                      {question.questionType === 'Checkbox' && question.options && question.options.length > 0 && (
                        <div className="checkbox-options">
                          {question.options.map((option, optionIndex) => (
                            <div key={optionIndex} className="option-item">
                              <input
                                type="checkbox"
                                id={`checkbox-${question.questionId}-${optionIndex}`}
                                value={option}
                                checked={answers[question.questionId]?.includes?.(option) || false}
                                onChange={(e) => {
                                  const currentAnswers = answers[question.questionId]?.split(', ') || [];
                                  let newAnswers;
                                  if (e.target.checked) {
                                    newAnswers = [...currentAnswers, option];
                                  } else {
                                    newAnswers = currentAnswers.filter(a => a !== option);
                                  }
                                  handleAnswerChange(question.questionId, newAnswers.join(', '));
                                }}
                                disabled={submitting}
                              />
                              <label htmlFor={`checkbox-${question.questionId}-${optionIndex}`}>
                                {option}
                              </label>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {question.helpText && (
                      <div className="question-help">
                        <small>{question.helpText}</small>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="no-questions">
                  <p>No questions available for this survey.</p>
                </div>
              )}
            </div>

            {/* Form Actions */}
            <div className="form-actions">
              {error && (
                <div className="error-message">
                  <p>{error}</p>
                </div>
              )}
              
              <div className="action-buttons">
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => navigate(`/events/${survey.eventId}`)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="button primary"
                  disabled={submitting}
                >
                  {submitting ? 'Submitting...' : 'Submit Feedback'}
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Privacy Notice */}
        <div className="privacy-notice">
          <p>
            <strong>Privacy Notice:</strong> Your responses are anonymous and will only be used 
            to improve our events and services. No personally identifiable information will be 
            associated with your feedback.
          </p>
        </div>
      </div>
    </div>
  );
}