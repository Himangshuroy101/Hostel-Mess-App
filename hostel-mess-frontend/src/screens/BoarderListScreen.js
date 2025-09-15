import React, { useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, Alert } from 'react-native';
import { Text, List, ActivityIndicator, Divider } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import api from '../services/api';

const BoarderListScreen = () => {
  const [boarders, setBoarders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBoarders = async () => {
    setLoading(true);
    try {
      const response = await api.get('/meals/all');
      setBoarders(response.data);
    } catch (error) {
      Alert.alert("Error", "Could not fetch the boarder list.");
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchBoarders();
    }, [])
  );

  if (loading) {
    return <View style={styles.centered}><ActivityIndicator size="large" /></View>;
  }

  const renderItem = ({ item }) => (
    <List.Item
      title={item.name}
      description={`Room: ${item.roomNumber || 'N/A'}`}
      right={() => (
        <View style={styles.statusContainer}>
          <Text style={[styles.statusText, { color: item.overallMealStatus.on ? 'green' : 'red' }]}>
            {item.overallMealStatus.on ? 'ON' : 'OFF'}
          </Text>
          <View style={styles.statusIcons}>
            <Text>L: {item.isLunchCounted ? '✅' : '⚠️'}</Text>
            <Text>  D: {item.isDinnerCounted ? '✅' : '⚠️'}</Text>
          </View>
        </View>
      )}
    />
  );

  return (
    <View style={styles.container}>
      <Text variant="headlineMedium" style={styles.header}>Today's Boarder Status</Text>
      <FlatList
        data={boarders}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        ItemSeparatorComponent={Divider}
        onRefresh={fetchBoarders}
        refreshing={loading}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 20, textAlign: 'center' },
  statusContainer: { alignItems: 'flex-end', justifyContent: 'center', paddingRight: 8 },
  statusText: { fontWeight: 'bold' },
  statusIcons: { flexDirection: 'row', marginTop: 4 },
});

export default BoarderListScreen;