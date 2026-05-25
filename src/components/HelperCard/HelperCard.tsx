import { Link } from 'react-router-dom';
import { Star, MapPin, Award, Clock, ChevronRight } from 'lucide-react';
import type { Helper, ServiceType } from '../../lib/supabase';

interface HelperCardProps {
  helper: Helper & { service_types?: ServiceType };
  featured?: boolean;
}

export function HelperCard({ helper, featured = false }: HelperCardProps) {
  const serviceName = helper.service_types?.name || 'Helper';
  const avatarUrl = helper.avatar_url || `https://images.pexels.com/photo/people-portrait?w=400&h=400&fit=crop&auto=${helper.id}`;

  return (
    <Link
      to={`/helpers/${helper.id}`}
      className={`group relative bg-white rounded-2xl overflow-hidden transition-all duration-300 ${
        featured
          ? 'shadow-xl hover:shadow-2xl hover:-translate-y-2'
          : 'shadow-md hover:shadow-xl hover:-translate-y-1'
      }`}
    >
      {/* Featured Badge */}
      {helper.verification_status === 'verified' && (
        <div className="absolute top-3 right-3 z-10">
          <div className="bg-teal-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-lg">
            <Award className="w-3 h-3" />
            Verified
          </div>
        </div>
      )}

      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={avatarUrl}
          alt={helper.full_name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

        {/* Service Type Badge */}
        <div className="absolute bottom-3 left-3">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
            serviceName === 'Maid'
              ? 'bg-amber-100 text-amber-700'
              : serviceName === 'Babysitter'
              ? 'bg-pink-100 text-pink-700'
              : 'bg-sky-100 text-sky-700'
          }`}>
            {serviceName}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="font-bold text-gray-900 text-lg group-hover:text-teal-600 transition-colors">
              {helper.full_name}
            </h3>
            <div className="flex items-center gap-1.5 text-gray-500 text-sm">
              <MapPin className="w-3.5 h-3.5" />
              <span>{helper.city || 'Location not specified'}</span>
            </div>
          </div>
          <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg">
            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span className="font-semibold text-gray-900">
              {helper.rating_avg > 0 ? helper.rating_avg.toFixed(1) : 'New'}
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4 text-teal-500" />
            <span>{helper.experience_years} yrs exp</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500" />
            <span>{helper.total_bookings} bookings</span>
          </div>
        </div>

        {/* Skills Preview */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {helper.skills.slice(0, 3).map((skill) => (
            <span
              key={skill}
              className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-md"
            >
              {skill}
            </span>
          ))}
          {helper.skills.length > 3 && (
            <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-md">
              +{helper.skills.length - 3}
            </span>
          )}
        </div>

        {/* Price & CTA */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div>
            <span className="text-xs text-gray-500">Starting from</span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-bold text-teal-600">${helper.hourly_rate}</span>
              <span className="text-sm text-gray-500">/hr</span>
            </div>
          </div>
          <div className="flex items-center gap-1 text-teal-600 font-medium group-hover:gap-2 transition-all">
            View Profile
            <ChevronRight className="w-4 h-4" />
          </div>
        </div>
      </div>
    </Link>
  );
}
