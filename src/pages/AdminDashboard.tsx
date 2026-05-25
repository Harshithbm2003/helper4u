import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, Shield, CheckCircle, XCircle, Clock, TrendingUp,
  AlertCircle, Search, Filter, ChevronDown, Star, MapPin, Calendar
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Helper, ServiceType, Booking } from '../lib/supabase';

type DashboardTab = 'overview' | 'helpers' | 'bookings' | 'verification';

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [helpers, setHelpers] = useState<(Helper & { service_types?: ServiceType })[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [verificationFilter, setVerificationFilter] = useState<string>('all');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [helpersRes, bookingsRes] = await Promise.all([
        supabase
          .from('helpers')
          .select('*, service_types(*)')
          .order('created_at', { ascending: false }),
        supabase
          .from('bookings')
          .select('*')
          .order('created_at', { ascending: false }),
      ]);

      if (helpersRes.data) setHelpers(helpersRes.data as any);
      if (bookingsRes.data) setBookings(bookingsRes.data);
    } catch (error) {
      console.error('Error loading admin data:', error);
    } finally {
      setIsLoading(false);
    }
  }

  async function updateVerification(helperId: string, status: 'verified' | 'rejected') {
    try {
      const { error } = await supabase
        .from('helpers')
        .update({ verification_status: status })
        .eq('id', helperId);

      if (error) throw error;
      await loadData();
    } catch (error) {
      console.error('Error updating verification:', error);
    }
  }

  const filteredHelpers = helpers.filter((helper) => {
    const matchesSearch = searchQuery === '' ||
      helper.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      helper.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      helper.city?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilter = verificationFilter === 'all' ||
      helper.verification_status === verificationFilter;

    return matchesSearch && matchesFilter;
  });

  const stats = {
    totalHelpers: helpers.length,
    verifiedHelpers: helpers.filter(h => h.verification_status === 'verified').length,
    pendingVerification: helpers.filter(h => h.verification_status === 'pending').length,
    totalBookings: bookings.length,
    pendingBookings: bookings.filter(b => b.status === 'pending').length,
    activeBookings: bookings.filter(b => b.status === 'in_progress' || b.status === 'confirmed').length,
    revenue: bookings.filter(b => b.payment_status === 'paid').reduce((sum, b) => sum + Number(b.total_amount), 0),
    avgRating: helpers.length > 0
      ? (helpers.reduce((sum, h) => sum + h.rating_avg, 0) / helpers.length).toFixed(1)
      : '0',
  };

  const recentBookings = bookings.slice(0, 5);
  const pendingHelpers = helpers.filter(h => h.verification_status === 'pending').slice(0, 5);

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      {/* Header */}
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-gray-300 text-lg">
            Manage helpers, bookings, and platform analytics
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1 overflow-x-auto">
            {[
              { id: 'overview', label: 'Overview', icon: TrendingUp },
              { id: 'helpers', label: 'Helpers', icon: Users },
              { id: 'bookings', label: 'Bookings', icon: Calendar },
              { id: 'verification', label: 'Verification', icon: Shield },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as DashboardTab)}
                  className={`flex items-center gap-2 px-4 py-4 font-medium transition-colors border-b-2 ${
                    activeTab === tab.id
                      ? 'text-teal-600 border-teal-600'
                      : 'text-gray-600 border-transparent hover:text-gray-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="bg-white rounded-xl p-6 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2" />
                <div className="h-8 bg-gray-200 rounded w-3/4" />
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-teal-50 rounded-lg flex items-center justify-center">
                        <Users className="w-5 h-5 text-teal-600" />
                      </div>
                      <span className="text-sm text-gray-600">Total Helpers</span>
                    </div>
                    <div className="text-3xl font-bold text-gray-900">{stats.totalHelpers}</div>
                  </div>

                  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      </div>
                      <span className="text-sm text-gray-600">Verified</span>
                    </div>
                    <div className="text-3xl font-bold text-gray-900">{stats.verifiedHelpers}</div>
                  </div>

                  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center">
                        <Calendar className="w-5 h-5 text-amber-600" />
                      </div>
                      <span className="text-sm text-gray-600">Total Bookings</span>
                    </div>
                    <div className="text-3xl font-bold text-gray-900">{stats.totalBookings}</div>
                  </div>

                  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-blue-600" />
                      </div>
                      <span className="text-sm text-gray-600">Revenue</span>
                    </div>
                    <div className="text-3xl font-bold text-gray-900">${stats.revenue.toLocaleString()}</div>
                  </div>

                  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center">
                        <Clock className="w-5 h-5 text-amber-600" />
                      </div>
                      <span className="text-sm text-gray-600">Pending Verification</span>
                    </div>
                    <div className="text-3xl font-bold text-gray-900">{stats.pendingVerification}</div>
                  </div>

                  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-blue-600" />
                      </div>
                      <span className="text-sm text-gray-600">Active Bookings</span>
                    </div>
                    <div className="text-3xl font-bold text-gray-900">{stats.activeBookings}</div>
                  </div>

                  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center">
                        <AlertCircle className="w-5 h-5 text-amber-600" />
                      </div>
                      <span className="text-sm text-gray-600">Pending Bookings</span>
                    </div>
                    <div className="text-3xl font-bold text-gray-900">{stats.pendingBookings}</div>
                  </div>

                  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center">
                        <Star className="w-5 h-5 text-amber-600" />
                      </div>
                      <span className="text-sm text-gray-600">Avg Rating</span>
                    </div>
                    <div className="text-3xl font-bold text-gray-900">{stats.avgRating}</div>
                  </div>
                </div>

                {/* Charts Row */}
                <div className="grid lg:grid-cols-2 gap-6">
                  {/* Recent Bookings */}
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Bookings</h3>
                    {recentBookings.length === 0 ? (
                      <p className="text-gray-500 text-center py-8">No bookings yet</p>
                    ) : (
                      <div className="space-y-4">
                        {recentBookings.map((booking) => (
                          <div key={booking.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                            <div>
                              <p className="font-medium text-gray-900">Booking #{booking.id.slice(0, 8)}</p>
                              <p className="text-sm text-gray-500">{new Date(booking.created_at).toLocaleDateString()}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold text-gray-900">${booking.total_amount}</p>
                              <p className={`text-xs font-medium ${
                                booking.status === 'completed' ? 'text-green-600' :
                                booking.status === 'pending' ? 'text-amber-600' :
                                'text-blue-600'
                              }`}>
                                {booking.status.replace('_', ' ')}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Pending Verifications */}
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Pending Verifications</h3>
                    {pendingHelpers.length === 0 ? (
                      <p className="text-gray-500 text-center py-8">No pending verifications</p>
                    ) : (
                      <div className="space-y-4">
                        {pendingHelpers.map((helper) => (
                          <div key={helper.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                            <div className="flex items-center gap-3">
                              <img
                                src={helper.avatar_url || `https://images.pexels.com/photo/people-portrait?w=80&h=80&fit=crop&auto=${helper.id}`}
                                alt={helper.full_name}
                                className="w-10 h-10 rounded-lg object-cover"
                              />
                              <div>
                                <p className="font-medium text-gray-900">{helper.full_name}</p>
                                <p className="text-sm text-gray-500">{helper.service_types?.name}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1 px-2 py-1 bg-amber-50 text-amber-600 rounded-lg text-xs font-medium">
                              <Clock className="w-3 h-3" />
                              Pending
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Helpers Tab */}
            {activeTab === 'helpers' && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                {/* Search & Filter */}
                <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search helpers..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <select
                    value={verificationFilter}
                    onChange={(e) => setVerificationFilter(e.target.value)}
                    className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="all">All Statuses</option>
                    <option value="verified">Verified</option>
                    <option value="pending">Pending</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Helper</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Service</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Location</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Rating</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredHelpers.map((helper) => (
                        <tr key={helper.id} className="hover:bg-gray-50">
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={helper.avatar_url || `https://images.pexels.com/photo/people-portrait?w=80&h=80&fit=crop&auto=${helper.id}`}
                                alt={helper.full_name}
                                className="w-10 h-10 rounded-lg object-cover"
                              />
                              <div>
                                <p className="font-medium text-gray-900">{helper.full_name}</p>
                                <p className="text-sm text-gray-500">{helper.email || helper.phone || 'No contact'}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
                              helper.service_types?.name === 'Maid'
                                ? 'bg-amber-50 text-amber-700'
                                : helper.service_types?.name === 'Babysitter'
                                ? 'bg-pink-50 text-pink-700'
                                : 'bg-sky-50 text-sky-700'
                            }`}>
                              {helper.service_types?.name || 'N/A'}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {helper.city || 'N/A'}
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                              <span className="font-medium text-gray-900">
                                {helper.rating_avg > 0 ? helper.rating_avg.toFixed(1) : 'New'}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium ${
                              helper.verification_status === 'verified'
                                ? 'bg-green-50 text-green-700'
                                : helper.verification_status === 'pending'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-red-50 text-red-700'
                            }`}>
                              {helper.verification_status}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <Link
                              to={`/helpers/${helper.id}`}
                              className="text-teal-600 hover:text-teal-700 font-medium text-sm"
                            >
                              View
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Bookings Tab */}
            {activeTab === 'bookings' && (
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <h3 className="text-lg font-bold text-gray-900 mb-4">All Bookings ({bookings.length})</h3>
                {bookings.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No bookings yet</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">ID</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Amount</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Payment</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {bookings.map((booking) => (
                          <tr key={booking.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 font-medium text-gray-900">#{booking.id.slice(0, 8)}</td>
                            <td className="px-4 py-3">
                              <span className={`inline-flex items-center px-2 py-1 rounded-lg text-xs font-medium ${
                                booking.status === 'completed' ? 'bg-green-50 text-green-700' :
                                booking.status === 'pending' ? 'bg-amber-50 text-amber-700' :
                                'bg-blue-50 text-blue-700'
                              }`}>
                                {booking.status.replace('_', ' ')}
                              </span>
                            </td>
                            <td className="px-4 py-3 font-semibold text-gray-900">${booking.total_amount}</td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
                                booking.payment_status === 'paid' ? 'bg-green-50 text-green-700' :
                                booking.payment_status === 'pending' ? 'bg-amber-50 text-amber-700' :
                                'bg-red-50 text-red-700'
                              }`}>
                                {booking.payment_status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-600">
                              {new Date(booking.created_at).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Verification Tab */}
            {activeTab === 'verification' && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="p-6 border-b border-gray-100">
                  <h3 className="text-lg font-bold text-gray-900">Pending Verifications</h3>
                  <p className="text-sm text-gray-600">Review and approve helper profiles</p>
                </div>

                {helpers.filter(h => h.verification_status === 'pending').length === 0 ? (
                  <div className="p-12 text-center">
                    <CheckCircle className="w-12 h-12 text-teal-500 mx-auto mb-4" />
                    <p className="text-gray-600">All caught up! No pending verifications.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {helpers
                      .filter(h => h.verification_status === 'pending')
                      .map((helper) => (
                        <div key={helper.id} className="p-6">
                          <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                            {/* Helper Info */}
                            <div className="flex items-center gap-4 flex-1">
                              <img
                                src={helper.avatar_url || `https://images.pexels.com/photo/people-portrait?w=100&h=100&fit=crop&auto=${helper.id}`}
                                alt={helper.full_name}
                                className="w-20 h-20 rounded-xl object-cover"
                              />
                              <div>
                                <h4 className="font-semibold text-gray-900 text-lg">{helper.full_name}</h4>
                                <p className="text-sm text-gray-500">{helper.service_types?.name} • {helper.experience_years} years exp</p>
                                {helper.city && (
                                  <p className="text-sm text-gray-500 flex items-center gap-1">
                                    <MapPin className="w-3 h-3" />
                                    {helper.city}
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Skills */}
                            <div className="flex flex-wrap gap-2">
                              {helper.skills.map((skill) => (
                                <span
                                  key={skill}
                                  className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>

                            {/* Actions */}
                            <div className="flex gap-3">
                              <Link
                                to={`/helpers/${helper.id}`}
                                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                              >
                                View Profile
                              </Link>
                              <button
                                onClick={() => updateVerification(helper.id, 'verified')}
                                className="px-4 py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors flex items-center gap-2"
                              >
                                <CheckCircle className="w-4 h-4" />
                                Approve
                              </button>
                              <button
                                onClick={() => updateVerification(helper.id, 'rejected')}
                                className="px-4 py-2 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition-colors flex items-center gap-2"
                              >
                                <XCircle className="w-4 h-4" />
                                Reject
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
