import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export interface TravelPreferences {
  name: string;
  travelStyle: string;
  accommodationType: string;
  diningPreference: string;
  experienceType: string;
  groupSize: string;
  budget: string;
  destination: string;
  email: string;
}

export async function submitTravelPreferences(preferences: TravelPreferences) {
  try {
    // 🔍 DEBUG: Log the full request payload
    console.group('🚀 ATRIUM FORM SUBMISSION DEBUG');
    console.log('📋 Request Payload:', {
      ...preferences,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent.substring(0, 50) + '...'
    });
    
    // 🔍 DEBUG: Log Supabase configuration
    console.log('⚙️ Supabase Config:', {
      url: supabaseUrl ? `${supabaseUrl.substring(0, 30)}...` : '❌ MISSING',
      hasAnonKey: !!supabaseAnonKey,
      keyPreview: supabaseAnonKey ? `${supabaseAnonKey.substring(0, 20)}...` : '❌ MISSING'
    });

    // Skip Supabase submission if not configured
    if (!supabaseUrl || !supabaseAnonKey) {
      console.log('⚠️ Supabase not configured, skipping database submission');
      console.groupEnd();
      return { id: 'local-' + Date.now(), email: preferences.email };
    }

    // 🔍 DEBUG: Attempt Edge Function submission
    console.log('💾 Attempting Edge Function submission...');
    
    const response = await fetch(`${supabaseUrl}/functions/v1/submit-travel-preferences`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: preferences.name,
        travelStyle: preferences.travelStyle,
        accommodationType: preferences.accommodationType,
        diningPreference: preferences.diningPreference,
        experienceType: preferences.experienceType,
        groupSize: preferences.groupSize,
        budget: preferences.budget,
        destination: preferences.destination,
        email: preferences.email,
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      
      // Handle duplicate email gracefully (409 status)
      if (response.status === 409) {
        // 🔍 DEBUG: Handled duplicate email scenario
        console.log('📧 Email already exists - this is expected behavior');
        console.log('📊 Response Status:', response.status);
        console.log('📊 Message:', errorData.error || 'Duplicate email detected');
        console.groupEnd();
        return { id: 'existing-' + Date.now(), email: preferences.email };
      }

      // 🔍 DEBUG: Actual error scenarios only
      console.error('❌ EDGE FUNCTION FAILED');
      console.error('📊 Response Status:', response.status);
      console.error('📊 Error Data:', errorData);

      console.groupEnd();
      console.log('⚠️ Edge function failed, proceeding with local results');
      return { id: 'local-' + Date.now(), email: preferences.email };
    }
    
    const result = await response.json();
    
    // 🔍 DEBUG: Success logging
    console.log('✅ EDGE FUNCTION SUCCESSFUL!');
    console.log('📄 Returned Data:', {
      id: result.id,
      success: result.success,
      recordCount: 1
    });
    console.log('🎉 Form submission completed successfully');
    console.groupEnd();
    
    return { id: result.id || 'edge-' + Date.now(), email: preferences.email };
  } catch (error) {
    // 🔍 DEBUG: Catch block logging
    console.error('💥 NETWORK ERROR IN SUBMISSION');
    console.error('Error:', error);
    console.groupEnd();
    
    if (import.meta.env.DEV) {
      console.log('⚠️ Network error, using local fallback');
    }
    
    // Always return local fallback instead of throwing
    return { id: 'local-' + Date.now(), email: preferences.email };
  }
}