import { supabase } from './supabase';

export interface SavedRecommendation {
  id: string;
  user_email: string;
  place_id: number;
  place_name: string;
  place_city: string;
  place_image?: string;
  place_description?: string;
  created_at: string;
  updated_at: string;
}

export interface PlaceToSave {
  id: number;
  name: string;
  city: string;
  image?: string;
  description?: string;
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

// Save a recommendation for the current user
export const saveRecommendation = async (place: PlaceToSave): Promise<SavedRecommendation | null> => {
  const userEmail = getUserEmail();
  
  if (!userEmail) {
    throw new Error('User email not found. Please complete the travel form first.');
  }

  console.log('💾 Saving recommendation:', {
    place_id: place.id,
    place_name: place.name,
    user_email: userEmail
  });

  try {
    // Check if Supabase is configured
    if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
      console.log('⚠️ Supabase not configured, using localStorage fallback');
      // Store in localStorage as fallback
      const savedKey = `atrium:saved:${userEmail}`;
      const existing = JSON.parse(localStorage.getItem(savedKey) || '[]');
      const newSave = {
        id: 'local-' + Date.now(),
        user_email: userEmail,
        place_id: place.id,
        place_name: place.name,
        place_city: place.city,
        place_image: place.image,
        place_description: place.description,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      existing.push(newSave);
      localStorage.setItem(savedKey, JSON.stringify(existing));
      return newSave;
    }

    const { data, error } = await supabase
      .from('saved_recommendations')
      .insert({
        user_email: userEmail,
        place_id: place.id,
        place_name: place.name,
        place_city: place.city,
        place_image: place.image,
        place_description: place.description,
      })
      .select()
      .maybeSingle();

    if (error) {
      // Handle duplicate save attempts
      if (error.code === '23505') {
        console.log('Place already saved by user');
        return null;
      }
      console.error('❌ Database error, using localStorage fallback:', error);
      // Fallback to localStorage
      const savedKey = `atrium:saved:${userEmail}`;
      const existing = JSON.parse(localStorage.getItem(savedKey) || '[]');
      const newSave = {
        id: 'local-' + Date.now(),
        user_email: userEmail,
        place_id: place.id,
        place_name: place.name,
        place_city: place.city,
        place_image: place.image,
        place_description: place.description,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      existing.push(newSave);
      localStorage.setItem(savedKey, JSON.stringify(existing));
      return newSave;
    }

    if (data) {
      console.log('✅ Recommendation saved successfully:', data.id);
    }
    return data;
  } catch (error) {
    console.error('❌ Error saving recommendation:', error);
    // Fallback to localStorage instead of throwing
    const savedKey = `atrium:saved:${userEmail}`;
    const existing = JSON.parse(localStorage.getItem(savedKey) || '[]');
    const newSave = {
      id: 'local-' + Date.now(),
      user_email: userEmail,
      place_id: place.id,
      place_name: place.name,
      place_city: place.city,
      place_image: place.image,
      place_description: place.description,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    existing.push(newSave);
    localStorage.setItem(savedKey, JSON.stringify(existing));
    return newSave;
  }
};

// Remove a saved recommendation
export const removeSavedRecommendation = async (placeId: number): Promise<boolean> => {
  const userEmail = getUserEmail();
  
  if (!userEmail) {
    throw new Error('User email not found.');
  }

  console.log('🗑️ Removing saved recommendation:', {
    place_id: placeId,
    user_email: userEmail
  });

  try {
    // Check if Supabase is configured
    if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
      console.log('⚠️ Supabase not configured, using localStorage fallback');
      const savedKey = `atrium:saved:${userEmail}`;
      const existing = JSON.parse(localStorage.getItem(savedKey) || '[]');
      const filtered = existing.filter((item: any) => item.place_id !== placeId);
      localStorage.setItem(savedKey, JSON.stringify(filtered));
      return true;
    }

    const { error } = await supabase
      .from('saved_recommendations')
      .delete()
      .eq('user_email', userEmail)
      .eq('place_id', placeId);

    if (error) {
      console.error('❌ Database error, using localStorage fallback:', error);
      const savedKey = `atrium:saved:${userEmail}`;
      const existing = JSON.parse(localStorage.getItem(savedKey) || '[]');
      const filtered = existing.filter((item: any) => item.place_id !== placeId);
      localStorage.setItem(savedKey, JSON.stringify(filtered));
      return true;
    }

    console.log('✅ Recommendation removed successfully');
    return true;
  } catch (error) {
    console.error('❌ Error removing recommendation:', error);
    // Fallback to localStorage
    const savedKey = `atrium:saved:${userEmail}`;
    const existing = JSON.parse(localStorage.getItem(savedKey) || '[]');
    const filtered = existing.filter((item: any) => item.place_id !== placeId);
    localStorage.setItem(savedKey, JSON.stringify(filtered));
    return true;
  }
};

// Get all saved recommendations for the current user
export const getSavedRecommendations = async (): Promise<SavedRecommendation[]> => {
  const userEmail = getUserEmail();
  
  if (!userEmail) {
    return [];
  }

  console.log('📋 Fetching saved recommendations for:', userEmail);

  try {
    // Check if Supabase is configured
    if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
      console.log('⚠️ Supabase not configured, using localStorage fallback');
      const savedKey = `atrium:saved:${userEmail}`;
      return JSON.parse(localStorage.getItem(savedKey) || '[]');
    }

    const { data, error } = await supabase
      .from('saved_recommendations')
      .select('*')
      .eq('user_email', userEmail)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('❌ Database error, using localStorage fallback:', error);
      const savedKey = `atrium:saved:${userEmail}`;
      return JSON.parse(localStorage.getItem(savedKey) || '[]');
    }

    console.log('✅ Fetched saved recommendations:', data?.length || 0);
    return data || [];
  } catch (error) {
    console.error('❌ Error fetching saved recommendations:', error);
    // Fallback to localStorage
    const savedKey = `atrium:saved:${userEmail}`;
    return JSON.parse(localStorage.getItem(savedKey) || '[]');
  }
};

// Check if a place is already saved by the current user
export const isPlaceSaved = async (placeId: number): Promise<boolean> => {
  const userEmail = getUserEmail();
  
  if (!userEmail) {
    return false;
  }

  try {
    // Check if Supabase is configured
    if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
      const savedKey = `atrium:saved:${userEmail}`;
      const existing = JSON.parse(localStorage.getItem(savedKey) || '[]');
      return existing.some((item: any) => item.place_id === placeId);
    }

    const { data, error } = await supabase
      .from('saved_recommendations')
      .select('id')
      .eq('user_email', userEmail)
      .eq('place_id', placeId)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') {
      console.error('❌ Database error, using localStorage fallback:', error);
      const savedKey = `atrium:saved:${userEmail}`;
      const existing = JSON.parse(localStorage.getItem(savedKey) || '[]');
      return existing.some((item: any) => item.place_id === placeId);
    }

    return !!data;
  } catch (error) {
    console.error('❌ Error checking if place is saved:', error);
    // Fallback to localStorage
    const savedKey = `atrium:saved:${userEmail}`;
    const existing = JSON.parse(localStorage.getItem(savedKey) || '[]');
    return existing.some((item: any) => item.place_id === placeId);
  }
};