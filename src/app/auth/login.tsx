import { router } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TextInput } from '@/components/text-input';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Veuillez remplir tous les champs');
      return;
    }

    try {
      setError('');
      setIsLoading(true);
      await login(email, password);
      router.replace('/(tabs)');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de connexion');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <ThemedText type="title" style={styles.title}>
            MyDigitalSchool
          </ThemedText>
          <ThemedText type="small" style={styles.subtitle}>
            Gestion de Stock
          </ThemedText>
        </View>

        {/* Formulaire */}
        <View style={styles.form}>
          {/* Email */}
          <TextInput
            label="Email"
            placeholder="votre@email.com"
            value={email}
            onChangeText={setEmail}
            editable={!isLoading}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          {/* Mot de passe */}
          <TextInput
            label="Mot de passe"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            editable={!isLoading}
            secureTextEntry
          />

          {/* Message d'erreur */}
          {error ? (
            <ThemedText type="small" style={[styles.error, { color: '#E63946' }]}>
              {error}
            </ThemedText>
          ) : null}

          {/* Bouton connexion */}
          <TouchableOpacity
            style={[styles.button, { backgroundColor: '#2A9D8F' }]}
            onPress={handleLogin}
            disabled={isLoading}>
            <ThemedText type="small" style={{ color: 'white', fontWeight: 'bold' }}>
              {isLoading ? 'Connexion...' : 'Se connecter'}
            </ThemedText>
          </TouchableOpacity>

          {/* Lien inscription */}
          <View style={styles.linkContainer}>
            <ThemedText type="small">Pas de compte ? </ThemedText>
            <TouchableOpacity onPress={() => router.push('/auth/signup')}>
              <ThemedText type="small" style={{ color: '#2A9D8F', fontWeight: 'bold' }}>
                S'inscrire
              </ThemedText>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    justifyContent: 'space-between',
    paddingVertical: Spacing.four,
  },
  header: {
    alignItems: 'center',
    marginTop: Spacing.four,
    marginBottom: Spacing.six,
  },
  title: {
    fontSize: 28,
    marginBottom: Spacing.one,
  },
  subtitle: {
    opacity: 0.7,
  },
  form: {
    flex: 1,
    justifyContent: 'center',
    gap: Spacing.three,
  },
  inputGroup: {
    gap: Spacing.one,
  },
  label: {
    fontWeight: '600',
  },
  input: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: 8,
    fontSize: 14,
  },
  error: {
    marginTop: Spacing.two,
    textAlign: 'center',
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: Spacing.four,
  },
  linkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: Spacing.three,
  },
});
