import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, X, MapPin, Star, ChevronDown, Grid2x2 as Grid, List, Import as SortAsc, Clock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { HelperCard } from '../components/HelperCard/HelperCard';
import type { Helper, ServiceType } from '../lib/supabase';

interface FilterState {
  search: string;
  serviceType: string;
  city: string;
  experience: string;
  rating: string;
  availability: boolean;
  verification: string;
}

const initialFilters: FilterState = {
  search: '',
  serviceType: '',
  city: '',
  experience: '',
  rating: '',
  availability: false,
  verification: '',
};

export function HelpersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [helpers, setHelpers] = useState<(Helper & { service_types: ServiceType })[]>([]);
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    ...initialFilters,
    serviceType: searchParams.get('type') || '',
  });

  const cities = useMemo(() => {
    const uniqueCities = [...new Set(helpers.map(h => h.city).filter(Boolean))];
    return uniqueCities.sort() as string[];
  }, [helpers]);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [helpersRes, typesRes] = await Promise.all([
        supabase
          .from('helpers')
          .select('*, service_types(*)')
          .order('rating_avg', { ascending: false }),
        supabase.from('service_types').select('*'),
      ]);

      if (helpersRes.data) setHelpers(helpersRes.data as any);
      if (typesRes.data) setServiceTypes(typesRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  }

  const filteredHelpers = useMemo(() => {
    return helpers.filter((helper) => {
      if (filters.search) {
        const search = filters.search.toLowerCase();
        const matchesName = helper.full_name.toLowerCase().includes(search);
        const matchesSkills = helper.skills.some(s => s.toLowerCase().includes(search));
        const matchesCity = helper.city?.toLowerCase().includes(search);
        if (!matchesName && !matchesSkills && !matchesCity) return false;
      }

      if (filters.serviceType && helper.service_types?.name.toLowerCase() !== filters.serviceType.toLowerCase()) {
        return false;
      }

      if (filters.city && helper.city !== filters.city) {
        return false;
      }

      if (filters.experience) {
        const [min, max] = filters.experience.split('-').map(Number);
        if (max !== undefined) {
          if (helper.experience_years < min || helper.experience_years > max) return false;
        } else {
          if (helper.experience_years < min) return false;
        }
      }

      if (filters.rating) {
        const minRating = parseFloat(filters.rating);
        if (helper.rating_avg < minRating) return false;
      }

      if (filters.availability && !helper.is_available) {
        return false;
      }

      if (filters.verification && helper.verification_status !== filters.verification) {
        return false;
      }

      return true;
    });
  }, [helpers, filters]);

  const sortedHelpers = useMemo(() => {
    return [...filteredHelpers].sort((a, b) => {
      if (a.verification_status === 'verified' && b.verification_status !== 'verified') return -1;
      if (a.verification_status !== 'verified' && b.verification_status === 'verified') return 1;
      if (a.rating_avg !== b.rating_avg) return b.rating_avg - a.rating_avg;
      return b.total_bookings - a.total_bookings;
    });
  }, [filteredHelpers]);

  function updateFilter(key: keyof FilterState, value: string | boolean) {
    setFilters(prev => ({ ...prev, [key]: value }));
  }

  function clearFilters() {
    setFilters(initialFilters);
    setSearchParams({});
  }

  const activeFilterCount = Object.entries(filters).filter(([key, value]) => {
    if (key === 'availability') return value === true;
    return value !== '' && value !== initialFilters[key as keyof FilterState];
  }).length;

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      {/* Header */}
      <div className="bg-gradient-to-br from-teal-600 to-emerald-700 text-white py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Find Your Perfect Helper</h1>
          <p className="text-teal-100 text-lg">
            Browse {helpers.length} verified maids, babysitters, and nannies
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filter Bar */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, skill, or city..."
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
            </div>

            {/* Filter Toggle (Mobile) */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden flex items-center justify-center gap-2 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl"
            >
              <Filter className="w-5 h-5" />
              Filters
              {activeFilterCount > 0 && (
                <span className="w-5 h-5 bg-teal-500 text-white text-xs rounded-full flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Desktop Filters */}
            <div className={`lg:flex gap-2 ${showFilters ? 'flex' : 'hidden lg:flex'}`}>
              {/* Service Type */}
              <select
                value={filters.serviceType}
                onChange={(e) => updateFilter('serviceType', e.target.value)}
                className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">All Services</option>
                {serviceTypes.map(type => (
                  <option key={type.id} value={type.name.toLowerCase()}>
                    {type.name}
                  </option>
                ))}
              </select>

              {/* City */}
              <select
                value={filters.city}
                onChange={(e) => updateFilter('city', e.target.value)}
                className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">All Cities</option>
                {cities.map(city => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>

              {/* Experience */}
              <select
                value={filters.experience}
                onChange={(e) => updateFilter('experience', e.target.value)}
                className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">Any Experience</option>
                <option value="0-2">0-2 years</option>
                <option value="3-5">3-5 years</option>
                <option value="6-10">6-10 years</option>
                <option value="10">10+ years</option>
              </select>

              {/* Rating */}
              <select
                value={filters.rating}
                onChange={(e) => updateFilter('rating', e.target.value)}
                className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">Any Rating</option>
                <option value="4.5">4.5+ stars</option>
                <option value="4">4+ stars</option>
                <option value="3.5">3.5+ stars</option>
              </select>

              {/* Verification */}
              <select
                value={filters.verification}
                onChange={(e) => updateFilter('verification', e.target.value)}
                className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">Verification Status</option>
                <option value="verified">Verified Only</option>
                <option value="pending">Pending</option>
              </select>
            </div>

            {/* View Mode Toggle */}
            <div className="hidden lg:flex items-center gap-2 border-l border-gray-200 pl-4">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-teal-100 text-teal-600' : 'text-gray-400 hover:text-gray-600'}`}
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-teal-100 text-teal-600' : 'text-gray-400 hover:text-gray-600'}`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Active Filters */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-gray-100">
              <span className="text-sm text-gray-600">Active filters:</span>
              {filters.serviceType && (
                <button
                  onClick={() => updateFilter('serviceType', '')}
                  className="flex items-center gap-1 px-3 py-1 bg-teal-50 text-teal-700 rounded-full text-sm"
                >
                  {serviceTypes.find(t => t.name.toLowerCase() === filters.serviceType)?.name}
                  <X className="w-3 h-3" />
                </button>
              )}
              {filters.city && (
                <button
                  onClick={() => updateFilter('city', '')}
                  className="flex items-center gap-1 px-3 py-1 bg-teal-50 text-teal-700 rounded-full text-sm"
                >
                  <MapPin className="w-3 h-3" />
                  {filters.city}
                  <X className="w-3 h-3" />
                </button>
              )}
              {filters.experience && (
                <button
                  onClick={() => updateFilter('experience', '')}
                  className="flex items-center gap-1 px-3 py-1 bg-teal-50 text-teal-700 rounded-full text-sm"
                >
                  <Clock className="w-3 h-3" />
                  {filters.experience} years
                  <X className="w-3 h-3" />
                </button>
              )}
              {filters.rating && (
                <button
                  onClick={() => updateFilter('rating', '')}
                  className="flex items-center gap-1 px-3 py-1 bg-teal-50 text-teal-700 rounded-full text-sm"
                >
                  <Star className="w-3 h-3" />
                  {filters.rating}+ stars
                  <X className="w-3 h-3" />
                </button>
              )}
              {filters.availability && (
                <button
                  onClick={() => updateFilter('availability', false)}
                  className="flex items-center gap-1 px-3 py-1 bg-teal-50 text-teal-700 rounded-full text-sm"
                >
                  Available
                  <X className="w-3 h-3" />
                </button>
              )}
              {filters.verification && (
                <button
                  onClick={() => updateFilter('verification', '')}
                  className="flex items-center gap-1 px-3 py-1 bg-teal-50 text-teal-700 rounded-full text-sm"
                >
                  {filters.verification}
                  <X className="w-3 h-3" />
                </button>
              )}
              <button
                onClick={clearFilters}
                className="text-sm text-gray-500 hover:text-gray-700 ml-2"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Results */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-gray-600">
            Showing {sortedHelpers.length} of {helpers.length} helpers
          </p>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <SortAsc className="w-4 h-4" />
            <span>Sorted by: Rating &rarr; Bookings</span>
          </div>
        </div>

        {/* Helper Grid/List */}
        {isLoading ? (
          <div className={`grid ${viewMode === 'grid' ? 'md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'} gap-6`}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
              <div key={i} className="bg-white rounded-2xl h-80 animate-pulse">
                <div className="h-48 bg-gray-200 rounded-t-2xl" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                  <div className="h-3 bg-gray-200 rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : sortedHelpers.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No helpers found</h3>
            <p className="text-gray-600 mb-4">Try adjusting your filters to find more helpers.</p>
            <button
              onClick={clearFilters}
              className="px-6 py-2 bg-teal-500 text-white rounded-xl font-medium hover:bg-teal-600 transition-colors"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div className={`grid ${viewMode === 'grid' ? 'md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'} gap-6`}>
            {sortedHelpers.map((helper) => (
              <HelperCard key={helper.id} helper={helper} />
            ))}
          </div>
        )}

        {/* Load More / Pagination would go here */}
      </div>
    </div>
  );
}
