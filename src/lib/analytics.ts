// Analytics and tracking utilities
declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    plausible?: (...args: any[]) => void;
  }
}

// Analytics provider type
type AnalyticsProvider = 'google' | 'plausible' | 'none';

// Get the analytics provider from environment
const getAnalyticsProvider = (): AnalyticsProvider => {
  if (import.meta.env.VITE_GA_MEASUREMENT_ID) return 'google';
  if (import.meta.env.VITE_PLAUSIBLE_DOMAIN) return 'plausible';
  return 'none';
};

// Initialize analytics
export const initializeAnalytics = () => {
  // Skip analytics in development or if blocked
  if (import.meta.env.DEV) {
    console.log('🔒 Analytics disabled in development mode');
    return;
  }
  
  const provider = getAnalyticsProvider();
  
  try {
    if (provider === 'google' && import.meta.env.VITE_GA_MEASUREMENT_ID) {
      // Load Google Analytics with error handling
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${import.meta.env.VITE_GA_MEASUREMENT_ID}`;
      
      script.onerror = () => {
        console.log('🔒 Google Analytics blocked or offline');
      };
      
      document.head.appendChild(script);

      window.gtag = function() {
        // @ts-ignore
        (window.dataLayer = window.dataLayer || []).push(arguments);
      };
      
      window.gtag('js', new Date());
      window.gtag('config', import.meta.env.VITE_GA_MEASUREMENT_ID, {
        page_title: document.title,
        page_location: window.location.href
      });
      
      console.log('🔍 Google Analytics initialized');
    } else if (provider === 'plausible' && import.meta.env.VITE_PLAUSIBLE_DOMAIN) {
      // Load Plausible Analytics with error handling
      const script = document.createElement('script');
      script.defer = true;
      script.setAttribute('data-domain', import.meta.env.VITE_PLAUSIBLE_DOMAIN);
      script.src = 'https://plausible.io/js/script.js';
      
      script.onerror = () => {
        console.log('🔒 Plausible Analytics blocked or offline');
      };
      
      document.head.appendChild(script);
      
      console.log('📊 Plausible Analytics initialized');
    }
  } catch (error) {
    console.log('🔒 Tracking disabled (blocked or offline):', error);
  }
};

// Track page views
export const trackPageView = (path: string, title?: string) => {
  try {
  const provider = getAnalyticsProvider();
  
  if (provider === 'google' && window.gtag) {
    window.gtag('config', import.meta.env.VITE_GA_MEASUREMENT_ID, {
      page_path: path,
      page_title: title || document.title
    });
  } else if (provider === 'plausible' && window.plausible) {
    window.plausible('pageview', { u: window.location.origin + path });
  }
  
  // Always log in development
  if (import.meta.env.DEV) {
    console.log('📊 Page View:', { path, title });
  }
  } catch (error) {
    console.error('❌ Page view tracking failed:', error);
  }
};

// Track custom events
export const trackEvent = (eventName: string, properties?: Record<string, any>) => {
  try {
  const provider = getAnalyticsProvider();
  
  if (provider === 'google' && window.gtag) {
    window.gtag('event', eventName, {
      custom_parameter: JSON.stringify(properties),
      ...properties
    });
  } else if (provider === 'plausible' && window.plausible) {
    window.plausible(eventName, { props: properties });
  }
  
  // Always log in development
  if (import.meta.env.DEV) {
    console.log('📊 Event:', eventName, properties);
  }
  } catch (error) {
    console.error('❌ Event tracking failed:', error);
  }
};

// Specific tracking functions for common events
export const trackFormStart = () => {
  trackEvent('form_started', {
    timestamp: new Date().toISOString(),
    page: window.location.pathname
  });
};

export const trackFormStep = (step: number, stepName: string) => {
  trackEvent('form_step_completed', {
    step,
    step_name: stepName,
    timestamp: new Date().toISOString()
  });
};

export const trackFormComplete = (formData: any) => {
  trackEvent('form_completed', {
    travel_style: formData.travelStyle,
    destination: formData.destination,
    budget: formData.budget,
    timestamp: new Date().toISOString()
  });
};

export const trackFormDropoff = (step: number, stepName: string) => {
  trackEvent('form_dropoff', {
    step,
    step_name: stepName,
    timestamp: new Date().toISOString()
  });
};

export const trackRecommendationView = (count: number) => {
  trackEvent('recommendations_viewed', {
    recommendation_count: count,
    timestamp: new Date().toISOString()
  });
};

export const trackRecommendationSave = (placeId: number, placeName: string) => {
  trackEvent('recommendation_saved', {
    place_id: placeId,
    place_name: placeName,
    timestamp: new Date().toISOString()
  });
};

export const trackShareGenerated = () => {
  trackEvent('share_link_generated', {
    timestamp: new Date().toISOString()
  });
};

export const trackPDFDownload = () => {
  trackEvent('pdf_downloaded', {
    timestamp: new Date().toISOString()
  });
};

export const trackFeedbackSubmitted = (wasUseful: boolean, hasText: boolean) => {
  trackEvent('feedback_submitted', {
    was_useful: wasUseful,
    has_feedback_text: hasText,
    timestamp: new Date().toISOString()
  });
};