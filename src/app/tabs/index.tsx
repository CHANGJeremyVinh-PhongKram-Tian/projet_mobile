import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { supabase } from '@/services/supabase';
import { useColorScheme } from 'react-native';

export default function StockScreen() {
  const { user, profile } = useAuth();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme === 'dark' ? 'dark' : 'light'];
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from('products').select('*');
      if (error) throw error;
      setProducts(data || []);
    } catch (err) {
      console.error('Erreur récupération produits:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateProductQuantity = async (id: string, quantity: number) => {
    try {
      const { error } = await supabase
        .from('products')
        .update({ quantity })
        .eq('id', id);

      if (error) throw error;
      fetchProducts(); // Rafraîchir la liste
    } catch (err) {
      console.error('Erreur mise à jour produit:', err);
    }
  };

  if (loading) {
    return (
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.centerContent}>
          <ActivityIndicator size="large" color={colors.text} />
        </SafeAreaView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.content}>
        <ThemedText type="title" style={styles.title}>
          Stock des Produits
        </ThemedText>

        {products.map((product) => (
          <View key={product.id} style={[styles.productCard, { borderColor: colors.backgroundElement }]}>
            <View style={styles.productInfo}>
              <ThemedText type="subtitle" numberOfLines={1}>
                {product.name}
              </ThemedText>
              <ThemedText type="small" style={styles.quantity}>
                Quantité: {product.quantity}
              </ThemedText>
              {product.low_stock_threshold && product.quantity <= product.low_stock_threshold && (
                <ThemedText type="small" style={styles.lowStock}>
                  ⚠️ Stock faible
                </ThemedText>
              )}
            </View>

            {/* Boutons CRUD (Lecture seule pour customer) */}
            {profile?.role !== 'customer' && (
              <View style={styles.buttonGroup}>
                <Button
                  title="−"
                  onPress={() =>
                    updateProductQuantity(product.id, Math.max(0, product.quantity - 1))
                  }
                  color="#E63946"
                />
                <Button
                  title="+"
                  onPress={() => updateProductQuantity(product.id, product.quantity + 1)}
                  color="#2A9D8F"
                />
              </View>
            )}
          </View>
        ))}
      </SafeAreaView>
    </ThemedView>
  );
}

function Button({
  title,
  onPress,
  color = '#2A9D8F',
}: {
  title: string;
  onPress: () => void;
  color?: string;
}) {
  return (
    <ThemedView
      style={[
        styles.button,
        {
          backgroundColor: color,
        },
      ]}>
      <ThemedText
        onPress={onPress}
        style={{
          color: 'white',
          fontWeight: 'bold',
          textAlign: 'center',
        }}>
        {title}
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    marginBottom: 16,
  },
  productCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderRadius: 8,
  },
  productInfo: {
    flex: 1,
  },
  quantity: {
    marginTop: 4,
    opacity: 0.7,
  },
  lowStock: {
    marginTop: 4,
    color: '#E63946',
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  button: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
});
