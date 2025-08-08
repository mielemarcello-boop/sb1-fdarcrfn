import React, { useState, useEffect } from 'react';
import { MapPin, Sparkles, User, Calendar, AlertCircle, RefreshCw, ExternalLink, Heart, Check, Share2, Download, Copy, Info, Wand2, Bookmark } from 'lucide-react';
import QuickRefine from './QuickRefine';
import FavoritesDrawer from './FavoritesDrawer';
import { 
  fetchLatestSubmission, 
  getPersonalizedRecommendations, 
  formatPreferenceField,
  type TravelPreference,
  type RecommendationMatch 
} from '../lib/recommendations';
import { 
  saveRecommendation, 
  removeSavedRecommendation, 
  isPlaceSaved,
  type PlaceToSave 
} from '../lib/savedRecommendations';
import { createShareableLink, generatePDF, copyToClipboard } from '../lib/shareRecommendations';
import { trackRecommendationView, trackRecommendationSave, trackShareGenerated, trackPDFDownload } from '../lib/analytics';

const PersonalizedRecommendations: React.FC = () => {
  const [submission, setSubmission] = useState<TravelPreference | null>(null);
  const [recommendations, setRecommendations] = useState<RecommendationMatch[]>([]);
  const [filteredRecommendations, setFilteredRecommendations] = useState<RecommendationMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savedPlaces, setSavedPlaces] = useState<Set<number>>(new Set());
  const [savingStates, setSavingStates] = useState<Map<number, boolean>>(new Map());
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showTooltip, setShowTooltip] = useState<number | null>(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [showFavoritesDrawer, setShowFavoritesDrawer] = useState(false);

  const loadRecommendations = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🚀 Loading personalized recommendations...');
      
      const latestSubmission = await fetchLatestSubmission();
      
      if (!latestSubmission) {
        setError('No travel preferences found. Please submit the travel form first.');
        return;
      }
      
      setSubmission(latestSubmission);
      
      const matches = getPersonalizedRecommendations(latestSubmission);
      setRecommendations(matches);
      setFilteredRecommendations(matches);
      
      if (matches.length === 0) {
        setError('No matching places found for your preferences. Try broadening your destination or style.');
      }
      
      // Track recommendation view
      trackRecommendationView(matches.length);

      // Check which places are already saved
      await loadSavedStatus(matches);
      
    } catch (err) {
      console.error('Failed to load recommendations:', err);
      setError('Unable to load recommendations. Please check your connection and try again.');
    } finally {
      setLoading(false);
      setIsInitialLoad(false);
    }
  };

  const loadSavedStatus = async (matches: RecommendationMatch[]) => {
    try {
      const savedStatuses = await Promise.all(
        matches.map(async (match) => {
          const isSaved = await isPlaceSaved(match.place.id);
          return { placeId: match.place.id, isSaved };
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

  const handleSavedPlacesChange = (newSavedPlaces: Set<number>) => {
    setSavedPlaces(newSavedPlaces);
  };

  const handleSaveToggle = async (place: PlaceToSave) => {
    const placeId = place.id;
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
        await saveRecommendation(place);
        setSavedPlaces(prev => new Set(prev.add(placeId)));
        showToast(`${place.name} saved to favorites`);
      }
      
      // Track save action
      trackRecommendationSave(place.id, place.name);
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

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleShare = async () => {
    if (!submission || recommendations.length === 0) return;

    setIsSharing(true);
    try {
      const url = await createShareableLink(recommendations, submission);
      setShareUrl(url);
      await copyToClipboard(url);
      
      trackShareGenerated();
      
      // Show success feedback (you could add a toast notification here)
      console.log('Share URL copied to clipboard:', url);
    } catch (error) {
      console.error('Error creating share link:', error);
      // You could add error toast notification here
    } finally {
      setIsSharing(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!submission || recommendations.length === 0) return;

    setIsGeneratingPDF(true);
    try {
      await generatePDF(recommendations, submission);
      trackPDFDownload();
    } catch (error) {
      console.error('Error generating PDF:', error);
      // You could add error toast notification here
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handleCopyShareUrl = async () => {
    if (!shareUrl) return;
    
    try {
      await copyToClipboard(shareUrl);
      // You could add success toast notification here
      console.log('Share URL copied to clipboard');
    } catch (error) {
      console.error('Error copying share URL:', error);
    }
  };

  const generateGoogleMapsUrl = (placeName: string, city: string) => {
    const query = encodeURIComponent(`${placeName} ${city}`);
    return `https://www.google.com/maps/search/?api=1&query=${query}`;
  };

  const getPlaceholderImage = (placeName: string, city: string) => {
    // Generate consistent placeholder based on place name
    const seed = placeName.toLowerCase().replace(/\s+/g, '-');
    return `https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&h=400&fit=crop&auto=format&q=80&seed=${seed}`;
  };

  const getMatchReasons = (match: RecommendationMatch, userPreferences: TravelPreference) => {
    const reasons = [];
    
    if (userPreferences.destination.toLowerCase() !== 'surprise me' && 
        userPreferences.destination.toLowerCase() !== 'anywhere' &&
        match.place.city.toLowerCase().includes(userPreferences.destination.toLowerCase())) {
      reasons.push(`${userPreferences.destination} destination`);
    }
    
    // Add matching tags as reasons
    const displayTags = match.matchingTags.filter(tag => tag !== 'editorial pick').slice(0, 3);
    reasons.push(...displayTags);
    
    return reasons.join(' · ');
  };

  const handleFilterChange = (filtered: RecommendationMatch[]) => {
    setFilteredRecommendations(filtered);
  };

  const handleSuggestionClick = (suggestion: string) => {
    if (!submission) return;
    
    let updatedSubmission = { ...submission };
    
    switch (suggestion) {
      case 'widen-destination':
        updatedSubmission.destination = 'anywhere';
        break;
      case 'try-elegant':
        updatedSubmission.travel_style = 'design-aesthetic';
        break;
      case 'show-design':
        updatedSubmission.accommodation_type = 'design-stays';
        break;
    }
    
    setSubmission(updatedSubmission);
    const newMatches = getPersonalizedRecommendations(updatedSubmission);
    setRecommendations(newMatches);
    setFilteredRecommendations(newMatches);
    
    showToast(`Updated preferences - found ${newMatches.length} new matches`);
  };

  // Skeleton Card Component
  const SkeletonCard = () => (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-stone-100">
      {/* Image skeleton */}
      <div className="aspect-[3/2] bg-stone-200 animate-pulse" />
      
      {/* Content skeleton */}
      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            {/* Name skeleton */}
            <div className="h-6 bg-stone-200 rounded animate-pulse mb-2 w-3/4" />
            {/* City/type skeleton */}
            <div className="h-4 bg-stone-200 rounded animate-pulse w-1/2" />
          </div>
          {/* Match score skeleton */}
          <div className="w-12 h-12 bg-stone-200 rounded-full animate-pulse" />
        </div>
        
        {/* Tags skeleton */}
        <div className="flex gap-2 mb-4">
          <div className="h-6 bg-stone-200 rounded-full animate-pulse w-16" />
          <div className="h-6 bg-stone-200 rounded-full animate-pulse w-20" />
          <div className="h-6 bg-stone-200 rounded-full animate-pulse w-14" />
        </div>
        
        {/* Actions skeleton */}
        <div className="flex items-center justify-between pt-4 border-t border-stone-100">
          <div className="flex items-center gap-3">
            <div className="h-8 bg-stone-200 rounded-full animate-pulse w-16" />
            <div className="h-8 bg-stone-200 rounded-full animate-pulse w-16" />
          </div>
          <div className="h-8 bg-stone-200 rounded-full animate-pulse w-16" />
        </div>
      </div>
    </div>
  );
  useEffect(() => {
    loadRecommendations();
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50">
        {/* Header */}
        <div className="bg-white border-b border-stone-100">
          <div className="max-w-6xl mx-auto px-6 py-8">
            <div className="text-center">
              <div className="flex items-center justify-center gap-3 mb-4">
                <div className="w-10 h-10 bg-stone-900 rounded-full flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <span className="font-serif text-2xl text-stone-900">Atrium</span>
              </div>
              <h1 className="text-4xl lg:text-5xl font-serif text-stone-900 mb-4">
                Your Personal Curation
              </h1>
              <p className="text-xl text-stone-600 font-light max-w-2xl mx-auto leading-relaxed">
                Curating your perfect recommendations...
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-6 py-12">
          {/* Skeleton Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, index) => (
              <SkeletonCard key={index} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center">
          <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
          <h2 className="text-2xl font-serif text-stone-900 mb-4">We're Curating More Places</h2>
          <p className="text-stone-600 mb-6 leading-relaxed">{error}</p>
          <div className="space-y-3">
            <button
            onClick={loadRecommendations}
            className="inline-flex items-center gap-2 bg-stone-900 text-white px-6 py-3 rounded-full font-medium transition-all duration-300 hover:bg-stone-800"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
            <div>
              <button
                onClick={() => window.location.href = '/'}
                className="inline-flex items-center gap-2 text-stone-600 hover:text-stone-900 transition-colors"
              >
                ← Back to Home
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <div className="bg-white border-b border-stone-100">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between mb-6">
            <div></div>
            <button
              onClick={() => setShowFavoritesDrawer(true)}
              className="inline-flex items-center gap-2 bg-stone-100 hover:bg-stone-200 text-stone-700 px-4 py-2 rounded-full font-medium transition-all duration-300 hover:scale-105"
            >
              <Bookmark className="w-4 h-4" />
              Favorites ({savedPlaces.size})
            </button>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-10 h-10 bg-stone-900 rounded-full flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="font-serif text-2xl text-stone-900">Atrium</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-serif text-stone-900 mb-4">
              Your Personal Curation
            </h1>
            <p className="text-xl text-stone-600 font-light max-w-2xl mx-auto leading-relaxed">
              Based on your unique travel style, we've handpicked these places just for you.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Main content landmark */}
        <main id="main-content">
        {/* User Profile Summary */}
        {submission && (
          <div className="bg-white rounded-2xl shadow-sm border border-stone-100 p-8 mb-12">
            <div className="flex items-start gap-6">
              <div className="w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center flex-shrink-0">
                <User className="w-6 h-6 text-stone-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-serif text-stone-900 mb-2">
                  Hello, {submission.name}!
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm text-stone-600">
                  <div>
                    <span className="font-medium">Travel Style:</span> {formatPreferenceField(submission.travel_style)}
                  </div>
                  <div>
                    <span className="font-medium">Destination:</span> {submission.destination}
                  </div>
                  <div>
                    <span className="font-medium">Budget:</span> {formatPreferenceField(submission.budget)}
                  </div>
                  <div>
                    <span className="font-medium">Accommodation:</span> {formatPreferenceField(submission.accommodation_type)}
                  </div>
                  <div>
                    <span className="font-medium">Dining:</span> {formatPreferenceField(submission.dining_preference)}
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>Submitted {formatDate(submission.created_at)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Share and Export Actions */}
        {filteredRecommendations.length > 0 && submission && (
          <div className="bg-white rounded-2xl shadow-sm border border-stone-100 p-6 mb-12">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-serif text-stone-900 mb-1">Share Your Curation</h3>
                <p className="text-sm text-stone-600" id="share-description">Share these recommendations or download as PDF</p>
              </div>
              
              <div className="flex items-center gap-3">
                <button
                  onClick={handleShare}
                  disabled={isSharing}
                  aria-label="Create shareable link for your recommendations"
                  aria-describedby="share-description"
                  className="inline-flex items-center gap-2 bg-stone-100 hover:bg-stone-200 text-stone-700 px-4 py-2 rounded-full font-medium transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSharing ? (
                    <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Share2 className="w-4 h-4" aria-hidden="true" />
                  )}
                  {isSharing ? 'Creating link...' : 'Share List'}
                </button>
                
                <button
                  onClick={handleDownloadPDF}
                  disabled={isGeneratingPDF}
                  aria-label="Download your recommendations as PDF"
                  className="inline-flex items-center gap-2 bg-stone-900 text-white px-4 py-2 rounded-full font-medium transition-all duration-300 hover:bg-stone-800 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isGeneratingPDF ? (
                    <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Download className="w-4 h-4" aria-hidden="true" />
                  )}
                  {isGeneratingPDF ? 'Generating...' : 'Download PDF'}
                </button>
              </div>
            </div>

            {/* Share URL Display */}
            {shareUrl && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-green-800 mb-1">Share link created!</p>
                    <p className="text-xs text-green-700 truncate font-mono">{shareUrl}</p>
                  </div>
                  <button
                    onClick={handleCopyShareUrl}
                    aria-label="Copy share link to clipboard"
                    className="flex-shrink-0 inline-flex items-center gap-1 bg-green-100 hover:bg-green-200 text-green-800 px-3 py-1 rounded-full text-xs font-medium transition-colors"
                  >
                    <Copy className="w-3 h-3" aria-hidden="true" />
                    Copy
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Quick Refine Bar */}
        {recommendations.length > 0 && (
          <QuickRefine
            recommendations={recommendations}
            savedPlaces={savedPlaces}
            onFilterChange={handleFilterChange}
          />
        )}

        {/* Recommendations Grid */}
        {filteredRecommendations.length > 0 ? (
          <section className="space-y-8" aria-labelledby="recommendations-heading">
            <div className="text-center">
              <h2 id="recommendations-heading" className="text-3xl font-serif text-stone-900 mb-4">
                Your Curated Matches
              </h2>
              <p className="text-stone-600 font-light">
                {filteredRecommendations.length} place{filteredRecommendations.length !== 1 ? 's' : ''} perfectly aligned with your style
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" role="list">
              {filteredRecommendations.map((match, index) => (
                <div
                  key={match.place.id}
                  role="listitem"
                  className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-200"
                >
                  {/* Image */}
                  <div className="aspect-[3/2] overflow-hidden relative">
                    <img
                      src={match.place.image || getPlaceholderImage(match.place.name, match.place.city)}
                      alt={match.place.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    {/* Header with name, city and match score */}
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="text-xl font-serif text-stone-900 mb-1 leading-tight">
                          {match.place.name}
                        </h4>
                        <div className="text-sm text-stone-500">
                          {match.place.city} • Boutique stay
                        </div>
                      </div>

                      {/* Match Score Badge */}
                      <div className="relative">
                        <div 
                          role="img"
                          aria-label={`${match.matchPercentage > 0 ? `${match.matchPercentage}% match` : 'Editorial pick'} with your preferences`}
                          className={`w-12 h-12 rounded-full flex items-center justify-center text-xs font-bold cursor-pointer transition-all duration-200 ${
                            match.matchPercentage >= 80 ? 'bg-green-100 text-green-700 border-2 border-green-200' :
                            match.matchPercentage >= 60 ? 'bg-blue-100 text-blue-700 border-2 border-blue-200' :
                            match.matchPercentage >= 40 ? 'bg-amber-100 text-amber-700 border-2 border-amber-200' :
                            match.matchPercentage > 0 ? 'bg-stone-100 text-stone-700 border-2 border-stone-200' :
                            'bg-amber-100 text-amber-700 border-2 border-amber-200'
                          }`}
                          onMouseEnter={() => setShowTooltip(match.place.id)}
                          onMouseLeave={() => setShowTooltip(null)}
                        >
                          {match.matchPercentage > 0 ? `${match.matchPercentage}` : '★'}
                        </div>
                        
                        {/* Tooltip */}
                        {showTooltip === match.place.id && submission && (
                          <div className="absolute right-0 top-full mt-2 w-64 bg-stone-900 text-white text-xs rounded-lg p-3 z-10 shadow-lg">
                            <div className="font-medium mb-1 flex items-center gap-1">
                              <Info className="w-3 h-3" aria-hidden="true" />
                              Why this matches:
                            </div>
                            <div className="text-stone-300">
                              {getMatchReasons(match, submission)}
                            </div>
                            <div className="absolute -top-1 right-4 w-2 h-2 bg-stone-900 rotate-45"></div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {match.matchingTags.slice(0, 4).map((tag, tagIndex) => (
                        <span
                          key={tagIndex}
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            tag === 'editorial pick' 
                              ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                              : 'bg-stone-100 text-stone-700 border border-stone-200'
                          }`}
                        >
                          {tag === 'editorial pick' ? '✨ curated' : tag}
                        </span>
                      ))}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-4 border-t border-stone-100">
                      <div className="flex items-center gap-3">
                        {/* Save Button */}
                        <button
                          onClick={() => handleSaveToggle({
                            id: match.place.id,
                            name: match.place.name,
                            city: match.place.city,
                            image: match.place.image,
                            description: match.place.description
                          })}
                          disabled={savingStates.get(match.place.id) || false}
                          aria-label={savedPlaces.has(match.place.id) ? `Remove ${match.place.name} from favorites` : `Save ${match.place.name} to favorites`}
                          className={`flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                            savedPlaces.has(match.place.id)
                              ? 'bg-red-50 text-red-600 hover:bg-red-100'
                              : 'bg-stone-50 text-stone-600 hover:bg-stone-100'
                          } disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                          {savingStates.get(match.place.id) ? (
                            <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                          ) : savedPlaces.has(match.place.id) ? (
                            <Check className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <Heart className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>

                        {/* Google Maps Button */}
                        <a
                          href={generateGoogleMapsUrl(match.place.name, match.place.city)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`View ${match.place.name} on Google Maps (opens in new tab)`}
                          className="flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium bg-stone-50 text-stone-600 hover:bg-stone-100 transition-all duration-200"
                        >
                          <MapPin className="w-4 h-4" aria-hidden="true" />
                        </a>
                      </div>

                      {/* Share Button */}
                      <button
                        onClick={() => {
                          // Individual place share functionality could go here
                          console.log('Share place:', match.place.name);
                        }}
                        aria-label={`Share ${match.place.name}`}
                        className="flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium bg-stone-50 text-stone-600 hover:bg-stone-100 transition-all duration-200"
                      >
                        <Share2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : (
          /* Enhanced Empty State Panel */
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-2xl shadow-sm border border-stone-100 p-12 text-center">
              <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Wand2 className="w-8 h-8 text-stone-400" />
              </div>
              
              <h2 className="text-3xl font-serif text-stone-900 mb-4">
                We're still curating your kind of places
              </h2>
              
              <p className="text-lg text-stone-600 font-light leading-relaxed mb-8 max-w-md mx-auto">
                Our curators are adding more places that match your unique style. 
                Try these suggestions to discover more options:
              </p>
              
              {/* Suggestion Pills */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center mb-8">
                <button
                  onClick={() => handleSuggestionClick('widen-destination')}
                  aria-label="Widen your destination search to see more places"
                  className="inline-flex items-center gap-2 bg-stone-50 hover:bg-stone-100 text-stone-700 px-6 py-3 rounded-full font-medium transition-all duration-300 hover:scale-105"
                >
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                  Widen destination
                </button>
                
                <button
                  onClick={() => handleSuggestionClick('try-elegant')}
                  aria-label="Try elegant travel style to see different recommendations"
                  className="inline-flex items-center gap-2 bg-stone-50 hover:bg-stone-100 text-stone-700 px-6 py-3 rounded-full font-medium transition-all duration-300 hover:scale-105"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  Try Elegant
                </button>
                
                <button
                  onClick={() => handleSuggestionClick('show-design')}
                  aria-label="Show design-focused accommodation picks"
                  className="inline-flex items-center gap-2 bg-stone-50 hover:bg-stone-100 text-stone-700 px-6 py-3 rounded-full font-medium transition-all duration-300 hover:scale-105"
                >
                  <Wand2 className="w-4 h-4" aria-hidden="true" />
                  Show design picks
                </button>
              </div>
              
              <hr className="border-stone-100 mb-6" />
              
              <p className="text-sm text-stone-500">
                Or check back soon as we add more curated places to match your style
              </p>
            </div>
          </div>
        )}

        {/* Footer CTA */}
        {filteredRecommendations.length > 0 && (
          <div className="text-center mt-16 pt-12 border-t border-stone-100">
            <h3 className="text-2xl font-serif text-stone-900 mb-4">
              Ready to explore these places?
            </h3>
            <p className="text-stone-600 mb-6 max-w-md mx-auto">
              Get detailed guides, insider tips, and exclusive access to these handpicked recommendations.
            </p>
            <button className="inline-flex items-center gap-3 bg-stone-900 text-white px-8 py-4 rounded-full font-medium text-lg transition-all duration-300 hover:bg-stone-800 hover:scale-105">
              Get Full Access
              <Sparkles className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        )}
        </main>
      </div>

      {/* Favorites Drawer */}
      <FavoritesDrawer
        isOpen={showFavoritesDrawer}
        onClose={() => setShowFavoritesDrawer(false)}
        onSavedPlacesChange={handleSavedPlacesChange}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-stone-900 text-white px-4 py-3 rounded-lg shadow-lg z-50">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-green-400" aria-hidden="true" />
            <span className="text-sm font-medium">{toastMessage}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default PersonalizedRecommendations;