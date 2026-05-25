import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      helpers: {
        Row: {
          id: string;
          user_id: string | null;
          full_name: string;
          email: string | null;
          phone: string | null;
          avatar_url: string | null;
          service_type_id: string | null;
          experience_years: number;
          skills: string[];
          languages: string[];
          bio: string | null;
          city: string | null;
          area: string | null;
          is_available: boolean;
          verification_status: 'pending' | 'verified' | 'rejected';
          documents: Record<string, unknown>;
          rating_avg: number;
          total_reviews: number;
          total_bookings: number;
          hourly_rate: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          full_name: string;
          email?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          service_type_id?: string | null;
          experience_years?: number;
          skills?: string[];
          languages?: string[];
          bio?: string | null;
          city?: string | null;
          area?: string | null;
          is_available?: boolean;
          verification_status?: 'pending' | 'verified' | 'rejected';
          documents?: Record<string, unknown>;
          rating_avg?: number;
          total_reviews?: number;
          total_bookings?: number;
          hourly_rate?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          full_name?: string;
          email?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          service_type_id?: string | null;
          experience_years?: number;
          skills?: string[];
          languages?: string[];
          bio?: string | null;
          city?: string | null;
          area?: string | null;
          is_available?: boolean;
          verification_status?: 'pending' | 'verified' | 'rejected';
          documents?: Record<string, unknown>;
          rating_avg?: number;
          total_reviews?: number;
          total_bookings?: number;
          hourly_rate?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      service_types: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          icon: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          icon?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          icon?: string | null;
          created_at?: string;
        };
      };
      service_plans: {
        Row: {
          id: string;
          name: string;
          duration_type: 'hourly' | 'monthly' | 'yearly';
          hours_per_day: number;
          days_per_week: number;
          base_price: number;
          discount_percent: number;
          description: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          duration_type: 'hourly' | 'monthly' | 'yearly';
          hours_per_day?: number;
          days_per_week?: number;
          base_price: number;
          discount_percent?: number;
          description?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          duration_type?: 'hourly' | 'monthly' | 'yearly';
          hours_per_day?: number;
          days_per_week?: number;
          base_price?: number;
          discount_percent?: number;
          description?: string | null;
          created_at?: string;
        };
      };
      bookings: {
        Row: {
          id: string;
          user_id: string;
          helper_id: string;
          service_plan_id: string | null;
          status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
          start_date: string;
          end_date: string | null;
          scheduled_time: Record<string, unknown>;
          total_amount: number;
          payment_status: 'pending' | 'paid' | 'refunded';
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          helper_id: string;
          service_plan_id?: string | null;
          status?: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
          start_date: string;
          end_date?: string | null;
          scheduled_time?: Record<string, unknown>;
          total_amount: number;
          payment_status?: 'pending' | 'paid' | 'refunded';
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          helper_id?: string;
          service_plan_id?: string | null;
          status?: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
          start_date?: string;
          end_date?: string | null;
          scheduled_time?: Record<string, unknown>;
          total_amount?: number;
          payment_status?: 'pending' | 'paid' | 'refunded';
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      reviews: {
        Row: {
          id: string;
          booking_id: string;
          user_id: string;
          helper_id: string;
          rating: number;
          title: string | null;
          comment: string | null;
          pros: string[];
          cons: string[];
          is_anonymous: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          booking_id: string;
          user_id: string;
          helper_id: string;
          rating: number;
          title?: string | null;
          comment?: string | null;
          pros?: string[];
          cons?: string[];
          is_anonymous?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          booking_id?: string;
          user_id?: string;
          helper_id?: string;
          rating?: number;
          title?: string | null;
          comment?: string | null;
          pros?: string[];
          cons?: string[];
          is_anonymous?: boolean;
          created_at?: string;
        };
      };
      user_profiles: {
        Row: {
          id: string;
          user_id: string;
          full_name: string;
          phone: string | null;
          address: string | null;
          city: string | null;
          area: string | null;
          avatar_url: string | null;
          household_size: number;
          children_count: number;
          preferences: Record<string, unknown>;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          full_name: string;
          phone?: string | null;
          address?: string | null;
          city?: string | null;
          area?: string | null;
          avatar_url?: string | null;
          household_size?: number;
          children_count?: number;
          preferences?: Record<string, unknown>;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          full_name?: string;
          phone?: string | null;
          address?: string | null;
          city?: string | null;
          area?: string | null;
          avatar_url?: string | null;
          household_size?: number;
          children_count?: number;
          preferences?: Record<string, unknown>;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
};

export type Helper = Database['public']['Tables']['helpers']['Row'];
export type ServiceType = Database['public']['Tables']['service_types']['Row'];
export type ServicePlan = Database['public']['Tables']['service_plans']['Row'];
export type Booking = Database['public']['Tables']['bookings']['Row'];
export type Review = Database['public']['Tables']['reviews']['Row'];
export type UserProfile = Database['public']['Tables']['user_profiles']['Row'];
