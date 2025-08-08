import React, { useState, useEffect } from 'react';
import { X, Heart, MapPin, ExternalLink, Trash2 } from 'lucide-react';
import { getSavedRecommendations, removeSavedRecommendation, type SavedRecommendation } from '../lib/savedRecommendations';

interface FavoritesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSavedPlacesChange: (savedPlaces: Set<number>) => void;
}

const FavoritesDrawer: React.FC<FavoritesDrawerProps> = ({ 
  isOpen, 
  onClose, 
  onSavedPlacesChange 
}) => {
  const [savedPlaces, setSavedPlaces] = useState<SavedRecommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [removingIds, setRemovingIds] = useState<Set<number>>(new Set());

  // Load saved places when drawer opens
  useEffect(() => {
    if (isOpen) {
      loadSavedPlaces();
    }
  }, [isOpen]);

  const loadSavedPlaces = async () => {
    setLoading(true);
    try {
      const places = await getSavedRecommendations();
      setSavedPlaces(places);
    } catch (error) {
      console.error('Error loading saved places:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (place: SavedRecommendation) => {
    setRemovingIds(prev => new Set(prev.add(place.place_id)));
    
    try {
      await removeSavedRecommendation(place.place_id);
      
      // Update local state
      const updatedPlaces = savedPlaces.filter(p => p.place_id !== place.place_id);
      setSavedPlaces(updatedPlaces);
      
      // Update parent component's saved places set
      const savedPlaceIds = new Set(updatedPlaces.map(p => p.place_id));
      onSavedPlacesChange(savedPlaceIds);
      
    } catch (error) {
      console.error('Error removing saved place:', error);
    } finally {
      setRemovingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(place.place_id);
        return newSet;
      });
    }
  };

  const generateGoogleMapsUrl = (placeName: string, city: string) => {
    const query = encodeURIComponent(`${placeName} ${city}`);
    return `https://www.google.com/maps/search/?api=1&query=${query}`;
  };

  const getPlaceholderImage = (placeName: string) => {
    const seed = placeName.toLowerCase().replace(/\s+/g, '-');
    return `https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&h=300&fit=crop&auto=format&q=80&seed=${seed}`;
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-50 transition-opacity duration-300"
        aria-hidden="true"
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div 
        className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-out"
        role="dialog"
        aria-modal="true"
        aria-labelledby="favorites-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-stone-100">
          <div className="flex items-center gap-3">
            <Heart className="w-5 h-5 text-red-500" aria-hidden="true" />
            <h2 id="favorites-title" className="text-xl font-serif text-stone-900">
              Your Favorites
            </h2>
            <span className="text-sm text-stone-500">
              ({savedPlaces.length})
            </span>
          </div>
          <button
            onClick={onClose}
            aria-label="Close favorites drawer"
            className="p-2 hover:bg-stone-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-stone-600" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            /* Loading State */
            <div className="p-6">
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="flex gap-4 p-4 border border-stone-100 rounded-xl">
                    <div className="w-16 h-16 bg-stone-200 rounded-lg animate-pulse" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-stone-200 rounded animate-pulse w-3/4" />
                      <div className="h-3 bg-stone-200 rounded animate-pulse w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : savedPlaces.length === 0 ? (
            /* Empty State */
            <div className="flex flex-col items-center justify-center h-full p-8 text-center">
              <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mb-6">
                <Heart className="w-8 h-8 text-stone-400" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-serif text-stone-900 mb-3">
                No favorites yet
              </h3>
              <p className="text-stone-600 mb-6 leading-relaxed">
                Start saving places you love by clicking the heart icon on any recommendation.
              </p>
              <button
                onClick={onClose}
                aria-label="Close drawer and explore places"
                className="inline-flex items-center gap-2 bg-stone-900 text-white px-6 py-3 rounded-full font-medium transition-all duration-300 hover:bg-stone-800"
              >
                Explore Places
              </button>
            </div>
          ) : (
            /* Saved Places List */
            <div className="p-6">
              <div className="space-y-4" role="list" aria-label="Saved places">
                {savedPlaces.map((place) => (
                  <div
                    key={place.id}
                    role="listitem"
                    className="flex gap-4 p-4 border border-stone-100 rounded-xl hover:bg-stone-50 transition-colors"
                  >
                    {/* Image */}
                    <div className="flex-shrink-0">
                      <img
                        src={place.place_image || getPlaceholderImage(place.place_name)}
                        alt={place.place_name}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-serif text-lg text-stone-900 mb-1 truncate">
                        {place.place_name}
                      </h4>
                      <div className="flex items-center gap-1 text-sm text-stone-500 mb-3">
                        <MapPin className="w-3 h-3" aria-hidden="true" />
                        <span>{place.place_city}</span>
                      </div>
                      
                      {place.place_description && (
                        <p className="text-sm text-stone-600 line-clamp-2 mb-3">
                          {place.place_description}
                        </p>
                      )}

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        <a
                          href={generateGoogleMapsUrl(place.place_name, place.place_city)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`View ${place.place_name} on Google Maps (opens in new tab)`}
                          className="inline-flex items-center gap-1 text-xs text-stone-500 hover:text-stone-700 transition-colors"
                        >
                          <MapPin className="w-3 h-3" aria-hidden="true" />
                          Maps
                          <ExternalLink className="w-2 h-2" aria-hidden="true" />
                        </a>
                      </div>
                    </div>

                    {/* Remove Button */}
                    <div className="flex-shrink-0">
                      <button
                        onClick={() => handleRemove(place)}
                        disabled={removingIds.has(place.place_id)}
                        aria-label={`Remove ${place.place_name} from favorites`}
                        className="p-2 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {removingIds.has(place.place_id) ? (
                          <div className="w-4 h-4 border-2 border-stone-300 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {savedPlaces.length > 0 && (
          <div className="p-6 border-t border-stone-100 bg-stone-50">
            <p className="text-sm text-stone-600 text-center">
              {savedPlaces.length} place{savedPlaces.length !== 1 ? 's' : ''} saved for your next adventure
            </p>
          </div>
        )}
      </div>
    </>
  );
};

export default FavoritesDrawer;