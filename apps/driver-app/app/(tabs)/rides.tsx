import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';

export default function DriverRidesScreen() {
  // TODO: Fetch rides from Supabase
  const rides = [
    {
      id: '1',
      status: 'in_progress',
      pickup: '123 Main St',
      dropoff: '456 Park Ave',
      fare: 15.50,
      riderName: 'John Doe',
      date: '2024-01-15',
    },
    {
      id: '2',
      status: 'completed',
      pickup: '789 Broadway',
      dropoff: '321 5th Ave',
      fare: 22.00,
      riderName: 'Jane Smith',
      date: '2024-01-14',
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'in_progress':
        return '#3B82F6';
      case 'completed':
        return '#10B981';
      case 'cancelled':
        return '#EF4444';
      default:
        return '#6B7280';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Rides</Text>
      </View>

      <ScrollView style={styles.content}>
        {rides.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No rides yet</Text>
            <Text style={styles.emptySubtext}>Start accepting rides!</Text>
          </View>
        ) : (
          rides.map((ride) => (
            <TouchableOpacity key={ride.id} style={styles.rideCard}>
              <View style={styles.rideHeader}>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(ride.status) }]}>
                  <Text style={styles.statusText}>{ride.status.replace('_', ' ').toUpperCase()}</Text>
                </View>
                <Text style={styles.rideDate}>{ride.date}</Text>
              </View>

              <View style={styles.riderInfo}>
                <Text style={styles.riderLabel}>Rider:</Text>
                <Text style={styles.riderName}>{ride.riderName}</Text>
              </View>

              <View style={styles.rideDetails}>
                <View style={styles.locationRow}>
                  <Text style={styles.locationIcon}>📍</Text>
                  <Text style={styles.locationText}>{ride.pickup}</Text>
                </View>
                <View style={styles.locationRow}>
                  <Text style={styles.locationIcon}>🎯</Text>
                  <Text style={styles.locationText}>{ride.dropoff}</Text>
                </View>
              </View>

              <View style={styles.rideFooter}>
                <Text style={styles.fare}>${ride.fare.toFixed(2)}</Text>
                <TouchableOpacity style={styles.viewButton}>
                  <Text style={styles.viewButtonText}>View Details</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))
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
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#666',
  },
  rideCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  rideHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  rideDate: {
    fontSize: 14,
    color: '#666',
  },
  riderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  riderLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 8,
  },
  riderName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  rideDetails: {
    marginBottom: 12,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationIcon: {
    fontSize: 16,
    marginRight: 8,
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
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  fare: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  viewButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
  },
  viewButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
});

