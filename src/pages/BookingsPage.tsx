import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar, Clock, MapPin, AlertCircle, CheckCircle, XCircle,
  TrendingUp, Users, Filter, ChevronDown
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Booking, Helper, ServicePlan } from '../lib/supabase';

interface BookingWithDetails extends Booking {
  helpers: Helper;
  service_plans: ServicePlan;
}

export function BookingsPage() {
  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [expandedBooking, setExpandedBooking] = useState<string | null>(null);

  useEffect(() => {
    loadBookings();
  }, []);

  async function loadBookings() {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          *,
          helpers (*),
          service_plans (*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data) setBookings(data as BookingWithDetails[]);
    } catch (error) {
      console.error('Error loading bookings:', error);
    } finally {
      setIsLoading(false);
    }
  }

  const filteredBookings = bookings.filter((booking) => {
    if (activeFilter === 'all') return true;
    return booking.status === activeFilter;
  });

  const stats = [
    { label: 'Total Bookings', value: bookings.length, icon: Calendar, color: 'teal' },
    { label: 'Pending', value: bookings.filter(b => b.status === 'pending').length, icon: Clock, color: 'amber' },
    { label: 'Active', value: bookings.filter(b => b.status === 'confirmed' || b.status === 'in_progress').length, icon: TrendingUp, color: 'blue' },
    { label: 'Completed', value: bookings.filter(b => b.status === 'completed').length, icon: CheckCircle, color: 'green' },
  ];

  const statusConfig = {
    pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700', icon: Clock },
    confirmed: { label: 'Confirmed', color: 'bg-blue-100 text-blue-700', icon: CheckCircle },
    in_progress: { label: 'In Progress', color: 'bg-teal-100 text-teal-700', icon: TrendingUp },
    completed: { label: 'Completed', color: 'bg-green-100 text-green-700', icon: CheckCircle },
    cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700', icon: XCircle },
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      {/* Header */}
      <div className="bg-gradient-to-br from-teal-600 to-emerald-700 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">My Bookings</h1>
          <p className="text-teal-100 text-lg">
            Manage your service bookings and track your helpers
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="bg-white rounded-xl p-4 shadow-sm border border-gray-100"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg ${
                    stat.color === 'teal' ? 'bg-teal-50' :
                    stat.color === 'amber' ? 'bg-amber-50' :
                    stat.color === 'blue' ? 'bg-blue-50' :
                    'bg-green-50'
                  } flex items-center justify-center`}>
                    <Icon className={`w-5 h-5 ${
                      stat.color === 'teal' ? 'text-teal-600' :
                      stat.color === 'amber' ? 'text-amber-600' :
                      stat.color === 'blue' ? 'text-blue-600' :
                      'text-green-600'
                    }`} />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                    <div className="text-sm text-gray-600">{stat.label}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              activeFilter === 'all'
                ? 'bg-teal-500 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            All ({bookings.length})
          </button>
          {Object.entries(statusConfig).map(([key, config]) => {
            const count = bookings.filter(b => b.status === key).length;
            if (count === 0) return null;
            return (
              <button
                key={key}
                onClick={() => setActiveFilter(key)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  activeFilter === key
                    ? 'bg-teal-500 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                }`}
              >
                {config.label} ({count})
              </button>
            );
          })}
        </div>

        {/* Bookings List */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-xl p-6 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-4" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center">
            <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No bookings found</h3>
            <p className="text-gray-600 mb-4">
              {activeFilter === 'all'
                ? "You haven't made any bookings yet."
                : `No ${activeFilter} bookings.`}
            </p>
            <Link
              to="/helpers"
              className="inline-flex items-center gap-2 px-6 py-2 bg-teal-500 text-white rounded-lg font-medium hover:bg-teal-600 transition-colors"
            >
              Find Helpers
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => {
              const status = statusConfig[booking.status];
              const StatusIcon = status.icon;
              const isExpanded = expandedBooking === booking.id;

              return (
                <div
                  key={booking.id}
                  className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
                >
                  {/* Main Content */}
                  <div
                    className="p-4 sm:p-6 cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => setExpandedBooking(isExpanded ? null : booking.id)}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      {/* Helper Info */}
                      <div className="flex items-center gap-4 flex-1">
                        <img
                          src={booking.helpers?.avatar_url || `https://images.pexels.com/photo/people-portrait?w=100&h=100&fit=crop&auto=${booking.helpers?.id}`}
                          alt={booking.helpers?.full_name}
                          className="w-14 h-14 rounded-lg object-cover"
                        />
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {booking.helpers?.full_name || 'Helper'}
                          </h3>
                          <p className="text-sm text-gray-500">
                            {booking.service_plans?.name || 'Service Plan'}
                          </p>
                        </div>
                      </div>

                      {/* Date & Status */}
                      <div className="flex items-center gap-4 sm:gap-6">
                        <div className="flex items-center gap-2 text-gray-600">
                          <Calendar className="w-4 h-4" />
                          <span className="text-sm">
                            {new Date(booking.start_date).toLocaleDateString()}
                          </span>
                        </div>
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium ${status.color}`}>
                          <StatusIcon className="w-4 h-4" />
                          {status.label}
                        </span>
                        <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                      </div>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div className="px-4 sm:px-6 pb-6 pt-0 border-t border-gray-100">
                      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
                        {/* Service Details */}
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 mb-2">Service Details</h4>
                          <div className="space-y-2 text-sm text-gray-600">
                            <p>Plan: <span className="text-gray-900 font-medium">{booking.service_plans?.name}</span></p>
                            <p>Duration: <span className="text-gray-900 font-medium">{booking.service_plans?.duration_type}</span></p>
                            <p>Hours/Day: <span className="text-gray-900 font-medium">{booking.service_plans?.hours_per_day} hours</span></p>
                          </div>
                        </div>

                        {/* Schedule */}
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 mb-2">Schedule</h4>
                          <div className="space-y-2 text-sm text-gray-600">
                            <p>Start: <span className="text-gray-900 font-medium">{new Date(booking.start_date).toLocaleDateString()}</span></p>
                            {booking.end_date && (
                              <p>End: <span className="text-gray-900 font-medium">{new Date(booking.end_date).toLocaleDateString()}</span></p>
                            )}
                            <p>Time: <span className="text-gray-900 font-medium">
                              {typeof booking.scheduled_time === 'object' && booking.scheduled_time !== null && 'startTime' in booking.scheduled_time
                                ? `${(booking.scheduled_time as any).startTime} - ${(booking.scheduled_time as any).endTime}`
                                : 'Not specified'}
                            </span></p>
                          </div>
                        </div>

                        {/* Payment */}
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 mb-2">Payment</h4>
                          <div className="space-y-2 text-sm text-gray-600">
                            <p>Amount: <span className="text-gray-900 font-medium">${booking.total_amount}</span></p>
                            <p className="capitalize">Status: <span className={`font-medium ${
                              booking.payment_status === 'paid' ? 'text-green-600' :
                              booking.payment_status === 'pending' ? 'text-amber-600' :
                              'text-red-600'
                            }`}>
                              {booking.payment_status}
                            </span></p>
                          </div>
                        </div>

                        {/* Notes */}
                        {booking.notes && (
                          <div className="md:col-span-2 lg:col-span-3">
                            <h4 className="text-sm font-semibold text-gray-900 mb-2">Notes</h4>
                            <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">{booking.notes}</p>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap gap-3 mt-6 pt-4 border-t border-gray-100">
                        <Link
                          to={`/helpers/${booking.helpers?.id}`}
                          className="px-4 py-2 bg-teal-50 text-teal-600 rounded-lg font-medium hover:bg-teal-100 transition-colors"
                        >
                          View Helper Profile
                        </Link>
                        {booking.status === 'pending' && (
                          <>
                            <button className="px-4 py-2 bg-green-50 text-green-600 rounded-lg font-medium hover:bg-green-100 transition-colors">
                              Confirm Booking
                            </button>
                            <button className="px-4 py-2 bg-red-50 text-red-600 rounded-lg font-medium hover:bg-red-100 transition-colors">
                              Cancel
                            </button>
                          </>
                        )}
                        {booking.status === 'completed' && (
                          <button className="px-4 py-2 bg-amber-50 text-amber-600 rounded-lg font-medium hover:bg-amber-100 transition-colors">
                            Write Review
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
