import { supabase, type Driver } from '../supabase';

/**
 * Get all drivers
 */
export async function getAllDrivers(): Promise<Driver[]> {
  try {
    const { data, error } = await supabase
      .from('drivers')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching drivers:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error fetching drivers:', error);
    return [];
  }
}

/**
 * Get driver by ID
 */
export async function getDriverById(driverId: string): Promise<Driver | null> {
  try {
    const { data, error } = await supabase
      .from('drivers')
      .select(`
        *,
        user:users (
          name,
          email,
          phone
        )
      `)
      .eq('id', driverId)
      .single();

    if (error) {
      console.error('Error fetching driver:', error);
      return null;
    }

    return data as any; // Type assertion for joined data
  } catch (error) {
    console.error('Error fetching driver:', error);
    return null;
  }
}

/**
 * Get online drivers
 */
export async function getOnlineDrivers(): Promise<Driver[]> {
  try {
    const { data, error } = await supabase
      .from('drivers')
      .select('*')
      .eq('is_online', true)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching online drivers:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error fetching online drivers:', error);
    return [];
  }
}

/**
 * Update driver online status
 */
export async function updateDriverStatus(
  driverId: string,
  isOnline: boolean
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('drivers')
      .update({
        is_online: isOnline,
        updated_at: new Date().toISOString(),
      })
      .eq('id', driverId);

    if (error) {
      console.error('Error updating driver status:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error updating driver status:', error);
    return false;
  }
}

/**
 * Find nearby drivers (mock - will use PostGIS later)
 */
export async function findNearbyDrivers(
  lat?: number,
  lng?: number,
  radiusKm: number = 5
): Promise<Driver[]> {
  try {
    // For now, just get online drivers who are not currently on a ride
    // TODO: Use PostGIS ST_DWithin for actual proximity search when locations are available
    const { data, error } = await supabase
      .from('drivers')
      .select('*')
      .eq('is_online', true)
      .order('rating', { ascending: false }) // Prefer higher rated drivers
      .order('total_rides', { ascending: false }) // Then by experience
      .limit(10);

    if (error) {
      console.error('Error finding nearby drivers:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error finding nearby drivers:', error);
    return [];
  }
}

/**
 * Get or create a driver profile for a user
 */
export async function getOrCreateDriver(
  userId: string,
  vehicleInfo?: {
    vehicle_type: string;
    vehicle_number: string;
    license_number: string;
  }
): Promise<Driver | null> {
  try {
    // Check if driver already exists
    const { data: existingDriver, error: fetchError } = await supabase
      .from('drivers')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (fetchError && fetchError.code !== 'PGRST116') {
      console.error('Error fetching driver:', fetchError);
      return null;
    }

    if (existingDriver) {
      return existingDriver;
    }

    // Create new driver if doesn't exist
    if (!vehicleInfo) {
      // For MVP, create with default values
      vehicleInfo = {
        vehicle_type: 'sedan',
        vehicle_number: 'TEMP-' + userId.slice(0, 8).toUpperCase(),
        license_number: 'TEMP-' + userId.slice(0, 8).toUpperCase(),
      };
    }

    const { data: newDriver, error: createError } = await supabase
      .from('drivers')
      .insert({
        user_id: userId,
        vehicle_type: vehicleInfo.vehicle_type,
        vehicle_number: vehicleInfo.vehicle_number,
        license_number: vehicleInfo.license_number,
        is_online: false, // Start offline
        rating: 5.0, // Default rating
        total_rides: 0,
      })
      .select()
      .single();

    if (createError) {
      console.error('Error creating driver:', createError);
      return null;
    }

    return newDriver;
  } catch (error) {
    console.error('Error getting/creating driver:', error);
    return null;
  }
}

/**
 * Find and assign the best available driver to a ride
 */
export async function matchDriverToRide(rideId: string): Promise<Driver | null> {
  try {
    // Get the ride to check pickup location
    const { data: ride, error: rideError } = await supabase
      .from('rides')
      .select('*')
      .eq('id', rideId)
      .single();

    if (rideError || !ride) {
      console.error('Error fetching ride for matching:', rideError);
      return null;
    }

    // Find available drivers
    // For MVP, we'll use pickup_location if available, otherwise just get any online driver
    let lat: number | undefined;
    let lng: number | undefined;

    if (ride.pickup_location) {
      // Extract lat/lng from PostGIS geography (format: "POINT(lng lat)")
      // For now, we'll just get online drivers
      // TODO: Parse PostGIS format and use for proximity search
    }

    const availableDrivers = await findNearbyDrivers(lat, lng);

    if (availableDrivers.length === 0) {
      console.log('⚠️ No available drivers found');
      return null;
    }

    // Select the best driver (already sorted by rating and experience)
    const selectedDriver = availableDrivers[0];

    // Assign driver to ride
    const { error: assignError } = await supabase
      .from('rides')
      .update({
        driver_id: selectedDriver.id,
        status: 'driver_assigned',
        updated_at: new Date().toISOString(),
      })
      .eq('id', rideId);

    if (assignError) {
      console.error('Error assigning driver:', assignError);
      return null;
    }

    console.log('✅ Driver matched:', selectedDriver.id);
    return selectedDriver;
  } catch (error) {
    console.error('Error matching driver:', error);
    return null;
  }
}

