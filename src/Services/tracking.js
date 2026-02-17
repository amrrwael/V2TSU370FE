import posthog from 'posthog-js';

class TrackingService {
  init() {
    if (typeof window !== 'undefined') {
      posthog.init(import.meta.env.VITE_POSTHOG_KEY, {
        api_host: import.meta.env.VITE_POSTHOG_HOST || 'https://app.posthog.com',
        loaded: (posthog) => {
          if (import.meta.env.DEV) posthog.debug();
        }
      });
    }
  }

  // Identify user after login
  identify(userId, userProperties = {}) {
    posthog.identify(userId, userProperties);
  }

  // Reset on logout
  reset() {
    posthog.reset();
  }

  // Track event card click
  trackEventClick(event, userId, metadata = {}) {
    const properties = {
      event_id: event.eventId || event.id,
      event_title: event.title,
      event_type: event.type,
      has_volunteering: event.enableVolunteering,
      has_attendee_requests: event.enableAttendeeRequests,
      has_coin_reward: event.enableCoinReward,
      coin_reward_amount: event.coinRewardAmount,
      speaker_name: event.speakerName,
      tags: event.tags || [],
      user_id: userId,
      timestamp: new Date().toISOString(),
      ...metadata
    };

    posthog.capture('event_card_clicked', properties);
    
    // Crazy debugging
    if (import.meta.env.DEV) {
      console.log('Tracked event click:', properties);
    }
  }

  // Track shop item click
  trackShopItemClick(item, userId, metadata = {}) {
    const properties = {
      item_id: item.id,
      item_name: item.name,
      item_price: item.price,
      item_category: item.category,
      in_stock: item.stock > 0,
      user_id: userId,
      timestamp: new Date().toISOString(),
      ...metadata
    };

    posthog.capture('shop_item_clicked', properties);
  }

   trackVolunteerApplication(event, userId, applicationId, status = 'submitted', metadata = {}) {
    const properties = {
      event_id: event.eventId,
      event_title: event.title,
      event_type: event.type,
      application_id: applicationId,
      application_type: 'volunteer',
      status: status,
      user_id: userId,
      timestamp: new Date().toISOString(),
      ...metadata
    };

    posthog.capture('volunteer_application_submitted', properties);
    
    if (import.meta.env.DEV) {
      console.log('Tracked volunteer application:', properties);
    }
  }

   trackAttendeeRegistration(event, userId, applicationId, status = 'submitted', metadata = {}) {
    const properties = {
      event_id: event.eventId,
      event_title: event.title,
      event_type: event.type,
      application_id: applicationId,
      application_type: 'attendee',
      status: status,
      user_id: userId,
      timestamp: new Date().toISOString(),
      ...metadata
    };

    posthog.capture('attendee_registration_submitted', properties);
    
    if (import.meta.env.DEV) {
      console.log('Tracked attendee registration:', properties);
    }
  }

  // Track page views
  trackPageView(pageName, properties = {}) {
    posthog.capture('$pageview', {
      page: pageName,
      ...properties
    });
  }

  // Track custom events
  trackEvent(eventName, properties = {}) {
    posthog.capture(eventName, properties);
  }
}

export const trackingService = new TrackingService();