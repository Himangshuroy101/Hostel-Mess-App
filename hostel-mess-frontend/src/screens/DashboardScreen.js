import React, { useContext, useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Card, Text, Switch, ActivityIndicator, List, Button } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { format } from 'date-fns';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

const DashboardScreen = () => {
  const { logout, userInfo, refetchUserInfo } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [menu, setMenu] = useState(null);
  const [counts, setCounts] = useState({ lunchOn: 0, dinnerOn: 0 });

  const fetchDashboardData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const [menuRes, countsRes] = await Promise.all([
        api.get(`/menu?date=${today}`).catch(e => e.response),
        api.get('/meals/counts').catch(e => e.response),
      ]);

      if (menuRes?.data) setMenu(menuRes.data);
      if (countsRes?.data) setCounts(countsRes.data);

    } catch (error) {
      Alert.alert("Error", "Could not fetch dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchDashboardData();
    }, [])
  );

  const handleToggleOverall = async (newStatus) => {
    try {
      await api.put('/meals/toggle-overall', { status: newStatus });
      // After toggling, refresh all user info and dashboard data
      await refetchUserInfo();
      await fetchDashboardData();
    } catch (error) {
      Alert.alert("Error", error.response?.data?.msg || "Could not update status.");
      // If there's an error, refetch to revert to the correct state from the server
      refetchUserInfo();
    }
  };

  if (loading || !userInfo) {
    return <View style={styles.centered}><ActivityIndicator size="large" /></View>;
  }

  return (
    <ScrollView style={styles.container}>
      <Text variant="headlineMedium" style={styles.header}>Welcome, {userInfo.name}!</Text>

      <Card style={styles.card}>
        <Card.Title title="Today's Menu" />
        <Card.Content>
          {menu && menu.lunch ? (
            <>
              <List.Item title="Lunch" description={menu.lunch.join(', ')} left={props => <List.Icon {...props} icon="weather-sunny" />} />
              <List.Item title="Dinner" description={menu.dinner.join(', ')} left={props => <List.Icon {...props} icon="weather-night" />} />
            </>
          ) : <Text>Menu not set for today.</Text>}
        </Card.Content>
      </Card>
      
      <Card style={styles.card}>
        <Card.Title title="Today's Meal Counts" />
        <Card.Content>
           <Text>Lunch: {counts.lunchOn} ON</Text>
           <Text>Dinner: {counts.dinnerOn} ON</Text>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
          <Card.Title title="My Overall Meal Status" />
          <Card.Content>
              <View style={styles.statusRow}>
                  <Text variant="bodyLarge">Meals Enabled</Text>
                  <Switch
                    value={userInfo.overallMealStatus.on}
                    onValueChange={handleToggleOverall}
                  />
              </View>
              {userInfo.overallMealStatus.lastUpdated && (
                <Text variant="bodySmall" style={styles.timestamp}>
                  Last updated: {format(new Date(userInfo.overallMealStatus.lastUpdated), "MMM d, yyyy 'at' p")}
                </Text>
              )}
          </Card.Content>
      </Card>

      <Button mode="outlined" onPress={logout} style={styles.logoutButton}>
        Logout
      </Button>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { margin: 10, textAlign: 'center' },
  card: { marginBottom: 15 },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
  timestamp: { color: 'gray', fontSize: 12, marginTop: 2, textAlign: 'right'},
  logoutButton: { margin: 20, alignSelf: 'center' },
});

export default DashboardScreen;