import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';

export default function DriverHomeScreen() {
  const [isOnline, setIsOnline] = useState(false);
  const [currentRide, setCurrentRide] = useState<any>(null);

  const toggleOnlineStatus = () => {
    setIsOnline(!isOnline);
    // TODO: Update driver status in Supabase
    Alert.alert('Status Updated', isOnline ? 'You are now offline' : 'You are now online');
  };

  // TODO: Listen for new ride requests via Supabase Realtime
  const handleAcceptRide = () => {
    // TODO: Accept ride and navigate to ride details
    Alert.alert('Ride Accepted', 'Navigate to pickup location');
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Yellow Ride Driver</Text>
        <TouchableOpacity
          style={[styles.statusButton, isOnline && styles.statusButtonOnline]}
          onPress={toggleOnlineStatus}
        >
          <View style={[styles.statusDot, isOnline && styles.statusDotOnline]} />
          <Text style={styles.statusText}>{isOnline ? 'Online' : 'Offline'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {!isOnline ? (
          <View style={styles.offlineMessage}>
            <Text style={styles.offlineTitle}>Go Online to Start</Text>
            <Text style={styles.offlineText}>
              Turn on your availability to receive ride requests
            </Text>
          </View>
        ) : (
          <>
            {/* Current Ride Card */}
            {currentRide ? (
              <View style={styles.rideCard}>
                <Text style={styles.rideCardTitle}>Current Ride</Text>
                <View style={styles.rideDetails}>
                  <View style={styles.locationRow}>
                    <Text style={styles.locationIcon}>📍</Text>
                    <Text style={styles.locationText}>{currentRide.pickup}</Text>
                  </View>
                  <View style={styles.locationRow}>
                    <Text style={styles.locationIcon}>🎯</Text>
                    <Text style={styles.locationText}>{currentRide.dropoff}</Text>
                  </View>
                </View>
                <View style={styles.rideFooter}>
                  <Text style={styles.fare}>${currentRide.fare.toFixed(2)}</Text>
                  <TouchableOpacity style={styles.actionButton}>
                    <Text style={styles.actionButtonText}>Navigate</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View style={styles.waitingCard}>
                <Text style={styles.waitingTitle}>Waiting for rides...</Text>
                <Text style={styles.waitingText}>
                  You'll be notified when a ride request comes in
                </Text>
              </View>
            )}

            {/* Stats */}
            <View style={styles.statsSection}>
              <Text style={styles.sectionTitle}>Today's Stats</Text>
              <View style={styles.statsGrid}>
                <View style={styles.statCard}>
                  <Text style={styles.statValue}>5</Text>
                  <Text style={styles.statLabel}>Rides</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statValue}>$125</Text>
                  <Text style={styles.statLabel}>Earnings</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statValue}>4.9</Text>
                  <Text style={styles.statLabel}>Rating</Text>
                </View>
              </View>
            </View>
          </>
        )}
      </ScrollView>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
  },
  statusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statusButtonOnline: {
    backgroundColor: '#10B981',
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#999',
    marginRight: 8,
  },
  statusDotOnline: {
    backgroundColor: '#fff',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  offlineMessage: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
    marginTop: 40,
  },
  offlineTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  offlineText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  rideCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  rideCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  rideDetails: {
    marginBottom: 16,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  locationIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  locationText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  rideFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  fare: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  actionButton: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  waitingCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
    marginBottom: 16,
  },
  waitingTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  waitingText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  statsSection: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
});

