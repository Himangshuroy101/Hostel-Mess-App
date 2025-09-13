import React, { useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, Alert } from 'react-native';
import { Text, List, ActivityIndicator, Divider, Card } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { format } from 'date-fns';
import api from '../services/api';

const MyAccountScreen = () => {
  const [guestMeals, setGuestMeals] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMyGuestMeals = async () => {
    try {
      const response = await api.get('/guestmeals/my');
      setGuestMeals(response.data);
    } catch (error) {
      Alert.alert("Error", "Could not fetch your guest meal history.");
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchMyGuestMeals();
    }, [])
  );

  const totalCost = guestMeals.reduce((sum, meal) => sum + meal.cost, 0);

  if (loading) {
    return <View style={styles.centered}><ActivityIndicator size="large" /></View>;
  }

  return (
    <View style={styles.container}>
      <Card style={styles.totalCard}>
        <Card.Content>
          <Text variant="titleLarge">Total Due: ₹{totalCost.toFixed(2)}</Text>
        </Card.Content>
      </Card>
      <Text variant="headlineSmall" style={styles.header}>Guest Meal History</Text>
      <FlatList
        data={guestMeals}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <List.Item
            title={`${item.mealType.charAt(0).toUpperCase() + item.mealType.slice(1)} on ${format(new Date(item.date), 'MMM d, yyyy')}`}
            description={`Cost: ₹${item.cost.toFixed(2)}`}
            left={props => <List.Icon {...props} icon="food-variant" />}
          />
        )}
        ItemSeparatorComponent={Divider}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  totalCard: { margin: 15 },
  header: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 10 }
});

export default MyAccountScreen;