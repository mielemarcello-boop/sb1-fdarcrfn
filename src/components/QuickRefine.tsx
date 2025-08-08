import React, { useState, useEffect } from 'react';
import { Filter, X, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import type { RecommendationMatch } from '../lib/recommendations';

export interface QuickRefineFilters {
  vibe: string;
  price: string;
  types: string[];
  onlySaved: boolean;
}

interface QuickRefineProps {
  recommendations: RecommendationMatch[];
  savedPlaces: Set<number>;
  onFilterChange: (filteredRecommendations: RecommendationMatch[]) => void;
}

const QuickRefine: React.FC<QuickRefineProps> = ({
  recommendations,
  savedPlaces,
  onFilterChange
}) => {
  const [filters, setFilters] = useState<QuickRefineFilters>({
    vibe: '',
    price: '',
    types: [],
    onlySaved: false
  });
  const [isExpanded, setIsExpanded] = useState(false);

  // Available filter options
  const vibeOptions = [
    { value: '', label: 'Any vibe' },
    { value: 'romantic', label: 'Romantic' },
    { value: 'buzzy', label: 'Buzzy' },
    { value: 'calm', label: 'Calm' },
    { value: 'sophisticated', label: 'Sophisticated' },
    { value: 'intimate', label: 'Intimate' },
    { value: 'elegant', label: 'Elegant' }
  ];

  const priceOptions = [
    { value: '', label: 'Any price' },
    { value: 'budget', label: 'Budget-friendly' },
    { value: 'mid-range', label: 'Mid-range' },
    { value: 'premium', label: 'Premium' },
    { value: 'luxury', label: 'Luxury' }
  ];

  const typeOptions = [
    { value: 'boutique', label: 'Boutique' },
    { value: 'design', label: 'Design' },
    { value: 'cultural', label: 'Cultural' },
    { value: 'wellness', label: 'Wellness' },
    { value: 'nightlife', label: 'Nightlife' },
    { value: 'hidden', label: 'Hidden gems' },
    { value: 'local', label: 'Local' },
    { value: 'premium', label: 'Premium' }
  ];

  // Apply filters to recommendations
  const applyFilters = (currentFilters: QuickRefineFilters) => {
    let filtered = [...recommendations];

    // Filter by vibe
    if (currentFilters.vibe) {
      filtered = filtered.filter(match =>
        match.place.tags.some(tag => 
          tag.toLowerCase().includes(currentFilters.vibe.toLowerCase())
        )
      );
    }

    // Filter by price
    if (currentFilters.price) {
      const priceTagMap: { [key: string]: string[] } = {
        'budget': ['local', 'authentic', 'specialty-coffee'],
        'mid-range': ['boutique', 'design', 'natural-wine'],
        'premium': ['premium', 'elegant', 'sophisticated'],
        'luxury': ['premium', 'michelin', 'unique', 'celebrity']
      };

      const priceTags = priceTagMap[currentFilters.price] || [];
      filtered = filtered.filter(match =>
        match.place.tags.some(tag => priceTags.includes(tag))
      );
    }

    // Filter by types
    if (currentFilters.types.length > 0) {
      filtered = filtered.filter(match =>
        currentFilters.types.some(type =>
          match.place.tags.some(tag => 
            tag.toLowerCase().includes(type.toLowerCase())
          )
        )
      );
    }

    // Filter by saved only
    if (currentFilters.onlySaved) {
      filtered = filtered.filter(match => savedPlaces.has(match.place.id));
    }

    onFilterChange(filtered);
  };

  // Update filters and apply them
  const updateFilters = (newFilters: Partial<QuickRefineFilters>) => {
    const updatedFilters = { ...filters, ...newFilters };
    setFilters(updatedFilters);
    applyFilters(updatedFilters);
  };

  // Reset all filters
  const resetFilters = () => {
    const resetFilters = {
      vibe: '',
      price: '',
      types: [],
      onlySaved: false
    };
    setFilters(resetFilters);
    applyFilters(resetFilters);
  };

  // Toggle type filter
  const toggleType = (type: string) => {
    const newTypes = filters.types.includes(type)
      ? filters.types.filter(t => t !== type)
      : [...filters.types, type];
    updateFilters({ types: newTypes });
  };

  // Count active filters
  const activeFiltersCount = [
    filters.vibe,
    filters.price,
    filters.types.length > 0,
    filters.onlySaved
  ].filter(Boolean).length;

  // Apply initial filters on mount
  useEffect(() => {
    applyFilters(filters);
  }, [recommendations, savedPlaces]);

  return (
    <>
      {/* Desktop Version */}
      <div className="hidden md:block sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-stone-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-stone-700">
              <Filter className="w-4 h-4" aria-hidden="true" />
              <span className="font-medium text-sm">Quick refine:</span>
            </div>

            {/* Vibe Filter */}
            <div className="flex items-center gap-2">
              <label htmlFor="vibe-filter" className="text-sm text-stone-600 font-medium">Vibe:</label>
              <select
                id="vibe-filter"
                value={filters.vibe}
                onChange={(e) => updateFilters({ vibe: e.target.value })}
                aria-label="Filter recommendations by vibe"
                className="text-sm border border-stone-200 rounded-full px-3 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-stone-300 focus:border-transparent"
              >
                {vibeOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Filter */}
            <div className="flex items-center gap-2">
              <label htmlFor="price-filter" className="text-sm text-stone-600 font-medium">Price:</label>
              <select
                id="price-filter"
                value={filters.price}
                onChange={(e) => updateFilters({ price: e.target.value })}
                aria-label="Filter recommendations by price range"
                className="text-sm border border-stone-200 rounded-full px-3 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-stone-300 focus:border-transparent"
              >
                {priceOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Type Chips */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-stone-600 font-medium">Type:</span>
              <div className="flex flex-wrap gap-1" role="group" aria-label="Filter by place type">
                {typeOptions.slice(0, 4).map(option => (
                  <button
                    key={option.value}
                    onClick={() => toggleType(option.value)}
                    aria-pressed={filters.types.includes(option.value)}
                    aria-label={`${filters.types.includes(option.value) ? 'Remove' : 'Add'} ${option.label} filter`}
                    className={`text-xs px-3 py-1 rounded-full border transition-all duration-200 ${
                      filters.types.includes(option.value)
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-white text-stone-600 border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Only Saved Toggle */}
            <div className="flex items-center gap-2">
              <label htmlFor="only-saved-toggle" className="flex items-center gap-2 cursor-pointer">
                <input
                  id="only-saved-toggle"
                  type="checkbox"
                  checked={filters.onlySaved}
                  onChange={(e) => updateFilters({ onlySaved: e.target.checked })}
                  aria-describedby="only-saved-description"
                  className="w-4 h-4 text-stone-900 border-stone-300 rounded focus:ring-stone-500"
                />
                <span id="only-saved-description" className="text-sm text-stone-600 font-medium">Only saved</span>
              </label>
            </div>

            {/* Active Filters & Reset */}
            <div className="flex items-center gap-3 ml-auto">
              {activeFiltersCount > 0 && (
                <span className="text-xs text-stone-500">
                  {activeFiltersCount} filter{activeFiltersCount !== 1 ? 's' : ''} active
                </span>
              )}
              {activeFiltersCount > 0 && (
                <button
                  onClick={resetFilters}
                  aria-label="Reset all active filters"
                  className="inline-flex items-center gap-1 text-xs text-stone-500 hover:text-stone-700 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Version - Collapsible Sheet */}
      <div className="md:hidden sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-stone-100 shadow-sm">
        <div className="px-4 py-3">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            aria-expanded={isExpanded}
            aria-controls="mobile-filters"
            aria-label={`${isExpanded ? 'Collapse' : 'Expand'} filter options`}
            className="w-full flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-stone-600" aria-hidden="true" />
              <span className="font-medium text-sm text-stone-700">
                Refine results
                {activeFiltersCount > 0 && (
                  <span className="ml-2 text-xs text-stone-500">
                    ({activeFiltersCount})
                  </span>
                )}
              </span>
            </div>
            {isExpanded ? (
              <ChevronUp className="w-4 h-4 text-stone-600" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4 text-stone-600" aria-hidden="true" />
            )}
          </button>

          {/* Expanded Mobile Filters */}
          {isExpanded && (
            <div id="mobile-filters" className="mt-4 space-y-4 pb-2">
              {/* Vibe & Price Row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="mobile-vibe-filter" className="block text-xs text-stone-600 font-medium mb-1">Vibe</label>
                  <select
                    id="mobile-vibe-filter"
                    value={filters.vibe}
                    onChange={(e) => updateFilters({ vibe: e.target.value })}
                    aria-label="Filter recommendations by vibe"
                    className="w-full text-sm border border-stone-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-stone-300"
                  >
                    {vibeOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="mobile-price-filter" className="block text-xs text-stone-600 font-medium mb-1">Price</label>
                  <select
                    id="mobile-price-filter"
                    value={filters.price}
                    onChange={(e) => updateFilters({ price: e.target.value })}
                    aria-label="Filter recommendations by price range"
                    className="w-full text-sm border border-stone-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-stone-300"
                  >
                    {priceOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Type Chips */}
              <div>
                <span className="block text-xs text-stone-600 font-medium mb-2">Type</span>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by place type">
                  {typeOptions.map(option => (
                    <button
                      key={option.value}
                      onClick={() => toggleType(option.value)}
                      aria-pressed={filters.types.includes(option.value)}
                      aria-label={`${filters.types.includes(option.value) ? 'Remove' : 'Add'} ${option.label} filter`}
                      className={`text-xs px-3 py-1.5 rounded-full border transition-all duration-200 ${
                        filters.types.includes(option.value)
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-white text-stone-600 border-stone-200'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Only Saved & Reset Row */}
              <div className="flex items-center justify-between pt-2 border-t border-stone-100">
                <label htmlFor="mobile-only-saved-toggle" className="flex items-center gap-2 cursor-pointer">
                  <input
                    id="mobile-only-saved-toggle"
                    type="checkbox"
                    checked={filters.onlySaved}
                    onChange={(e) => updateFilters({ onlySaved: e.target.checked })}
                    aria-describedby="mobile-only-saved-description"
                    className="w-4 h-4 text-stone-900 border-stone-300 rounded focus:ring-stone-500"
                  />
                  <span id="mobile-only-saved-description" className="text-sm text-stone-600 font-medium">Only saved</span>
                </label>

                {activeFiltersCount > 0 && (
                  <button
                    onClick={resetFilters}
                    aria-label="Reset all active filters"
                    className="inline-flex items-center gap-1 text-sm text-stone-500 hover:text-stone-700 transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    Reset all
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default QuickRefine;