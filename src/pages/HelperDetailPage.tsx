import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Star, MapPin, Clock, Award, Phone, Mail, ChevronLeft, Share2,
  Heart, Calendar, CheckCircle, XCircle, MessageSquare, ThumbsUp
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Helper, ServiceType, ServicePlan, Review } from '../lib/supabase';
import { BookingModal } from '../components/BookingModal';

export function HelperDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [helper, setHelper] = useState<(Helper & { service_types: ServiceType }) | null>(null);
  const [servicePlans, setServicePlans] = useState<ServicePlan[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'about' | 'reviews' | 'gallery'>('about');

  useEffect(() => {
    if (id) {
      loadData(id);
    }
  }, [id]);

  async function loadData(helperId: string) {
    try {
      const [helperRes, plansRes, reviewsRes] = await Promise.all([
        supabase
          .from('helpers')
          .select('*, service_types(*)')
          .eq('id', helperId)
          .single(),
        supabase.from('service_plans').select('*').order('base_price'),
        supabase
          .from('reviews')
          .select('*')
          .eq('helper_id', helperId)
          .order('created_at', { ascending: false })
          .limit(10),
      ]);

      if (helperRes.data) setHelper(helperRes.data as any);
      if (plansRes.data) setServicePlans(plansRes.data);
      if (reviewsRes.data) setReviews(reviewsRes.data as Review[]);
    } catch (error) {
      console.error('Error loading helper:', error);
    } finally {
      setIsLoading(false);
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-32 mb-6" />
            <div className="bg-white rounded-2xl p-6">
              <div className="flex gap-6">
                <div className="w-64 h-64 bg-gray-200 rounded-xl" />
                <div className="flex-1 space-y-4">
                  <div className="h-8 bg-gray-200 rounded w-3/4" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                  <div className="h-4 bg-gray-200 rounded w-1/4" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!helper) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Helper not found</h2>
          <p className="text-gray-600 mb-4">The helper you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate('/helpers')}
            className="px-6 py-2 bg-teal-500 text-white rounded-xl font-medium"
          >
            Browse all helpers
          </button>
        </div>
      </div>
    );
  }

  const avatarUrl = helper.avatar_url || `https://images.pexels.com/photo/people-portrait?w=400&h=400&fit=crop&auto=${helper.id}`;
  const serviceName = helper.service_types?.name || 'Helper';

  const stats = [
    { label: 'Years Experience', value: helper.experience_years },
    { label: 'Total Bookings', value: helper.total_bookings },
    { label: 'Reviews', value: helper.total_reviews },
    { label: 'Rating', value: helper.rating_avg > 0 ? helper.rating_avg.toFixed(1) : 'New' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      {/* Back Button */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-teal-600 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
          Back to helpers
        </button>
      </div>

      {/* Hero Section */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <img
                src={avatarUrl}
                alt={helper.full_name}
                className="w-48 h-48 lg:w-64 lg:h-64 rounded-2xl object-cover shadow-xl"
              />
              {helper.verification_status === 'verified' && (
                <div className="absolute -bottom-3 -right-3 bg-teal-500 text-white px-4 py-1.5 rounded-lg flex items-center gap-2 shadow-lg">
                  <Award className="w-4 h-4" />
                  <span className="font-semibold">Verified</span>
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mb-3 ${
                    serviceName === 'Maid'
                      ? 'bg-amber-100 text-amber-700'
                      : serviceName === 'Babysitter'
                      ? 'bg-pink-100 text-pink-700'
                      : 'bg-sky-100 text-sky-700'
                  }`}>
                    {serviceName}
                  </span>
                  <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
                    {helper.full_name}
                  </h1>
                  {helper.city && (
                    <div className="flex items-center gap-2 text-gray-600 mb-2">
                      <MapPin className="w-5 h-5" />
                      <span>{helper.city}{helper.area && `, ${helper.area}`}</span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <button className="p-2.5 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
                    <Share2 className="w-5 h-5 text-gray-600" />
                  </button>
                  <button className="p-2.5 bg-gray-100 hover:bg-red-100 rounded-xl transition-colors group">
                    <Heart className="w-5 h-5 text-gray-600 group-hover:text-red-500" />
                  </button>
                </div>
              </div>

              {/* Rating */}
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center gap-2 bg-amber-50 px-4 py-2 rounded-xl">
                  <Star className="w-6 h-6 text-amber-500 fill-amber-500" />
                  <span className="text-2xl font-bold text-gray-900">
                    {helper.rating_avg > 0 ? helper.rating_avg.toFixed(1) : 'New'}
                  </span>
                </div>
                {helper.total_reviews > 0 && (
                  <span className="text-gray-600">({helper.total_reviews} reviews)</span>
                )}
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                {stats.map((stat) => (
                  <div key={stat.label} className="bg-gray-50 rounded-xl p-4 text-center">
                    <div className="text-2xl font-bold text-teal-600">{stat.value}</div>
                    <div className="text-sm text-gray-600">{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Skills */}
              <div className="flex flex-wrap gap-2 mb-6">
                {helper.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1.5 bg-teal-50 text-teal-700 rounded-lg text-sm font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              {/*Languages */}
              {helper.languages.length > 0 && (
                <div className="text-sm text-gray-600 mb-6">
                  <span className="font-medium">Languages: </span>
                  {helper.languages.join(', ')}
                </div>
              )}

              {/* Price & CTA */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="flex items-baseline gap-2">
                  <span className="text-sm text-gray-500">Starting from</span>
                  <span className="text-3xl font-bold text-teal-600">${helper.hourly_rate}</span>
                  <span className="text-gray-600">/hour</span>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowBookingModal(true)}
                    disabled={!helper.is_available}
                    className="px-8 py-3 bg-gradient-to-r from-teal-500 to-emerald-600 text-white rounded-xl font-semibold shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {helper.is_available ? 'Book Now' : 'Currently Unavailable'}
                  </button>
                  <button className="px-6 py-3 border-2 border-gray-200 text-gray-700 rounded-xl font-semibold hover:border-teal-300 transition-colors flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" />
                    Contact
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs & Content*/}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="flex gap-4 border-b border-gray-200 mb-8">
          <button
            onClick={() => setActiveTab('about')}
            className={`pb-4 px-2 font-medium transition-colors ${
              activeTab === 'about'
                ? 'text-teal-600 border-b-2 border-teal-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            About
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`pb-4 px-2 font-medium transition-colors ${
              activeTab === 'reviews'
                ? 'text-teal-600 border-b-2 border-teal-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Reviews ({helper.total_reviews})
          </button>
          <button
            onClick={() => setActiveTab('gallery')}
            className={`pb-4 px-2 font-medium transition-colors ${
              activeTab === 'gallery'
                ? 'text-teal-600 border-b-2 border-teal-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Gallery
          </button>
        </div>

        {activeTab === 'about' && (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              {/* Bio */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">About {helper.full_name}</h3>
                <p className="text-gray-600 leading-relaxed">
                  {helper.bio || `${helper.full_name} is a dedicated ${serviceName.toLowerCase()} with ${helper.experience_years} years of experience. They are skilled in ${helper.skills.slice(0, 3).join(', ')}, and more.`}
                </p>
              </div>

              {/* Service Plans */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Service Plans</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  {servicePlans.map((plan) => (
                    <div
                      key={plan.id}
                      className="border border-gray-100 rounded-xl p-4 hover:border-teal-200 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-semibold text-gray-900">{plan.name}</h4>
                          <p className="text-sm text-gray-500">{plan.description}</p>
                        </div>
                        {plan.discount_percent > 0 && (
                          <span className="bg-amber-100 text-amber-700 text-xs font-semibold px-2 py-1 rounded">
                            {plan.discount_percent}% off
                          </span>
                        )}
                      </div>
                      <div className="flex items-baseline gap-1 mb-2">
                        <span className="text-2xl font-bold text-teal-600">${plan.base_price}</span>
                        <span className="text-gray-500 text-sm">/{plan.duration_type}</span>
                      </div>
                      <p className="text-sm text-gray-600">
                        {plan.hours_per_day} hrs/day, {plan.days_per_week} days/week
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Verification Status */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Verification Status</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    {helper.verification_status === 'verified' ? (
                      <CheckCircle className="w-5 h-5 text-teal-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-gray-400" />
                    )}
                    <span className={helper.verification_status === 'verified' ? 'text-gray-700' : 'text-gray-500'}>
                      Background Verified
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-teal-500" />
                    <span className="text-gray-700">Identity Confirmed</span>
                  </div>
                  <div className="flex items-center gap-3">
                    {helper.is_available ? (
                      <CheckCircle className="w-5 h-5 text-teal-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-gray-400" />
                    )}
                    <span className={helper.is_available ? 'text-gray-700' : 'text-gray-500'}>
                      Currently Available
                    </span>
                  </div>
                </div>
              </div>

              {/* Contact Info */}
              {(helper.phone || helper.email) && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Contact Information</h3>
                  <div className="space-y-3">
                    {helper.phone && (
                      <div className="flex items-center gap-3 text-gray-600">
                        <Phone className="w-5 h-5" />
                        <span>{helper.phone}</span>
                      </div>
                    )}
                    {helper.email && (
                      <div className="flex items-center gap-3 text-gray-600">
                        <Mail className="w-5 h-5" />
                        <span>{helper.email}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            {reviews.length === 0 ? (
              <div className="text-center py-12">
                <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No reviews yet</h3>
                <p className="text-gray-600">Be the first to review {helper.full_name} after booking.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {reviews.map((review) => (
                  <div key={review.id} className="border-b border-gray-100 pb-6 last:border-0">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                        <span className="text-gray-600 font-semibold">
                          {review.is_anonymous ? 'A' : 'U'}
                        </span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="font-semibold text-gray-900">
                            {review.is_anonymous ? 'Anonymous' : 'User'}
                          </span>
                          <div className="flex gap-0.5">
                            {[1, 2, 3, 4, 5].map((i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${i <= review.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-gray-600">{review.comment}</p>
                        {review.pros && review.pros.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {review.pros.map((pro) => (
                              <span key={pro} className="flex items-center gap-1 text-sm text-green-600 bg-green-50 px-2 py-1 rounded">
                                <ThumbsUp className="w-3 h-3" />
                                {pro}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'gallery' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="text-center py-12 text-gray-500">
              <p>Work photos coming soon...</p>
            </div>
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {showBookingModal && (
        <BookingModal
          helper={helper}
          servicePlans={servicePlans}
          onClose={() => setShowBookingModal(false)}
        />
      )}
    </div>
  );
}
