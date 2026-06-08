import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useColorScheme } from 'react-native';

const ROLE_INFO: Record<string, { title: string; description: string }> = {
  owner: {
    title: '👨‍💼 Propriétaire',
    description: 'Vous avez accès complet à la gestion du stock et des utilisateurs.',
  },
  employee: {
    title: '👷 Employé',
    description: 'Vous pouvez gérer et modifier le stock des produits.',
  },
  customer: {
    title: '👤 Client',
    description: 'Vous pouvez consulter le stock des produits disponibles.',
  },
};

export default function ProfileScreen() {
  const { user, profile, logout } = useAuth();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme === 'dark' ? 'dark' : 'light'];

  const handleLogout = async () => {
    try {
      await logout();
      router.replace('/auth/login');
    } catch (err) {
      console.error('Erreur déconnexion:', err);
    }
  };

  const roleInfo = profile ? ROLE_INFO[profile.role] : null;

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <ThemedText type="title">Mon Profil</ThemedText>
          </View>

          {/* Info utilisateur */}
          <View style={[styles.card, { borderColor: colors.backgroundElement }]}>
            <ThemedText type="subtitle">Email</ThemedText>
            <ThemedText type="small" style={styles.email}>
              {user?.email}
            </ThemedText>

            {roleInfo && (
              <>
                <ThemedText type="subtitle" style={styles.roleTitle}>
                  {roleInfo.title}
                </ThemedText>
                <ThemedText type="small" style={styles.description}>
                  {roleInfo.description}
                </ThemedText>
              </>
            )}
          </View>

          {/* Options supplémentaires selon le rôle */}
          {profile?.role === 'owner' && (
            <TouchableOpacity
              style={[styles.button, { backgroundColor: '#2A9D8F' }]}
              onPress={() => router.push('/admin/users')}>
              <ThemedText style={{ color: 'white', fontWeight: 'bold' }}>
                Gérer les utilisateurs
              </ThemedText>
            </TouchableOpacity>
          )}

          {/* Bouton déconnexion */}
          <TouchableOpacity
            style={[styles.button, { backgroundColor: '#E63946' }]}
            onPress={handleLogout}>
            <ThemedText style={{ color: 'white', fontWeight: 'bold' }}>
              Déconnexion
            </ThemedText>
          </TouchableOpacity>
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
    paddingVertical: Spacing.four,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: Spacing.four,
  },
  header: {
    marginBottom: Spacing.three,
  },
  card: {
    borderWidth: 1,
    borderRadius: 8,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  email: {
    opacity: 0.7,
    fontFamily: 'monospace',
  },
  roleTitle: {
    marginTop: Spacing.two,
  },
  description: {
    opacity: 0.7,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
});
