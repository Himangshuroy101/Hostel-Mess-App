import React, { useContext, useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Card, Text, Switch, ActivityIndicator, List, Button, Portal, Modal, SegmentedButtons } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { format, addDays } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

const DashboardScreen = () => {
  const { logout, userInfo } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    menu: null,
    boarderList: [],
    nextLunchStatus: true,
    nextDinnerStatus: true,
  });

  const [timeInfo, setTimeInfo] = useState({
    nextLunchDate: new Date(),
    nextLunchLabel: "Today's Lunch",
    nextDinnerDate: new Date(),
    nextDinnerLabel: "Today's Dinner",
  });

  const [modalVisible, setModalVisible] = useState(false);
  const [guestMealType, setGuestMealType] = useState('lunch');

  const getTimeInfo = () => {
    const timeZone = 'Asia/Kolkata';
    const now = toZonedTime(new Date(), timeZone);
    const currentHour = now.getHours();

    let nextLunchDate = toZonedTime(new Date(), timeZone);
    let nextLunchLabel = "Today's Lunch";
    if (currentHour >= 7) {
      nextLunchDate = addDays(nextLunchDate, 1);
      nextLunchLabel = "Tomorrow's Lunch";
    }

    let nextDinnerDate = toZonedTime(new Date(), timeZone);
    let nextDinnerLabel = "Today's Dinner";
    if (currentHour >= 17) {
      nextDinnerDate = addDays(nextDinnerDate, 1);
      nextDinnerLabel = "Tomorrow's Dinner";
    }
    
    return { nextLunchDate, nextLunchLabel, nextDinnerDate, nextDinnerLabel };
  };

  const fetchDashboardData = async () => {
    const { nextLunchDate, nextDinnerDate } = getTimeInfo();
    const todayStr = new Date().toISOString().split('T')[0];
    const nextLunchDateStr = nextLunchDate.toISOString().split('T')[0];
    const nextDinnerDateStr = nextDinnerDate.toISOString().split('T')[0];

    try {
      const [menuRes, boardersRes, lunchStatusRes, dinnerStatusRes] = await Promise.all([
        api.get(`/menu?date=${todayStr}`).catch(e => e),
        api.get('/meals/all').catch(e => e),
        api.get(`/meals?date=${nextLunchDateStr}`).catch(e => e),
        api.get(`/meals?date=${nextDinnerDateStr}`).catch(e => e),
      ]);

      setData({
        menu: menuRes.data,
        boarderList: boardersRes.data || [],
        nextLunchStatus: lunchStatusRes.data?.lunch?.on,
        nextDinnerStatus: dinnerStatusRes.data?.dinner?.on,
      });

    } catch (error) {
      console.error("Fetch data error:", error);
      Alert.alert("Error", "Could not fetch dashboard data.");
    } finally {
      setLoading(false);
    }
  };
  
  useFocusEffect(useCallback(() => {
    setLoading(true);
    setTimeInfo(getTimeInfo());
    fetchDashboardData();
  }, []));

  const handleSmartToggle = async (mealType, newStatus) => {
  // 1. Save the current state in case we need to revert
  const previousData = { ...data };
  const optimisticMealStatusKey = mealType === 'lunch' ? 'nextLunchStatus' : 'nextDinnerStatus';

  // 2. Optimistically update the UI immediately
  setData(currentData => ({
    ...currentData,
    [optimisticMealStatusKey]: newStatus,
  }));

  // 3. Send the request to the server in the background
  try {
    await api.put('/meals/toggle-next', { mealType, status: newStatus });
    // Optional: you can re-fetch data here if you need to update other things like counts,
    // but for a simple toggle, the optimistic update is often enough.
  } catch (error) {
    // 4. If the server fails, show an error and revert the UI
    Alert.alert("Error", error.response?.data?.msg || "Could not update meal status.");
    setData(previousData); // Revert to the old state
  }
};

  const getTotalCount = (mealType) => {
    if (!data.boarderList || data.boarderList.length === 0) return 0;
    // This logic needs to be updated to be accurate with the new MealOff system.
    // A truly accurate count now requires a new backend endpoint. We will simplify for now.
    return data.boarderList.length; 
  };

  const handleAddGuestMeal = async () => {
    try {
      await api.post('/guestmeals', { mealType: guestMealType });
      Alert.alert("Success", `Guest meal for ${guestMealType} added successfully.`);
    } catch (error) {
      Alert.alert("Error", error.response?.data?.msg || "Could not add guest meal.");
    } finally {
      setModalVisible(false);
    }
  };

  if (loading) {
    return <View style={styles.centered}><ActivityIndicator size="large" /></View>;
  }

  return (
    <Portal.Host>
      <ScrollView style={styles.container}>
        <Text variant="headlineMedium" style={styles.header}>Welcome, {userInfo?.name}!</Text>

        <Card style={styles.card}>
          <Card.Title title="Today's Menu" />
          <Card.Content>
            {data.menu && data.menu.lunch ? (
              <>
                <List.Item title="Lunch" description={data.menu.lunch.join(', ')} />
                <List.Item title="Dinner" description={data.menu.dinner.join(', ')} />
              </>
            ) : <Text>Menu not set for today.</Text>}
          </Card.Content>
        </Card>
        
        <Card style={styles.card}>
          <Card.Title title="Today's Meal Counts" />
          <Card.Content>
             <Text>Lunch: {getTotalCount('lunch')} ON</Text>
             <Text>Dinner: {getTotalCount('dinner')} ON</Text>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
            <Card.Title title="My Next Meals" />
            <Card.Content>
                <View style={styles.statusRow}>
                    <Text variant="bodyLarge">{timeInfo.nextLunchLabel}</Text>
                    <Switch value={data.nextLunchStatus} onValueChange={(val) => handleSmartToggle('lunch', val)} />
                </View>
                <View style={styles.statusRow}>
                    <Text variant="bodyLarge">{timeInfo.nextDinnerLabel}</Text>
                    <Switch value={data.nextDinnerStatus} onValueChange={(val) => handleSmartToggle('dinner', val)} />
                </View>
            </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Title title="Quick Actions" />
          <Card.Content>
            <Button icon="account-plus" mode="contained" onPress={() => setModalVisible(true)}>
              Add Guest Meal
            </Button>
          </Card.Content>
        </Card>

        <Button mode="outlined" onPress={logout} style={styles.logoutButton}>
          Logout
        </Button>
      </ScrollView>

      <Portal>
        <Modal visible={modalVisible} onDismiss={() => setModalVisible(false)} contentContainerStyle={styles.modalContainer}>
          <Text variant="headlineSmall" style={styles.modalHeader}>Add Guest Meal</Text>
            <SegmentedButtons
                value={guestMealType}
                onValueChange={setGuestMealType}
                buttons={[
                  { value: 'lunch', label: 'Lunch' },
                  { value: 'dinner', label: 'Dinner' },
                ]}
                style={{marginBottom: 10}}
              />
          <Button mode="contained" onPress={handleAddGuestMeal} style={{marginTop: 10}}>
            Confirm
          </Button>
        </Modal>
      </Portal>
    </Portal.Host>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { margin: 10, textAlign: 'center' },
  card: { marginBottom: 15 },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
  logoutButton: { margin: 20, alignSelf: 'center' },
  modalContainer: { backgroundColor: 'white', padding: 20, margin: 20, borderRadius: 10 },
  modalHeader: { marginBottom: 20, textAlign: 'center' },
});

export default DashboardScreen;