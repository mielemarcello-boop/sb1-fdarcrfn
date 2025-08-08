import { supabase } from './supabase';
import curatedPlaces from '../data/curatedPlaces.json';

export interface CuratedPlace {
  id: number;
  name: string;
  city: string;
  tags: string[];
  description: string;
  image: string;
}

export interface TravelPreference {
  id: string;
  name: string;
  travel_style: string;
  accommodation_type: string;
  dining_preference: string;
  experience_type: string;
  group_size: string;
  budget: string;
  destination: string;
  email: string;
  created_at: string;
}

export interface RecommendationMatch {
  place: CuratedPlace;
  score: number;
  matchPercentage: number;
  matchingTags: string[];
}

// Tag weights for scoring (higher = more important)
const TAG_WEIGHTS: { [key: string]: number } = {
  // Emotional/Vibe tags (highest weight)
  'romantic': 3,
  'calm': 3,
  'buzzy': 3,
  'intimate': 3,
  'sophisticated': 3,
  'elegant': 3,
  
  // Design/Aesthetic tags (high weight)
  'design': 2.5,
  'premium': 2.5,
  'artistic': 2.5,
  'unique': 2.5,
  'minimalist': 2.5,
  
  // Experience tags (medium-high weight)
  'cultural': 2,
  'wellness': 2,
  'nightlife': 2,
  'hidden': 2,
  'local': 2,
  'authentic': 2,
  
  // Practical tags (lower weight)
  'boutique': 1.5,
  'specialty-coffee': 1.5,
  'natural-wine': 1.5,
  'sustainable': 1.5,
  
  // Default weight for unlisted tags
  'default': 1
};

// Calculate weighted score for a place
const calculateWeightedScore = (matchingTags: string[]): number => {
  return matchingTags.reduce((total, tag) => {
    const weight = TAG_WEIGHTS[tag] || TAG_WEIGHTS['default'];
    return total + weight;
  }, 0);
};

// Convert weighted score to percentage (0-100)
const calculateMatchPercentage = (weightedScore: number, maxPossibleScore: number): number => {
  if (maxPossibleScore === 0) return 0;
  return Math.min(100, Math.round((weightedScore / maxPossibleScore) * 100));
};

// Get editorial picks with highest design/premium scores
const getEditorialPicks = (places: CuratedPlace[], count: number = 3): CuratedPlace[] => {
  const editorialTags = ['design', 'premium', 'unique', 'artistic', 'sophisticated', 'elegant'];
  
  return places
    .map(place => ({
      place,
      editorialScore: place.tags.filter(tag => editorialTags.includes(tag)).length
    }))
    .sort((a, b) => b.editorialScore - a.editorialScore)
    .slice(0, count)
    .map(item => item.place);
};
// Map form values to tags for matching
const getTagsFromPreferences = (preferences: TravelPreference): string[] => {
  const tags: string[] = [];

  // Travel style mapping
  const travelStyleMap: { [key: string]: string[] } = {
    'slow-mindful': ['calm', 'wellness', 'intimate', 'spa', 'romantic'],
    'cultural-immersion': ['cultural', 'authentic', 'local', 'artistic'],
    'design-aesthetic': ['design', 'elegant', 'premium', 'boutique', 'minimalist'],
    'adventure-active': ['buzzy', 'social', 'unique', 'creative']
  };
  
  if (travelStyleMap[preferences.travel_style]) {
    tags.push(...travelStyleMap[preferences.travel_style]);
  }

  // Accommodation type mapping
  const accommodationMap: { [key: string]: string[] } = {
    'boutique-hotels': ['boutique', 'intimate', 'design', 'quirky'],
    'design-stays': ['design', 'elegant', 'premium', 'artistic'],
    'local-authentic': ['local', 'authentic', 'cultural', 'hidden'],
    'luxury-resorts': ['premium', 'elegant', 'wellness', 'spa']
  };
  
  if (accommodationMap[preferences.accommodation_type]) {
    tags.push(...accommodationMap[preferences.accommodation_type]);
  }

  // Dining preference mapping
  const diningMap: { [key: string]: string[] } = {
    'hidden-gems': ['hidden', 'local', 'authentic', 'intimate'],
    'fine-dining': ['premium', 'elegant', 'culinary', 'michelin', 'sophisticated'],
    'street-food': ['buzzy', 'social', 'authentic', 'local'],
    'farm-to-table': ['wellness', 'calm', 'sustainable', 'natural-wine']
  };
  
  if (diningMap[preferences.dining_preference]) {
    tags.push(...diningMap[preferences.dining_preference]);
  }

  // Experience type mapping
  const experienceMap: { [key: string]: string[] } = {
    'cultural-arts': ['cultural', 'design', 'elegant', 'artistic'],
    'nature-outdoors': ['calm', 'wellness', 'unique', 'sustainable'],
    'nightlife-social': ['nightlife', 'buzzy', 'social', 'cocktails'],
    'wellness-relaxation': ['wellness', 'calm', 'intimate', 'spa', 'romantic']
  };
  
  if (experienceMap[preferences.experience_type]) {
    tags.push(...experienceMap[preferences.experience_type]);
  }

  // Budget mapping
  const budgetMap: { [key: string]: string[] } = {
    'budget-conscious': ['local', 'authentic', 'specialty-coffee'],
    'mid-range': ['boutique', 'design', 'natural-wine'],
    'luxury-focused': ['premium', 'elegant', 'sophisticated'],
    'money-no-object': ['premium', 'michelin', 'unique', 'celebrity']
  };
  
  if (budgetMap[preferences.budget]) {
    tags.push(...budgetMap[preferences.budget]);
  }

  // Remove duplicates
  return [...new Set(tags)];
};

