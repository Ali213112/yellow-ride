/**
 * Driver Matching Service
 * Handles finding and assigning drivers to rides
 */

import { supabase } from '../supabase';
import { matchDriverToRide } from './drivers';
import { updateRideStatus } from './rides';

/**
 * Attempt to match a driver to a ride
 * Returns true if driver was matched, false otherwise
 */
export async function attemptDriverMatch(rideId: string): Promise<boolean> {
  try {
    const driver = await matchDriverToRide(rideId);
    return driver !== null;
  } catch (error) {
    console.error('Error attempting driver match:', error);
    return false;
  }
}

/**
 * Get driver details for a ride
 */
export async function getRideDriver(rideId: string) {
  try {
    const { data: ride, error } = await supabase
      .from('rides')
      .select(`
        *,
        driver:drivers (
          id,
          vehicle_type,
          vehicle_number,
          rating,
          total_rides,
          user:users (
            name,
            phone,
            avatar_url
          )
        )
      `)
      .eq('id', rideId)
      .single();

    if (error) {
      console.error('Error fetching ride driver:', error);
      return null;
    }

    return ride?.driver || null;
  } catch (error) {
    console.error('Error getting ride driver:', error);
    return null;
  }
}

