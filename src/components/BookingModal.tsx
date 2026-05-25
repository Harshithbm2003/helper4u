import { useState } from 'react';
import { X, Calendar, Clock, CheckCircle, AlertCircle, CreditCard } from 'lucide-react';
import type { Helper, ServiceType, ServicePlan } from '../lib/supabase';
import { supabase } from '../lib/supabase';

interface BookingModalProps {
  helper: Helper & { service_types?: ServiceType };
  servicePlans: ServicePlan[];
  onClose: () => void;
}

export function BookingModal({ helper, servicePlans, onClose }: BookingModalProps) {
  const [selectedPlan, setSelectedPlan] = useState<ServicePlan | null>(null);
  const [startDate, setStartDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState({
    startTime: '09:00',
    endTime: '13:00',
    days: [] as string[],
  });
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [error, setError] = useState('');

  const weekDays = [
    { id: 'mon', label: 'Mon' },
    { id: 'tue', label: 'Tue' },
    { id: 'wed', label: 'Wed' },
    { id: 'thu', label: 'Thu' },
    { id: 'fri', label: 'Fri' },
    { id: 'sat', label: 'Sat' },
    { id: 'sun', label: 'Sun' },
  ];

  function toggleDay(dayId: string) {
    setScheduledTime(prev => ({
      ...prev,
      days: prev.days.includes(dayId)
        ? prev.days.filter(d => d !== dayId)
        : [...prev.days, dayId],
    }));
  }

  async function handleSubmit() {
    if (!selectedPlan || !startDate) {
      setError('Please select a service plan and start date');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const { error: bookingError } = await supabase
        .from('bookings')
        .insert({
          user_id: '00000000-0000-0000-0000-000000000000', // Demo user ID
          helper_id: helper.id,
          service_plan_id: selectedPlan.id,
          start_date: startDate,
          total_amount: selectedPlan.base_price,
          scheduled_time: scheduledTime,
          notes: notes || null,
          status: 'pending',
        });

      if (bookingError) throw bookingError;

      setBookingSuccess(true);
    } catch (err) {
      console.error('Booking error:', err);
      setError('Failed to create booking. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  function calculateDiscount() {
    if (!selectedPlan) return 0;
    return selectedPlan.base_price * (selectedPlan.discount_percent / 100);
  }

  function calculateTotal() {
    if (!selectedPlan) return 0;
    return selectedPlan.base_price - calculateDiscount();
  }

  if (bookingSuccess) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-8 h-8 text-teal-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Booking Request Sent!</h2>
          <p className="text-gray-600 mb-6">
            Your request has been sent to {helper.full_name}. You will receive a confirmation within 24 hours.
          </p>
          <button
            onClick={onClose}
            className="w-full px-6 py-3 bg-teal-500 text-white rounded-xl font-semibold hover:bg-teal-600 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full my-8 max-h-[calc(100vh-4rem)] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white rounded-t-2xl border-b border-gray-100 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Book {helper.full_name}</h2>
            <p className="text-sm text-gray-500">Select your service plan and schedule</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Helper Summary */}
          <div className="flex items-center gap-4 bg-gray-50 rounded-xl p-4">
            <img
              src={helper.avatar_url || `https://images.pexels.com/photo/people-portrait?w=100&h=100&fit=crop&auto=${helper.id}`}
              alt={helper.full_name}
              className="w-16 h-16 rounded-lg object-cover"
            />
            <div>
              <h3 className="font-semibold text-gray-900">{helper.full_name}</h3>
              <p className="text-sm text-gray-500">{helper.service_types?.name} • {helper.experience_years} years exp</p>
            </div>
          </div>

          {/* Service Plans */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Choose Service Plan</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {servicePlans.map((plan) => (
                <button
                  key={plan.id}
                  onClick={() => setSelectedPlan(plan)}
                  className={`text-left p-4 rounded-xl border-2 transition-all ${
                    selectedPlan?.id === plan.id
                      ? 'border-teal-500 bg-teal-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start justify-between mb-1">
                    <span className="font-semibold text-gray-900">{plan.name}</span>
                    {plan.discount_percent > 0 && (
                      <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded">
                        {plan.discount_percent}% off
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mb-2">{plan.description}</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-xl font-bold text-teal-600">${plan.base_price}</span>
                    <span className="text-sm text-gray-500">/{plan.duration_type}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {plan.hours_per_day} hrs/day, {plan.days_per_week} days/week
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Schedule */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Schedule</h3>

            {/* Start Date */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Start Date</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            {/* Working Days */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Working Days</label>
              <div className="flex flex-wrap gap-2">
                {weekDays.map((day) => (
                  <button
                    key={day.id}
                    onClick={() => toggleDay(day.id)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      scheduledTime.days.includes(day.id)
                        ? 'bg-teal-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {day.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Time */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="time"
                    value={scheduledTime.startTime}
                    onChange={(e) => setScheduledTime(prev => ({ ...prev, startTime: e.target.value }))}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="time"
                    value={scheduledTime.endTime}
                    onChange={(e) => setScheduledTime(prev => ({ ...prev, endTime: e.target.value }))}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Special Requests (Optional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Any specific requirements or instructions..."
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-2 p-4 bg-red-50 text-red-600 rounded-xl">
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
            </div>
          )}

          {/* Order Summary */}
          {selectedPlan && (
            <div className="bg-gray-50 rounded-xl p-4">
              <h3 className="font-semibold text-gray-900 mb-3">Order Summary</h3>
              <div className="space-y-2 mb-3 pb-3 border-b border-gray-200">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">{selectedPlan.name}</span>
                  <span className="text-gray-900">${selectedPlan.base_price}</span>
                </div>
                {selectedPlan.discount_percent > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Discount ({selectedPlan.discount_percent}%)</span>
                    <span>-${calculateDiscount().toFixed(2)}</span>
                  </div>
                )}
              </div>
              <div className="flex justify-between font-semibold">
                <span className="text-gray-900">Total</span>
                <span className="text-teal-600 text-xl">${calculateTotal()}</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white rounded-b-2xl border-t border-gray-100 px-6 py-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={onClose}
              className="px-6 py-3 border border-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!selectedPlan || !startDate || isSubmitting}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-teal-500 to-emerald-600 text-white rounded-xl font-semibold shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <CreditCard className="w-5 h-5" />
              {isSubmitting ? 'Processing...' : 'Send Booking Request'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