// Get editorial fallback places for a city (most unique/design-forward)
const getEditorialFallbacks = (city: string, places: CuratedPlace[]): CuratedPlace[] => {
  const cityPlaces = places.filter(place => 
    place.city.toLowerCase() === city.toLowerCase()
  );

  // Editorial criteria: design + premium + unique tags get priority
  const editorialTags = ['design', 'premium', 'unique', 'artistic', 'sophisticated'];
  
  return cityPlaces
    .map(place => ({
      place,
      editorialScore: place.tags.filter(tag => editorialTags.includes(tag)).length
    }))
    .sort((a, b) => b.editorialScore - a.editorialScore)
    .slice(0, 3)
    .map(item => item.place);
};

// Fetch latest user submission from Supabase
export const fetchLatestSubmission = async (): Promise<TravelPreference | null> => {
  console.group('🔍 FETCHING LATEST SUBMISSION');
  
  try {
    console.log('📡 Querying Supabase for latest travel preference...');
    
    const { data, error } = await supabase
      .from('travel_preferences')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error) {
      console.error('❌ Supabase fetch error:', {
        code: error.code,
        message: error.message,
        details: error.details
      });
      
      if (error.code === 'PGRST116') {
        console.log('📝 No submissions found in database');
        return null;
      }
      
      throw error;
    }

    console.log('✅ Latest submission fetched successfully:', {
      id: data.id,
      name: data.name,
      destination: data.destination,
      created_at: data.created_at
    });
    
    console.groupEnd();
    return data;
    
  } catch (error) {
    console.error('💥 Error fetching latest submission:', error);
    console.groupEnd();
    throw error;
  }
};

