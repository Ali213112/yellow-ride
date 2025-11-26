import { supabase, type Ride } from '../supabase';

/**
 * Create a new ride request
 */
export async function createRide(data: {
  rider_id: string;
  pickup_address: string;
  dropoff_address: string;
  fare: number;
  distance?: number;
  duration?: number;
  pickup_location?: { lat: number; lng: number };
  dropoff_location?: { lat: number; lng: number };
  autoMatchDriver?: boolean; // Auto-match driver after creation
}): Promise<Ride | null> {
  try {
    // For MVP, we'll store addresses only (locations can be added later with geocoding)
    // PostGIS locations are optional for now
    const { data: ride, error } = await supabase
      .from('rides')
      .insert({
        rider_id: data.rider_id,
        pickup_address: data.pickup_address,
        dropoff_address: data.dropoff_address,
        fare: data.fare,
        distance: data.distance || 0,
        duration: data.duration || 0,
        status: 'searching',
        // pickup_location and dropoff_location are optional for MVP
        // Will be added later when we implement geocoding
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating ride:', error);
      return null;
    }

    // Auto-match driver if requested (default: true)
    if (data.autoMatchDriver !== false && ride) {
      // Match driver asynchronously (don't block ride creation)
      // Import here to avoid circular dependency
      import('./drivers').then(({ matchDriverToRide }) => {
        matchDriverToRide(ride.id).then((matchedDriver) => {
          if (matchedDriver) {
            console.log('✅ Driver automatically matched to ride:', ride.id);
          } else {
            console.log('⚠️ No available drivers found for ride:', ride.id);
          }
        });
      });
    }

    return ride;
  } catch (error) {
    console.error('Error creating ride:', error);
    return null;
  }
}

/**
 * Get all rides for a rider
 */
export async function getRiderRides(riderId: string): Promise<Ride[]> {
  try {
    const { data, error } = await supabase
      .from('rides')
      .select('*')
      .eq('rider_id', riderId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching rides:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error fetching rides:', error);
    return [];
  }
}

/**
 * Get all rides (admin view)
 */
export async function getAllRides(): Promise<Ride[]> {
  try {
    const { data, error } = await supabase
      .from('rides')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      console.error('Error fetching rides:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error fetching rides:', error);
    return [];
  }
}

/**
 * Get a single ride by ID
 */
export async function getRide(rideId: string): Promise<Ride | null> {
  try {
    const { data, error } = await supabase
      .from('rides')
      .select('*')
      .eq('id', rideId)
      .single();

    if (error) {
      console.error('Error fetching ride:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error fetching ride:', error);
    return null;
  }
}

/**
 * Update ride status
 */
export async function updateRideStatus(
  rideId: string,
  status: Ride['status'],
  updates?: Partial<Ride>
): Promise<boolean> {
  try {
    const updateData: any = {
      status,
      updated_at: new Date().toISOString(),
    };

    if (status === 'in_progress' && !updates?.started_at) {
      updateData.started_at = new Date().toISOString();
    }

    if (status === 'completed' && !updates?.completed_at) {
      updateData.completed_at = new Date().toISOString();
    }

    if (updates) {
      Object.assign(updateData, updates);
    }

    const { error } = await supabase
      .from('rides')
      .update(updateData)
      .eq('id', rideId);

    if (error) {
      console.error('Error updating ride:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error updating ride:', error);
    return false;
  }
}

/**
 * Assign driver to ride
 */
export async function assignDriver(rideId: string, driverId: string): Promise<boolean> {
  return updateRideStatus(rideId, 'driver_assigned', { driver_id: driverId });
}

/**
 * Cancel a ride
 */
export async function cancelRide(rideId: string): Promise<boolean> {
  return updateRideStatus(rideId, 'cancelled');
}

/**
 * Subscribe to ride updates (real-time)
 */
export function subscribeToRide(
  rideId: string,
  callback: (ride: Ride) => void
) {
  const channel = supabase
    .channel(`ride:${rideId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'rides',
        filter: `id=eq.${rideId}`,
      },
      (payload) => {
        callback(payload.new as Ride);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * Subscribe to all rides (admin view)
 */
export function subscribeToAllRides(callback: (ride: Ride) => void) {
  const channel = supabase
    .channel('rides:all')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'rides',
      },
      (payload) => {
        callback(payload.new as Ride);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

