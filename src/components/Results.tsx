import React from 'react';
import { ArrowLeft, MapPin, Heart, Sparkles, X, Bookmark, BookmarkCheck, Info, Check, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import recommendations from '../data/recommendations.json';
import { 
  saveRecommendation, 
  removeSavedRecommendation, 
  isPlaceSaved,
  type PlaceToSave 
} from '../lib/savedRecommendations';

interface FormData {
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

interface Recommendation {
  id: number;
  name: string;
  type: string;
  location: string;
  vibe: string;
  experiences: string[];
  image: string;
  description: string;
  matchReasons?: string[];
}

const Results: React.FC = () => {
  const navigate = useNavigate();
  const [showFavoritesModal, setShowFavoritesModal] = React.useState(false);
  const [favorites, setFavorites] = React.useState<Recommendation[]>([]);
  const [savedPlaces, setSavedPlaces] = React.useState<Set<number>>(new Set());
  const [savingStates, setSavingStates] = React.useState<Map<number, boolean>>(new Map());
  const [activeFilters, setActiveFilters] = React.useState<{
    destination: string;
    vibe: string;
    experiences: string[];
  } | null>(null);

  // Get form data from localStorage
  const getFormData = (): FormData | null => {
    try {
      const stored = localStorage.getItem('atrium:lastForm');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  };

  const formData = getFormData();

  // If no form data, redirect to home
  React.useEffect(() => {
    if (!formData) {
      navigate('/');
    } else {
      loadSavedStatus();
    }
  }, [formData, navigate]);

  const loadSavedStatus = async () => {
    try {
      const savedStatuses = await Promise.all(
        scoredRecommendations.map(async (rec) => {
          const isSaved = await isPlaceSaved(rec.id);
          return { placeId: rec.id, isSaved };
        })
      );

      const savedSet = new Set<number>();
      savedStatuses.forEach(({ placeId, isSaved }) => {
        if (isSaved) {
          savedSet.add(placeId);
        }
      });

      setSavedPlaces(savedSet);
    } catch (error) {
      console.error('Error loading saved status:', error);
    }
  };

  const handleSaveToggle = async (rec: Recommendation) => {
    const placeId = rec.id;
    const isSaved = savedPlaces.has(placeId);

    // Set loading state
    setSavingStates(prev => new Map(prev.set(placeId, true)));

    try {
      if (isSaved) {
        await removeSavedRecommendation(placeId);
        setSavedPlaces(prev => {
          const newSet = new Set(prev);
          newSet.delete(placeId);
          return newSet;
        });
      } else {
        await saveRecommendation({
          id: rec.id,
          name: rec.name,
          city: rec.location,
          image: rec.image,
          description: rec.description
        });
        setSavedPlaces(prev => new Set(prev.add(placeId)));
      }
    } catch (error) {
      console.error('Error toggling save status:', error);
      // You could add a toast notification here
    } finally {
      // Clear loading state
      setSavingStates(prev => {
        const newMap = new Map(prev);
        newMap.delete(placeId);
        return newMap;
      });
    }
  };

  if (!formData) {
    return null;
  }

  // Map form values to recommendation filters
  const getVibeFromTravelStyle = (travelStyle: string): string => {
    const vibeMap: { [key: string]: string } = {
      'slow-mindful': 'Calm & quiet',
      'cultural-immersion': 'Sophisticated',
      'design-aesthetic': 'Elegant',
      'adventure-active': 'Buzzy & social'
    };
    return vibeMap[travelStyle] || '';
  };

  const getExperiencesFromPreferences = (formData: FormData): string[] => {
    const experiences: string[] = [];
    
    // Map accommodation types
    const accommodationMap: { [key: string]: string } = {
      'boutique-hotels': 'Boutique hotels',
      'design-stays': 'Shopping & design',
      'local-authentic': 'Art & culture',
      'luxury-resorts': 'Wellness & retreats'
    };
    
    if (accommodationMap[formData.accommodationType]) {
      experiences.push(accommodationMap[formData.accommodationType]);
    }

    // Map dining preferences
    const diningMap: { [key: string]: string } = {
      'hidden-gems': 'Hidden bars & wine spots',
      'fine-dining': 'Stylish restaurants',
      'street-food': 'Cafés & bookstores',
      'farm-to-table': 'Stylish restaurants'
    };
    
    if (diningMap[formData.diningPreference]) {
      experiences.push(diningMap[formData.diningPreference]);
    }

    // Map experience types
    const experienceMap: { [key: string]: string } = {
      'cultural-arts': 'Art & culture',
      'nature-outdoors': 'Nature escapes',
      'nightlife-social': 'Hidden bars & wine spots',
      'wellness-relaxation': 'Wellness & retreats'
    };
    
    if (experienceMap[formData.experienceType]) {
      experiences.push(experienceMap[formData.experienceType]);
    }

    return experiences;
  };

  // Filter recommendations based on user preferences
  const filterRecommendations = (): Recommendation[] => {
    const userVibe = getVibeFromTravelStyle(formData.travelStyle);
    const userExperiences = getExperiencesFromPreferences(formData);
    const userDestination = formData.destination.toLowerCase();

    return recommendations.filter((rec: Recommendation) => {
      // Check location match (partial, case-insensitive)
      const locationMatch = userDestination === 'surprise me' ||
                           userDestination === 'anywhere' ||
                           userDestination === '' ||
                           rec.location.toLowerCase().includes(userDestination) || 
                           userDestination.includes(rec.location.toLowerCase());

      // Check vibe match
      const vibeMatch = rec.vibe.toLowerCase() === userVibe.toLowerCase();

      // Check experience match (at least one overlap)
      const experienceMatch = userExperiences.some(exp => 
        rec.experiences.includes(exp)
      );

      return locationMatch && (vibeMatch || experienceMatch);
    });
  };

  const filteredRecommendations = filterRecommendations();

  // Add scoring and match reasons
  const scoredRecommendations = filteredRecommendations.map(rec => {
    const matchReasons: string[] = [];
    const userVibe = getVibeFromTravelStyle(formData.travelStyle);
    const userExperiences = getExperiencesFromPreferences(formData);

    if (rec.vibe.toLowerCase() === userVibe.toLowerCase()) {
      matchReasons.push(`Perfect ${rec.vibe.toLowerCase()} vibe`);
    }

    const matchingExperiences = userExperiences.filter(exp => rec.experiences.includes(exp));
    if (matchingExperiences.length > 0) {
      matchReasons.push(`Great for ${matchingExperiences[0].toLowerCase()}`);
    }

    return {
      ...rec,
      matchReasons
    };
  });

  const handleBack = () => {
    navigate('/');
  };

  const toggleFavorite = (rec: Recommendation) => {
    if (isFavorite(rec)) {
      setFavorites(favorites.filter(fav => fav.id !== rec.id));
    } else {
      setFavorites([...favorites, rec]);
    }
  };

  const isFavorite = (rec: Recommendation) => {
    return favorites.some(fav => fav.id === rec.id);
  };

  const removeFavorite = (rec: Recommendation) => {
    setFavorites(favorites.filter(fav => fav.id !== rec.id));
  };

  return (
    <div className="min-h-screen bg-primary">
      {/* Header */}
      <header className="bg-card border-b border-line">
        <div className="container py-6">
          <div className="flex items-center justify-between">
            <button
              onClick={handleBack}
              className="btn btn-ghost"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to form
            </button>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-primary" />
              </div>
              <span className="font-serif text-lg text-primary">Atrium</span>
            </div>
          </div>
        </div>
      </header>

      {/* Results Content */}
      <main className="container py-12">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="font-serif text-primary mb-4">
            Your Curated Recommendations
          </h1>
          <p className="text-xl text-muted font-light max-w-2xl mx-auto leading-relaxed">
            Based on your preferences for <span className="font-medium">{formData.travelStyle.replace('-', ' & ')}</span> travel
            {formData.destination && formData.destination !== 'surprise me' && formData.destination !== 'anywhere' && (
              <> in <span className="font-medium">{formData.destination}</span></>
            )}, here are places we think you'll love.
          </p>
        </div>

        {/* Recommendations Grid */}
        {scoredRecommendations.length > 0 ? (
          <>
            <h2 className="sr-only">Your Curated Matches</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {scoredRecommendations.map((rec) => (
                <div
                  key={rec.id}
                  className="card overflow-hidden"
                >
                  {/* Image */}
                  <div className="aspect-[4/3] overflow-hidden">
                    <img
                      src={rec.image}
                      alt={rec.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-serif text-primary mb-1">
                          {rec.name}
                        </h3>
                        <p className="text-sm text-muted uppercase tracking-wide">
                          {rec.type}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {/* Why this tooltip */}
                        <div className="group relative">
                          <button 
                            className="p-2 hover:bg-card rounded-full transition-colors"
                            aria-label="Why this matches"
                          >
                            <Info className="w-4 h-4 text-muted" />
                          </button>
                          <div className="absolute right-0 top-full mt-2 w-64 bg-card border border-line text-primary text-xs rounded-lg p-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                            <div className="font-medium mb-1">Why this matches:</div>
                            <div>{rec.matchReasons?.join(' · ')}</div>
                            <div className="absolute -top-1 right-4 w-2 h-2 bg-card border-l border-t border-line rotate-45"></div>
                          </div>
                        </div>
                        
                       {/* Save button */}
                        <button
                         onClick={() => handleSaveToggle(rec)}
                         disabled={savingStates.get(rec.id) || false}
                         className={`p-2 rounded-full transition-all duration-300 ${
                           savedPlaces.has(rec.id)
                             ? 'bg-card text-accent hover:bg-accent hover:text-primary'
                             : 'bg-card text-muted hover:bg-accent hover:text-primary'
                         } disabled:opacity-50 disabled:cursor-not-allowed`}
                         title={savedPlaces.has(rec.id) ? 'Remove from favorites' : 'Save to favorites'}
                        >
                         {savingStates.get(rec.id) ? (
                           <RefreshCw className="w-4 h-4 animate-spin" />
                         ) : savedPlaces.has(rec.id) ? (
                           <Check className="w-4 h-4" />
                          ) : (
                           <Heart className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 mb-4 text-muted">
                      <MapPin className="w-4 h-4" />
                      <span className="text-sm">{rec.location}</span>
                    </div>

                    <p className="text-muted leading-relaxed mb-4 text-sm">
                      {rec.description}
                    </p>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2">
                      <span className="tag">
                        {rec.vibe}
                      </span>
                      {rec.experiences.slice(0, 2).map((exp, index) => (
                        <span key={index} className="tag">
                          {exp}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          /* Interactive Fallback Panel */
          <div className="max-w-2xl mx-auto">
            <div className="card text-center">
              <div className="text-6xl mb-6">🔍</div>
              <h2 className="font-serif text-primary mb-4">
                We're Curating More Places
              </h2>
              <p className="text-lg text-muted font-light leading-relaxed mb-6">
                Our curators are adding more places that match your style. Check back soon for personalized recommendations.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3 justify-center mb-6">
                <button
                  onClick={() => {
                    // Widen destination search by setting to "anywhere"
                    const updatedFormData = { ...formData, destination: 'anywhere' };
                    localStorage.setItem('atrium:lastForm', JSON.stringify(updatedFormData));
                    window.location.reload();
                  }}
                  className="btn btn-primary"
                >
                  Explore All Destinations
                </button>
              </div>
              
              <hr className="divider" />
              <div>
                <button
                  onClick={handleBack}
                  className="btn btn-ghost"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Or update your preferences
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer CTA */}
        {filteredRecommendations.length > 0 && (
          <div className="text-center mt-16 pt-12 border-t border-line">
            <h2 className="font-serif text-primary mb-4">
              Love what you see?
            </h2>
            <p className="text-muted mb-6 max-w-md mx-auto">
              We'll send you more personalized recommendations and exclusive access to these places.
            </p>
            <button className="btn btn-primary btn-lg">
              Get full access
              <Sparkles className="w-5 h-5" />
            </button>
          </div>
        )}
      </main>

      {/* Favorites Modal */}
      {showFavoritesModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-stone-100">
              <h2 className="text-2xl font-serif text-stone-900">Your Favorites</h2>
              <button
                onClick={() => setShowFavoritesModal(false)}
                className="p-2 hover:bg-stone-100 rounded-full transition-colors"
                aria-label="Close favorites modal"
              >
                <X className="w-5 h-5 text-stone-600" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              {favorites.length === 0 ? (
                <div className="text-center py-8">
                  <Bookmark className="w-12 h-12 text-stone-300 mx-auto mb-4" />
                  <p className="text-stone-600">No favorites saved yet</p>
                  <p className="text-sm text-stone-500 mt-2">
                    Click the bookmark icon on any recommendation to save it here
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {favorites.map((rec) => (
                    <div
                      key={rec.id}
                      className="flex items-start gap-4 p-4 border border-stone-100 rounded-xl hover:bg-stone-50 transition-colors"
                    >
                      <img
                        src={rec.image}
                        alt={rec.name}
                        className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-serif text-lg text-stone-900 mb-1">
                          {rec.name}
                        </h3>
                        <p className="text-sm text-stone-500 uppercase tracking-wide mb-2">
                          {rec.type} • {rec.location}
                        </p>
                        <p className="text-sm text-stone-600 line-clamp-2">
                          {rec.description}
                        </p>
                      </div>
                      <button
                        onClick={() => removeFavorite(rec)}
                        className="p-2 hover:bg-red-50 rounded-full transition-colors group flex-shrink-0"
                        title="Remove from favorites"
                      >
                        <X className="w-4 h-4 text-stone-400 group-hover:text-red-500" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            {favorites.length > 0 && (
              <div className="px-6 py-4 border-t border-stone-100 bg-stone-50">
                <p className="text-sm text-stone-600 text-center">
                  {favorites.length} place{favorites.length !== 1 ? 's' : ''} saved for your next adventure
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Results;