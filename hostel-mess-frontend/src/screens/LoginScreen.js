import React, { useState, useContext } from 'react';
import { View, StyleSheet } from 'react-native';
import { TextInput, Button, Text } from 'react-native-paper';
import { AuthContext } from '../context/AuthContext';

const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);

  const handleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      await login(email, password);
    } catch (e) {
      setError('Invalid email or password.');
    } finally {
        setLoading(false);
    }
  };

  // ... (The return JSX with the UI is the same as before)
  return (
    <View style={styles.container}>
      <Text variant="headlineMedium" style={styles.title}>
        Hostel Mess Login
      </Text>
      <TextInput label="Email" value={email} onChangeText={setEmail} style={styles.input} keyboardType="email-address" autoCapitalize="none"/>
      <TextInput label="Password" value={password} onChangeText={setPassword} style={styles.input} secureTextEntry />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      <Button mode="contained" onPress={handleLogin} loading={loading} disabled={loading} style={styles.button}>
        Login
      </Button>
    </View>
  );
};

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, justifyContent: 'center' },
    title: { marginBottom: 20, textAlign: 'center' },
    input: { marginBottom: 15 },
    button: { marginTop: 10 },
    errorText: { color: 'red', textAlign: 'center', marginBottom: 10 },
});

export default LoginScreen;