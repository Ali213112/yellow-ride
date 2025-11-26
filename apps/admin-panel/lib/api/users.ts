import { supabase, type User } from '../supabase';

/**
 * Get or create user by wallet address
 */
export async function getOrCreateUser(
  walletAddress: string,
  role: 'rider' | 'driver' | 'admin' = 'rider'
): Promise<User | null> {
  try {
    // Try to get existing user (use maybeSingle to avoid error if not found)
    const { data: existingUser, error: fetchError } = await supabase
      .from('users')
      .select('*')
      .eq('wallet_address', walletAddress.toLowerCase())
      .maybeSingle(); // Use maybeSingle() - returns null if no rows found

    // If user exists, return it
    if (existingUser) {
      return existingUser;
    }

    // If there was an error (other than "not found"), log it
    if (fetchError && fetchError.code !== 'PGRST116') {
      console.error('Error fetching user:', fetchError);
    }

    // User doesn't exist, create new user
    const { data: newUser, error: createError } = await supabase
      .from('users')
      .insert({
        wallet_address: walletAddress.toLowerCase(),
        role,
      })
      .select()
      .single();

    if (createError) {
      console.error('Error creating user:', createError);
      return null;
    }

    console.log('✅ Created new user:', newUser?.id);
    return newUser;
  } catch (error) {
    console.error('Error getting/creating user:', error);
    return null;
  }
}

/**
 * Get user by wallet address
 */
export async function getUserByWallet(walletAddress: string): Promise<User | null> {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('wallet_address', walletAddress.toLowerCase())
      .maybeSingle(); // Use maybeSingle() instead of single() - returns null if no rows

    if (error) {
      console.error('Error fetching user:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error fetching user:', error);
    return null;
  }
}

