import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useRouter, useSegments } from 'expo-router';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { FavoritesProvider } from '../contexts/FavoritesContext';
import { colors, gradients } from '../theme';

function Navegacao() {
  const { usuario, carregando } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (carregando) return;

    const emLogin = segments[0] === 'login';

    if (!usuario && !emLogin) {
      router.replace('/login');
    } else if (usuario && emLogin) {
      router.replace('/');
    }
  }, [usuario, carregando, segments, router]);

  if (carregando) {
    return (
      <View style={styles.carregando}>
        <LinearGradient
          colors={gradients.brand}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.marca}
        >
          <Ionicons name="bus" size={30} color={colors.navy} />
        </LinearGradient>
        <Text style={styles.nome}>BuddyBus</Text>
        <ActivityIndicator size="small" color={colors.primary2} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="login" />
      <Stack.Screen name="mapa" />
      <Stack.Screen name="favoritos" />
      <Stack.Screen name="perfil" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <FavoritesProvider>
        <Navegacao />
      </FavoritesProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  carregando: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
    gap: 12,
  },
  marca: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nome: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.4,
  },
});
