import { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';

export default function HomeScreen() {
  const [pickupLocation, setPickupLocation] = useState('');
  const [dropoffLocation, setDropoffLocation] = useState('');
  const [isRequesting, setIsRequesting] = useState(false);

  const handleRequestRide = async () => {
    if (!pickupLocation.trim() || !dropoffLocation.trim()) {
      Alert.alert('Error', 'Please enter both pickup and dropoff locations');
      return;
    }

    setIsRequesting(true);
    
    // TODO: Integrate with Supabase to create ride request
    // TODO: Calculate fare using OSRM routing
    // TODO: Find nearby drivers
    
    setTimeout(() => {
      setIsRequesting(false);
      Alert.alert('Success', 'Ride request sent! Looking for drivers...');
      // Navigate to ride tracking screen
    }, 2000);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Yellow Ride</Text>
        <Text style={styles.headerSubtitle}>Request a ride</Text>
      </View>

      {/* Map Placeholder */}
      <View style={styles.mapContainer}>
        <Text style={styles.mapPlaceholder}>🗺️ Map View</Text>
        <Text style={styles.mapSubtext}>Map integration coming soon</Text>
      </View>

      {/* Ride Request Form */}
      <View style={styles.formContainer}>
        <ScrollView style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>📍 Pickup Location</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter pickup address"
              value={pickupLocation}
              onChangeText={setPickupLocation}
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>🎯 Dropoff Location</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter dropoff address"
              value={dropoffLocation}
              onChangeText={setDropoffLocation}
              placeholderTextColor="#999"
            />
          </View>

          {/* Ride Estimate */}
          <View style={styles.estimateCard}>
            <Text style={styles.estimateLabel}>Estimated Fare</Text>
            <Text style={styles.estimatePrice}>$12.50</Text>
            <Text style={styles.estimateDetails}>~5.2 km • ~15 min</Text>
          </View>

          {/* Request Button */}
          <TouchableOpacity
            style={[styles.requestButton, isRequesting && styles.requestButtonDisabled]}
            onPress={handleRequestRide}
            disabled={isRequesting}
          >
            <Text style={styles.requestButtonText}>
              {isRequesting ? 'Requesting...' : 'Request Ride'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#FFD700',
    padding: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666',
  },
  mapContainer: {
    height: 300,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
    margin: 16,
    borderRadius: 12,
  },
  mapPlaceholder: {
    fontSize: 48,
    marginBottom: 8,
  },
  mapSubtext: {
    fontSize: 14,
    color: '#666',
  },
  formContainer: {
    flex: 1,
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 24,
  },
  form: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f9f9f9',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#333',
  },
  estimateCard: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    alignItems: 'center',
  },
  estimateLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  estimatePrice: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 4,
  },
  estimateDetails: {
    fontSize: 14,
    color: '#666',
  },
  requestButton: {
    backgroundColor: '#FFD700',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    marginBottom: 20,
  },
  requestButtonDisabled: {
    opacity: 0.6,
  },
  requestButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
});
