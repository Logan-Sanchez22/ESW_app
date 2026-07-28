import { Redirect } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';

import { useAuth } from '@/context/auth-store';

export default function HomeScreen() {
  const { user, isLoading, signIn, signUp, continueAsGuest } = useAuth();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color="#66bb6a" size="large" />
      </View>
    );
  }

  // Already have a restored session (or just signed in/up/guest'd) — skip straight to the app.
    if (user) {
        return <Redirect href="/(tabs)/home" />;
    }

  const handleSubmit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await signIn(email.trim(), password);
      } else {
        await signUp(email.trim(), username.trim(), password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Gryph Gardens 🌱</Text>
          <Text style={styles.subtitle}>University of Guelph Sustainability</Text>

          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#81c784"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />

            {mode === 'signup' && (
              <TextInput
                style={styles.input}
                placeholder="Username"
                placeholderTextColor="#81c784"
                autoCapitalize="none"
                value={username}
                onChangeText={setUsername}
              />
            )}

            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#81c784"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            {error && <Text style={styles.error}>{error}</Text>}

            <TouchableOpacity style={styles.primaryButton} onPress={handleSubmit} disabled={submitting}>
              {submitting ? (
                <ActivityIndicator color="#0b1f14" />
              ) : (
                <Text style={styles.primaryButtonText}>{mode === 'login' ? 'Sign In' : 'Sign Up'}</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setError(null);
                setMode(mode === 'login' ? 'signup' : 'login');
              }}>
              <Text style={styles.switchModeText}>
                {mode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.guestButton} onPress={continueAsGuest}>
              <Text style={styles.guestButtonText}>Continue as Guest</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#0b1f14' },
  container: { flexGrow: 1, backgroundColor: '#0b1f14', paddingHorizontal: 24, justifyContent: 'center' },
  centered: { flex: 1, backgroundColor: '#0b1f14', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 30, fontWeight: '700', color: '#e8f5e9', textAlign: 'center' },
  subtitle: { fontSize: 13, color: '#a5d6a7', textAlign: 'center', marginBottom: 32 },
  form: { gap: 12 },
  input: {
    backgroundColor: '#16301f',
    borderRadius: 10,
    padding: 14,
    color: '#e8f5e9',
    fontSize: 15,
  },
  error: { color: '#ef9a9a', fontSize: 13, textAlign: 'center' },
  primaryButton: {
    backgroundColor: '#66bb6a',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  primaryButtonText: { color: '#0b1f14', fontWeight: '700', fontSize: 15 },
  switchModeText: { color: '#a5d6a7', textAlign: 'center', fontSize: 13, marginTop: 8 },
  guestButton: {
    borderColor: '#3e5c47',
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  guestButtonText: { color: '#a5d6a7', fontWeight: '600', fontSize: 14 },
});