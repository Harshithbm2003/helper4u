import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles, Search, Shield, Clock, Star, ChevronRight, ArrowRight,
  Home, Baby, Heart, CheckCircle, TrendingUp, Users, Calendar
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { HelperCard } from '../components/HelperCard/HelperCard';
import type { Helper, ServiceType } from '../lib/supabase';

export function HomePage() {
  const [featuredHelpers, setFeaturedHelpers] = useState<(Helper & { service_types: ServiceType })[]>([]);
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [helpersRes, typesRes] = await Promise.all([
        supabase
          .from('helpers')
          .select('*, service_types(*)')
          .eq('verification_status', 'verified')
          .eq('is_available', true)
          .order('rating_avg', { ascending: false })
          .limit(6),
        supabase.from('service_types').select('*'),
      ]);

      if (helpersRes.data) setFeaturedHelpers(helpersRes.data as any);
      if (typesRes.data) setServiceTypes(typesRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  }

  const stats = [
    { label: 'Verified Helpers', value: '150+', icon: Shield },
    { label: 'Happy Households', value: '2,500+', icon: Home },
    { label: 'Service Plans', value: '8', icon: Calendar },
    { label: 'Cities Covered', value: '15', icon: TrendingUp },
  ];

  const serviceIcons: Record<string, any> = {
    Maid: Home,
    Babysitter: Baby,
    Nanny: Heart,
  };

  const howItWorks = [
    {
      step: '01',
      title: 'Browse & Search',
      description: 'Explore our verified helpers with detailed profiles, skills, and reviews.',
      icon: Search,
    },
    {
      step: '02',
      title: 'Choose Your Plan',
      description: 'Select from hourly, monthly, or yearly service plans that fit your needs.',
      icon: Calendar,
    },
    {
      step: '03',
      title: 'Book Instantly',
      description: 'Send a booking request to your preferred helper and get confirmed within 24 hours.',
      icon: CheckCircle,
    },
    {
      step: '04',
      title: 'Enjoy Peace of Mind',
      description: 'Start your service journey with verified, trusted domestic help.',
      icon: Star,
    },
  ];

  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'Working Professional',
      content: 'HelperHub transformed how I manage my household. The verification process gave me confidence, and Maria has been amazing with our kids.',
      rating: 5,
      image: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150',
    },
    {
      name: 'David Chen',
      role: 'Business Owner',
      content: 'Finally found a reliable housekeeper through HelperHub. The monthly plan saves me hours of coordination each week.',
      rating: 5,
      image: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150',
    },
    {
      name: 'Emily Rodriguez',
      role: 'Mother of Two',
      content: 'The nanny selection process was so easy. We found someone perfect for our family within a week. Highly recommend!',
      rating: 5,
      image: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-24 pb-16 lg:pt-32 lg:pb-24">
        <div className="absolute inset-0 bg-gradient-to-br from-teal-50 via-emerald-50 to-cyan-50" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-200/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-200/30 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 lg:mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur rounded-full shadow-sm border border-teal-100 mb-6">
              <Sparkles className="w-4 h-4 text-teal-500" />
              <span className="text-sm font-medium text-teal-700">150+ Verified Domestic Helpers</span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Find Trusted Help for{' '}
              <span className="relative inline-block">
                <span className="bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
                  Your Home
                </span>
                <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 12" fill="none">
                  <path d="M2 10C50 2 100 8 150 6C200 4 250 8 298 2" stroke="url(#gradient)" strokeWidth="4" strokeLinecap="round"/>
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#14b8a6"/>
                      <stop offset="100%" stopColor="#059669"/>
                    </linearGradient>
                  </defs>
                </svg>
              </span>
            </h1>

            <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto mb-8">
              Connect with verified maids, babysitters, and nannies. Flexible plans, transparent pricing, and quality service you can trust.
            </p>

            {/* Search Bar */}
            <div className="max-w-2xl mx-auto">
              <div className="bg-white rounded-2xl shadow-xl shadow-teal-500/10 p-2 flex flex-col sm:flex-row gap-2">
                <div className="flex-1 flex items-center gap-3 px-4 py-2 bg-gray-50 rounded-xl">
                  <Search className="w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by skill, name, or location..."
                    className="w-full bg-transparent outline-none text-gray-900 placeholder-gray-500"
                  />
                </div>
                <Link
                  to="/helpers"
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-teal-500 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-teal-500/30 hover:-translate-y-0.5 transition-all"
                >
                  Find Helpers
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6 max-w-4xl mx-auto">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="bg-white/80 backdrop-blur rounded-xl p-4 lg:p-6 text-center shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="w-10 h-10 lg:w-12 lg:h-12 bg-teal-50 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <Icon className="w-5 h-5 lg:w-6 lg:h-6 text-teal-600" />
                  </div>
                  <div className="text-2xl lg:text-3xl font-bold text-gray-900 mb-1">{stat.value}</div>
                  <div className="text-sm text-gray-600">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Service Types */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Our Services
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              From daily housekeeping to specialized child care, we have verified helpers for every need.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            {serviceTypes.map((type) => {
              const Icon = serviceIcons[type.name] || Home;
              return (
                <Link
                  key={type.id}
                  to={`/helpers?type=${type.name.toLowerCase()}`}
                  className="group relative bg-gradient-to-br from-gray-50 to-white rounded-2xl p-8 border border-gray-100 hover:border-teal-200 hover:shadow-xl hover:-translate-y-2 transition-all duration-300"
                >
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 ${
                    type.name === 'Maid'
                      ? 'bg-gradient-to-br from-amber-400 to-orange-500'
                      : type.name === 'Babysitter'
                      ? 'bg-gradient-to-br from-pink-400 to-rose-500'
                      : 'bg-gradient-to-br from-sky-400 to-blue-500'
                  }`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>

                  <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-teal-600 transition-colors">
                    {type.name}
                  </h3>
                  <p className="text-gray-600 mb-6">{type.description}</p>

                  <div className="flex items-center gap-2 text-teal-600 font-semibold">
                    View {type.name}s
                    <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Helpers */}
      <section className="py-16 lg:py-24 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                Top-Rated Helpers
              </h2>
              <p className="text-lg text-gray-600">
                Verified professionals trusted by hundreds of families.
              </p>
            </div>
            <Link
              to="/helpers"
              className="flex items-center gap-2 px-5 py-2.5 border-2 border-teal-600 text-teal-600 rounded-xl font-semibold hover:bg-teal-50 transition-colors"
            >
              View All Helpers
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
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
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredHelpers.map((helper) => (
                <HelperCard key={helper.id} helper={helper} featured />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 lg:mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Simple steps to find and book your perfect domestic helper.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {howItWorks.map((item, index) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="relative">
                  {index < howItWorks.length - 1 && (
                    <div className="hidden lg:block absolute top-12 left-full w-full h-0.5 bg-gradient-to-r from-teal-200 to-emerald-200 -translate-x-1/2" />
                  )}
                  <div className="bg-white rounded-2xl p-6 text-center border border-gray-100 hover:border-teal-200 hover:shadow-lg transition-all">
                    <div className="relative inline-block mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-xl flex items-center justify-center">
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <span className="absolute -top-2 -right-2 w-6 h-6 bg-amber-400 text-white text-xs font-bold rounded-full flex items-center justify-center">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">{item.title}</h3>
                    <p className="text-gray-600 text-sm">{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 lg:py-24 bg-gradient-to-br from-teal-900 to-emerald-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-20" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Trusted by Families
            </h2>
            <p className="text-lg text-teal-100 max-w-2xl mx-auto">
              See what our customers say about their experience with HelperHub.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            {testimonials.map((testimonial) => (
              <div
                key={testimonial.name}
                className="bg-white/10 backdrop-blur rounded-2xl p-6 lg:p-8"
              >
                <div className="flex items-center gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${i <= testimonial.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-400'}`}
                    />
                  ))}
                </div>
                <p className="text-teal-50 mb-6 italic">"{testimonial.content}"</p>
                <div className="flex items-center gap-3">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <div className="font-semibold">{testimonial.name}</div>
                    <div className="text-sm text-teal-200">{testimonial.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Ready to Find Your Perfect Helper?
          </h2>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
            Join thousands of households who have found trusted domestic help through HelperHub. Start your journey today.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              to="/helpers"
              className="px-8 py-4 bg-gradient-to-r from-teal-500 to-emerald-600 text-white rounded-xl font-semibold shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 hover:-translate-y-1 transition-all"
            >
              Browse All Helpers
            </Link>
            <Link
              to="/bookings"
              className="px-8 py-4 border-2 border-gray-200 text-gray-700 rounded-xl font-semibold hover:border-teal-300 hover:bg-teal-50 transition-all"
            >
              View Your Bookings
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
