import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { MapPin, Sparkles, Calendar, User, AlertCircle, RefreshCw, ExternalLink, ArrowLeft } from 'lucide-react';
import { getSharedRecommendations, type SharedRecommendation } from '../lib/shareRecommendations';
import { formatPreferenceField } from '../lib/recommendations';

const SharedRecommendations: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [sharedData, setSharedData] = useState<SharedRecommendation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const shareUuid = searchParams.get('uid');

  useEffect(() => {
    if (!shareUuid) {
      setError('Invalid share link. Please check the URL and try again.');
      setLoading(false);
      return;
    }

    loadSharedRecommendations();
  }, [shareUuid]);

  const loadSharedRecommendations = async () => {
    if (!shareUuid) return;

    setLoading(true);
    setError(null);

    try {
      const data = await getSharedRecommendations(shareUuid);
      
      if (!data) {
        setError('This shared link has expired or does not exist.');
        return;
      }

      setSharedData(data);
    } catch (err) {
      console.error('Failed to load shared recommendations:', err);
      setError('Unable to load shared recommendations. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const generateGoogleMapsUrl = (placeName: string, city: string) => {
    const query = encodeURIComponent(`${placeName} ${city}`);
    return `https://www.google.com/maps/search/?api=1&query=${query}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 text-stone-400 animate-spin mx-auto mb-4" />
          <p className="text-stone-600 font-light">Loading shared recommendations...</p>
        </div>
      </div>
    );
  }

  if (error || !sharedData) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center">
          <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
          <h2 className="text-2xl font-serif text-stone-900 mb-4">Unable to Load Recommendations</h2>
          <p className="text-stone-600 mb-6 leading-relaxed">{error}</p>
          <div className="space-y-3">
            <button
              onClick={loadSharedRecommendations}
              className="inline-flex items-center gap-2 bg-stone-900 text-white px-6 py-3 rounded-full font-medium transition-all duration-300 hover:bg-stone-800"
            >
              <RefreshCw className="w-4 h-4" />
              Try Again
            </button>
            <div>
              <button
                onClick={() => navigate('/')}
                className="inline-flex items-center gap-2 text-stone-600 hover:text-stone-900 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Go to Atrium
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const { recommendations_data: recommendations, user_preferences: userPreferences } = sharedData;

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="bg-white border-b border-stone-100">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-10 h-10 bg-stone-900 rounded-full flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="font-serif text-2xl text-stone-900">Atrium</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-serif text-stone-900 mb-4">
              Shared Travel Curation
            </h1>
            <p className="text-xl text-stone-600 font-light max-w-2xl mx-auto leading-relaxed">
              {userPreferences.name} has shared their personalized travel recommendations with you.
            </p>
            <div className="mt-4 text-sm text-stone-500">
              Viewed {sharedData.view_count} time{sharedData.view_count !== 1 ? 's' : ''} • 
              Shared {formatDate(sharedData.created_at)}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        {/* User Profile Summary */}
        <div className="bg-white rounded-2xl shadow-sm border border-stone-100 p-8 mb-12">
          <div className="flex items-start gap-6">
            <div className="w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center flex-shrink-0">
              <User className="w-6 h-6 text-stone-600" />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-serif text-stone-900 mb-2">
                {userPreferences.name}'s Travel Style
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm text-stone-600">
                <div>
                  <span className="font-medium">Travel Style:</span> {formatPreferenceField(userPreferences.travel_style)}
                </div>
                <div>
                  <span className="font-medium">Destination:</span> {userPreferences.destination}
                </div>
                <div>
                  <span className="font-medium">Budget:</span> {formatPreferenceField(userPreferences.budget)}
                </div>
                <div>
                  <span className="font-medium">Accommodation:</span> {formatPreferenceField(userPreferences.accommodation_type)}
                </div>
                <div>
                  <span className="font-medium">Dining:</span> {formatPreferenceField(userPreferences.dining_preference)}
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span>Created {formatDate(userPreferences.created_at)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recommendations Grid */}
        <div className="space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-serif text-stone-900 mb-4">
              Curated Recommendations
            </h2>
            <p className="text-stone-600 font-light">
              {recommendations.length} place{recommendations.length !== 1 ? 's' : ''} perfectly aligned with their style
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {recommendations.map((match, index) => (
              <div
                key={match.place.id}
                className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-2 opacity-0 animate-fade-in"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                {/* Image */}
                <div className="aspect-[4/3] overflow-hidden relative">
                  <img
                    src={match.place.image}
                    alt={match.place.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>

                {/* Content */}
                <div className="p-8">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-2xl font-serif text-stone-900 mb-2 leading-tight">
                        {match.place.name}
                      </h3>
                      <div className="flex items-center gap-2 text-stone-500 mb-3">
                        <MapPin className="w-4 h-4 flex-shrink-0" />
                        <span className="text-sm font-medium">{match.place.city}</span>
                      </div>
                    </div>
                    
                    {/* Match Score */}
                    <div className="text-right">
                      <div className="text-xs text-stone-500 mb-2 font-medium uppercase tracking-wide">Match</div>
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xs font-bold shadow-sm ${
                        match.matchPercentage >= 80 ? 'bg-green-600 text-white' :
                        match.matchPercentage >= 60 ? 'bg-blue-600 text-white' :
                        match.matchPercentage >= 40 ? 'bg-amber-600 text-white' :
                        match.matchPercentage > 0 ? 'bg-stone-600 text-white' :
                        'bg-amber-100 text-amber-800 border-2 border-amber-200'
                      }`}>
                        {match.matchPercentage > 0 ? `${match.matchPercentage}%` : '★'}
                      </div>
                    </div>
                  </div>

                  <p className="text-stone-700 leading-relaxed mb-6 text-base font-light">
                    {match.place.description}
                  </p>

                  {/* Matching Tags */}
                  <div className="space-y-3 mb-6">
                    <div className="text-xs text-stone-500 font-semibold uppercase tracking-wider">
                      {match.matchingTags.includes('editorial pick') ? 'Editorial pick:' : 'Why this matches:'}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {match.matchingTags.map((tag, tagIndex) => (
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
                  </div>

                  {/* Google Maps Link */}
                  <div className="pt-4 border-t border-stone-100">
                    <a
                      href={generateGoogleMapsUrl(match.place.name, match.place.city)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-stone-600 hover:text-stone-900 transition-colors text-sm font-medium"
                    >
                      <MapPin className="w-4 h-4" />
                      View on Google Maps
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer CTA */}
        <div className="text-center mt-16 pt-12 border-t border-stone-100">
          <h3 className="text-2xl font-serif text-stone-900 mb-4">
            Want your own personalized recommendations?
          </h3>
          <p className="text-stone-600 mb-6 max-w-md mx-auto">
            Discover places tailored to your unique travel style with Atrium's curated recommendations.
          </p>
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-3 bg-stone-900 text-white px-8 py-4 rounded-full font-medium text-lg transition-all duration-300 hover:bg-stone-800 hover:scale-105"
          >
            Start Your Discovery
            <Sparkles className="w-5 h-5" />
          </button>
        </div>
      </main>
    </div>
  );
};

export default SharedRecommendations;