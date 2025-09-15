import React, { useState, useCallback } from 'react';
import { View, StyleSheet, Alert, ScrollView } from 'react-native';
// import { Calendar } from 'react-native-calendars';
import { Calendar } from 'react-native-calendars';
import { Text, Switch, Card, ActivityIndicator, List } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { format } from 'date-fns';
import api from '../services/api';

const MealCalendarScreen = () => {
  const [markedDates, setMarkedDates] = useState({});
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedDateStatus, setSelectedDateStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(format(new Date(), 'yyyy-MM'));

  // Fetch the user's "off" days for a given month and mark them
  const fetchOffDaysForMonth = async (monthString) => {
    try {
      const response = await api.get(`/meals/off-records?month=${monthString}`);
      const newMarkedDates = {};
      response.data.forEach(record => {
        const date = format(new Date(record.date), 'yyyy-MM-dd');
        if (!newMarkedDates[date]) {
          newMarkedDates[date] = { marked: true, dotColor: 'red' };
        }
      });
      setMarkedDates(newMarkedDates);
    } catch (error) {
      Alert.alert("Error", "Could not fetch meal schedule.");
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      fetchOffDaysForMonth(currentMonth);
    }, [])
  );

  const handleDayPress = async (day) => {
    setSelectedDate(day.dateString);
    setSelectedDateStatus(null); // Show loading for the details
    try {
      const response = await api.get(`/meals?date=${day.dateString}`);
      setSelectedDateStatus(response.data);
    } catch (error) {
      Alert.alert("Error", "Could not fetch status for this day.");
    }
  };

  const handleToggleMealForDate = async (mealType, newStatus) => {
    const previousStatus = { ...selectedDateStatus };
    // Optimistic update
    setSelectedDateStatus(current => ({ ...current, [mealType]: { on: newStatus } }));

    try {
      await api.put('/meals/toggle', { date: selectedDate, mealType, status: newStatus });
      // Refresh the dots on the calendar
      fetchOffDaysForMonth(currentMonth);
    } catch (error) {
      Alert.alert("Error", error.response?.data?.msg || "Could not update meal status.");
      setSelectedDateStatus(previousStatus); // Revert on error
    }
  };
  
  const handleMonthChange = (month) => {
    setSelectedDate('');
    setSelectedDateStatus(null);
    const newMonthString = format(new Date(month.dateString), 'yyyy-MM');
    setCurrentMonth(newMonthString);
    fetchOffDaysForMonth(newMonthString);
  };

  if (isLoading) {
    return <View style={styles.centered}><ActivityIndicator size="large" /></View>;
  }

  return (
    <ScrollView style={styles.container}>
      <Text variant="headlineMedium" style={styles.header}>Meal Calendar</Text>
      <Calendar
        onDayPress={handleDayPress}
        onMonthChange={handleMonthChange}
        markedDates={{
          ...markedDates,
          [selectedDate]: {...markedDates[selectedDate], selected: true, selectedColor: '#6200ee'}
        }}
        style={styles.calendar}
        theme={{
            todayTextColor: '#6200ee',
            arrowColor: '#6200ee',
        }}
      />

      {selectedDate && (
        <Card style={styles.detailsCard}>
          <Card.Title title={`Status for ${format(new Date(selectedDate), 'MMM d, yyyy')}`} />
          <Card.Content>
            {!selectedDateStatus ? (
              <ActivityIndicator />
            ) : (
              <>
                <List.Item
                  title="Lunch"
                  right={() => <Switch value={selectedDateStatus.lunch.on} onValueChange={(val) => handleToggleMealForDate('lunch', val)} />}
                />
                <List.Item
                  title="Dinner"
                  right={() => <Switch value={selectedDateStatus.dinner.on} onValueChange={(val) => handleToggleMealForDate('dinner', val)} />}
                />
              </>
            )}
          </Card.Content>
        </Card>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 20, textAlign: 'center' },
  calendar: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    marginHorizontal: 10,
  },
  detailsCard: {
    marginTop: 20,
    marginHorizontal: 10,
    marginBottom: 20,
  },
});

export default MealCalendarScreen;