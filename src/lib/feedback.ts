import { supabase } from './supabase';

export interface FormFeedback {
  user_email: string;
  was_useful: boolean;
  feedback_text?: string;
  form_data?: any;
}

export interface FeedbackSubmission {
  id: string;
  user_email: string;
  was_useful: boolean;
  feedback_text?: string;
  form_data?: any;
  created_at: string;
}

// Get user email from localStorage (from form submission)
const getUserEmail = (): string | null => {
  try {
    const formData = localStorage.getItem('atrium:lastForm');
    if (formData) {
      const parsed = JSON.parse(formData);
      return parsed.email || null;
    }
  } catch (error) {
    console.error('Error getting user email from localStorage:', error);
  }
  return null;
};

// Get form data from localStorage
const getFormData = (): any | null => {
  try {
    const formData = localStorage.getItem('atrium:lastForm');
    return formData ? JSON.parse(formData) : null;
  } catch (error) {
    console.error('Error getting form data from localStorage:', error);
    return null;
  }
};

// Submit feedback to Supabase
export const submitFeedback = async (feedback: Omit<FormFeedback, 'user_email' | 'form_data'>): Promise<FeedbackSubmission> => {
  const userEmail = getUserEmail();
  const formData = getFormData();
  
  if (!userEmail) {
    throw new Error('User email not found. Please complete the travel form first.');
  }

  console.log('💬 Submitting feedback:', {
    user_email: userEmail,
    was_useful: feedback.was_useful,
    has_feedback_text: !!feedback.feedback_text
  });

  try {
    // Check if Supabase is configured
    if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
      console.log('⚠️ Supabase not configured, skipping feedback submission');
      // Return a mock response for development
      return {
        id: 'local-' + Date.now(),
        user_email: userEmail,
        was_useful: feedback.was_useful,
        feedback_text: feedback.feedback_text,
        form_data: formData,
        created_at: new Date().toISOString()
      };
    }

    const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/submit-feedback`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user_email: userEmail,
        was_useful: feedback.was_useful,
        feedback_text: feedback.feedback_text,
        form_data: formData
      })
    });

    if (!response.ok) {
      console.error('❌ Edge function error:', response.status);
      console.log('⚠️ Feedback submission failed, using local fallback');
      return {
        id: 'local-' + Date.now(),
        user_email: userEmail,
        was_useful: feedback.was_useful,
        feedback_text: feedback.feedback_text,
        form_data: formData,
        created_at: new Date().toISOString()
      };
    }

    const result = await response.json();
    
    if (result.success) {
      console.log('✅ Feedback submitted successfully:', result.id);
      return {
        id: result.id,
        user_email: userEmail,
        was_useful: feedback.was_useful,
        feedback_text: feedback.feedback_text,
        form_data: formData,
        created_at: new Date().toISOString()
      };
    }
    
    // Fallback if result doesn't indicate success
    return {
      id: 'local-' + Date.now(),
      user_email: userEmail,
      was_useful: feedback.was_useful,
      feedback_text: feedback.feedback_text,
      form_data: formData,
      created_at: new Date().toISOString()
    };
  } catch (error) {
    console.error('❌ Error submitting feedback:', error);
    // Return fallback data instead of throwing
    console.log('⚠️ Using local fallback for feedback');
    return {
      id: 'local-' + Date.now(),
      user_email: userEmail,
      was_useful: feedback.was_useful,
      feedback_text: feedback.feedback_text,
      form_data: formData,
      created_at: new Date().toISOString()
    };
  }
};

// Get all feedback submissions (for admin purposes)
export const getFeedbackSubmissions = async (): Promise<FeedbackSubmission[]> => {
  console.log('📋 Fetching feedback submissions...');

  try {
    const { data, error } = await supabase
      .from('form_feedback')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    console.log('✅ Fetched feedback submissions:', data?.length || 0);
    return data || [];
  } catch (error) {
    console.error('❌ Error fetching feedback submissions:', error);
    return [];
  }
};

// Get feedback statistics
export const getFeedbackStats = async (): Promise<{
  total: number;
  useful: number;
  notUseful: number;
  usefulPercentage: number;
}> => {
  try {
    const submissions = await getFeedbackSubmissions();
    const total = submissions.length;
    const useful = submissions.filter(s => s.was_useful).length;
    const notUseful = total - useful;
    const usefulPercentage = total > 0 ? Math.round((useful / total) * 100) : 0;

    return {
      total,
      useful,
      notUseful,
      usefulPercentage
    };
  } catch (error) {
    console.error('❌ Error calculating feedback stats:', error);
    return {
      total: 0,
      useful: 0,
      notUseful: 0,
      usefulPercentage: 0
    };
  }
};