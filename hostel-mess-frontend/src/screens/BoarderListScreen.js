import React, { useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, Alert } from 'react-native';
import { Text, List, ActivityIndicator, Divider } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import api from '../services/api';

const BoarderListScreen = () => {
  const [boarders, setBoarders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBoarders = async () => {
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
        <View style={styles.statusIcons}>
          <Text>Lunch: {item.mealStatus.lunch.on ? '✅' : '❌'}</Text>
          <Text>  Dinner: {item.mealStatus.dinner.on ? '✅' : '❌'}</Text>
        </View>
      )}
    />
  );

  return (
    <View style={styles.container}>
      <Text variant="headlineMedium" style={styles.header}>All Boarders Status</Text>
      <FlatList
        data={boarders}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        ItemSeparatorComponent={Divider}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 20, textAlign: 'center' },
  statusIcons: { flexDirection: 'row', alignItems: 'center', paddingRight: 10 },
});

export default BoarderListScreen;