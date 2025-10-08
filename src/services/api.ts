import { supabase } from '../config/supabase';
import { Ride, SearchParams, Booking, Notification } from '../types';

export class ApiService {
  async fetchRides(searchParams?: Partial<SearchParams>): Promise<Ride[]> {
    let query = supabase
      .from('rides')
      .select(`
        *,
        driver:profiles!rides_driver_id_fkey(*)
      `)
      .eq('status', 'active')
      .order('ride_type', { ascending: true })
      .order('departure_date', { ascending: true })
      .order('departure_time', { ascending: true });

    if (searchParams?.departure) {
      query = query.ilike('departure_city', `%${searchParams.departure}%`);
    }

    if (searchParams?.arrival) {
      query = query.ilike('arrival_city', `%${searchParams.arrival}%`);
    }

    if (searchParams?.date) {
      query = query.eq('departure_date', searchParams.date);
    }

    if (searchParams?.passengers) {
      query = query.gte('available_seats', searchParams.passengers);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  }

  async getDriverRides(driverId: string): Promise<Ride[]> {
    const { data, error } = await supabase
      .from('rides')
      .select(`
        *,
        driver:profiles!rides_driver_id_fkey(*)
      `)
      .eq('driver_id', driverId)
      .order('departure_date', { ascending: true })
      .order('departure_time', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  async updateRide(rideId: string, updates: Partial<Ride>): Promise<Ride> {
    const { data, error } = await supabase
      .from('rides')
      .update(updates)
      .eq('id', rideId)
      .select(`
        *,
        driver:profiles!rides_driver_id_fkey(*)
      `)
      .single();

    if (error) throw error;
    return data;
  }

  async cancelRide(rideId: string): Promise<void> {
    const { error } = await supabase
      .from('rides')
      .update({ status: 'cancelled' })
      .eq('id', rideId);

    if (error) throw error;
  }

  async completeRide(rideId: string): Promise<void> {
    const { error } = await supabase
      .from('rides')
      .update({ status: 'completed' })
      .eq('id', rideId);

    if (error) throw error;
  }

  async getUserBookings(userId: string): Promise<Booking[]> {
    const { data, error } = await supabase
      .from('bookings')
      .select(`
        *,
        ride:rides(
          *,
          driver:profiles!rides_driver_id_fkey(*)
        )
      `)
      .eq('passenger_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async updateBookingStatus(bookingId: string, status: string): Promise<void> {
    const { error } = await supabase
      .from('bookings')
      .update({ status })
      .eq('id', bookingId);

    if (error) throw error;
  }

  async createBooking(bookingData: {
    ride_id: string;
    passenger_id: string;
    seats_booked: number;
    total_price: number;
    message_to_driver?: string;
  }): Promise<Booking> {
    const { data: ride } = await supabase
      .from('rides')
      .select('available_seats')
      .eq('id', bookingData.ride_id)
      .single();

    if (!ride || ride.available_seats < bookingData.seats_booked) {
      throw new Error('Places insuffisantes disponibles');
    }

    const { data, error } = await supabase
      .from('bookings')
      .insert([bookingData])
      .select(`
        *,
        ride:rides(
          *,
          driver:profiles!rides_driver_id_fkey(*)
        )
      `)
      .single();

    if (error) throw error;
    return data;
  }

  async getDriverBookingRequests(driverId: string): Promise<Booking[]> {
    const { data, error } = await supabase
      .from('bookings')
      .select(`
        *,
        ride:rides!inner(
          *,
          driver:profiles!rides_driver_id_fkey(*)
        ),
        passenger:profiles!bookings_passenger_id_fkey(*)
      `)
      .eq('ride.driver_id', driverId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async confirmBooking(bookingId: string): Promise<void> {
    const { error } = await supabase
      .from('bookings')
      .update({ status: 'confirmed' })
      .eq('id', bookingId);

    if (error) throw error;
  }

  async rejectBooking(bookingId: string): Promise<void> {
    const { error } = await supabase
      .from('bookings')
      .update({ status: 'cancelled' })
      .eq('id', bookingId);

    if (error) throw error;
  }

  async cancelBooking(bookingId: string): Promise<void> {
    const { error } = await supabase
      .from('bookings')
      .update({ status: 'cancelled' })
      .eq('id', bookingId);

    if (error) throw error;
  }

  async markRideAsComplete(rideId: string): Promise<void> {
    const { error } = await supabase
      .from('rides')
      .update({ status: 'completed' })
      .eq('id', rideId);

    if (error) throw error;
  }

  async getNotifications(userId: string): Promise<Notification[]> {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;
    return data || [];
  }

  async markNotificationAsRead(notificationId: string): Promise<void> {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notificationId);

    if (error) throw error;
  }

  async markAllNotificationsAsRead(userId: string): Promise<void> {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('is_read', false);

    if (error) throw error;
  }

  async getUnreadNotificationCount(userId: string): Promise<number> {
    const { count, error } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_read', false);

    if (error) throw error;
    return count || 0;
  }
}

export const api = new ApiService();
