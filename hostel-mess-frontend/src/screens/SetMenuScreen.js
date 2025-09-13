import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Button, TextInput, Text } from 'react-native-paper';
import DatePicker from 'react-native-date-picker';
import api from '../services/api';

const SetMenuScreen = () => {
  const [date, setDate] = useState(new Date());
  const [openDatePicker, setOpenDatePicker] = useState(false);
  const [lunchText, setLunchText] = useState('');
  const [dinnerText, setDinnerText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSetMenu = async () => {
    if (!lunchText || !dinnerText) {
      Alert.alert("Error", "Please fill in both lunch and dinner menus.");
      return;
    }
    setLoading(true);
    try {
      // Convert comma-separated strings to arrays
      const lunch = lunchText.split(',').map(item => item.trim());
      const dinner = dinnerText.split(',').map(item => item.trim());

      await api.post('/menu', { date, lunch, dinner });

      Alert.alert("Success", `Menu for ${date.toDateString()} has been set.`);
    } catch (error) {
      Alert.alert("Error", "Could not set the menu. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text variant="headlineMedium" style={styles.header}>Set Daily Menu</Text>

      <Button onPress={() => setOpenDatePicker(true)} mode="outlined" style={styles.input}>
        {`Date: ${date.toDateString()}`}
      </Button>

      <DatePicker
        modal
        open={openDatePicker}
        date={date}
        mode="date"
        onConfirm={(selectedDate) => {
          setOpenDatePicker(false);
          setDate(selectedDate);
        }}
        onCancel={() => {
          setOpenDatePicker(false);
        }}
      />

      <TextInput
        label="Lunch Menu (comma-separated)"
        value={lunchText}
        onChangeText={setLunchText}
        style={styles.input}
        multiline
      />
      <TextInput
        label="Dinner Menu (comma-separated)"
        value={dinnerText}
        onChangeText={setDinnerText}
        style={styles.input}
        multiline
      />

      <Button mode="contained" onPress={handleSetMenu} loading={loading} disabled={loading} style={styles.button}>
        Set Menu
      </Button>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { textAlign: 'center', marginBottom: 20 },
  input: { marginBottom: 15 },
  button: { marginTop: 10 },
});

export default SetMenuScreen;