// Match user preferences with curated places
export const getPersonalizedRecommendations = (
  preferences: TravelPreference,
  places: CuratedPlace[] = curatedPlaces
): RecommendationMatch[] => {
  console.group('🎯 GENERATING PERSONALIZED RECOMMENDATIONS');
  
  // Safety check for places data
  if (!places || places.length === 0) {
    console.warn('⚠️ No curated places available');
    console.groupEnd();
    return [];
  }
  
  const userTags = getTagsFromPreferences(preferences);
  const userDestination = preferences.destination.toLowerCase();
  
  console.log('👤 User Profile:', {
    name: preferences.name,
    destination: preferences.destination,
    userTags: userTags,
    travelStyle: preferences.travel_style
  });

  // Filter places by city/destination
  let filteredPlaces = places;
  if (userDestination !== 'surprise me' && 
      userDestination !== 'anywhere' && 
      userDestination !== '') {
    // Enhanced city matching for new destinations
    const cityAliases: { [key: string]: string[] } = {
      'paris': ['paris', 'france'],
      'new york': ['new york', 'nyc', 'manhattan', 'brooklyn'],
      'lisbon': ['lisbon', 'lisboa', 'portugal'],
      'london': ['london', 'uk', 'england'],
      'barcelona': ['barcelona', 'spain']
    };
    
    filteredPlaces = places.filter(place => 
      place.city.toLowerCase().includes(userDestination) || 
      userDestination.includes(place.city.toLowerCase()) ||
      place.city.toLowerCase() === userDestination ||
      // Check city aliases for better matching
      Object.entries(cityAliases).some(([city, aliases]) => 
        aliases.some(alias => 
          userDestination.includes(alias) || alias.includes(userDestination)
        ) && place.city.toLowerCase() === city
      )
    );
    console.log(`🌍 Filtered to ${filteredPlaces.length} places matching destination`);
  }

  // Calculate maximum possible score for percentage calculation
  const maxPossibleScore = userTags.reduce((total, tag) => {
    const weight = TAG_WEIGHTS[tag] || TAG_WEIGHTS['default'];
    return total + weight;
  }, 0);

  // Calculate matches and scores
  const matches: RecommendationMatch[] = filteredPlaces.map(place => {
    const matchingTags = place.tags.filter(tag => userTags.includes(tag));
    const weightedScore = calculateWeightedScore(matchingTags);
    const matchPercentage = calculateMatchPercentage(weightedScore, maxPossibleScore);
    
    return {
      place,
      score: weightedScore,
      matchPercentage,
      matchingTags
    };
  });

  // Get matches with score > 0
  let topMatches = matches
    .filter(match => match.score > 0) // Only include places with at least 1 matching tag
    .sort((a, b) => b.score - a.score)
    .slice(0, 6); // Increased to show more results

  // Enhanced fallback logic
  if (topMatches.length === 0) {
    console.log('🎨 No matches found, using editorial picks...');
    
    // Try city-specific editorial picks first
    let editorialPicks: CuratedPlace[] = [];
    if (filteredPlaces.length > 0) {
      const cityPlaces = places.filter(place => 
        place.city.toLowerCase() === filteredPlaces[0].city.toLowerCase()
      );
      editorialPicks = getEditorialPicks(cityPlaces, 3);
    }
    
    // If no city-specific picks, use global editorial picks
    if (editorialPicks.length === 0) {
      editorialPicks = getEditorialPicks(places, 3);
    }
    
    topMatches = editorialPicks.map(place => ({
      place,
      score: 0,
      matchPercentage: 0,
      matchingTags: ['editorial pick']
    }));
    
    console.log('📝 Editorial fallbacks selected:', editorialPicks.map(p => p.name));
  } else if (topMatches.length < 3) {
    // If we have some matches but not enough, add editorial picks to fill
    console.log('🎨 Adding editorial picks to supplement matches...');
    const existingPlaceIds = topMatches.map(match => match.place.id);
    const availablePlaces = places.filter(place => !existingPlaceIds.includes(place.id));
    const additionalPicks = getEditorialPicks(availablePlaces, 3 - topMatches.length);
    
    const editorialMatches = additionalPicks.map(place => ({
      place,
      score: 0,
      matchPercentage: 0,
      matchingTags: ['editorial pick']
    }));
    
    topMatches = [...topMatches, ...editorialMatches];
  }
  console.log('🏆 Top Recommendations:', topMatches.map(match => ({
    name: match.place.name,
    city: match.place.city,
    score: match.score,
    matchPercentage: match.matchPercentage,
    matchingTags: match.matchingTags
  })));

  console.groupEnd();
  return topMatches;
};

// Format preference field for display
export const formatPreferenceField = (value: string): string => {
  return value
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' & ');
};