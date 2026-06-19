import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '../lib/auth';
import { isProfessional } from '../lib/types';
import { Loading, Button, Title, Subtitle } from '../components/ui';
import { colors, spacing } from '../lib/theme';

function RootNavigation() {
  const { session, profile, loading, signOut } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    const group = segments[0];
    const inAuth = group === '(auth)';

    if (!session) {
      if (!inAuth) router.replace('/(auth)/login');
      return;
    }

    // sessão existe mas perfil ainda carregando
    if (!profile) return;

    if (isProfessional(profile.role)) {
      if (group !== '(pro)') router.replace('/(pro)');
    } else {
      if (group !== '(client)') router.replace('/(client)');
    }
  }, [session, profile, loading, segments]);

  if (loading) return <Loading label="Carregando..." />;
  if (session && !profile) {
    // Sessão válida mas sem perfil FitTrainer (ex: conta criada fora do app).
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, justifyContent: 'center', padding: spacing.xl }}>
        <Title>Quase lá...</Title>
        <Subtitle style={{ marginTop: spacing.sm, marginBottom: spacing.xl }}>
          Estamos preparando seu perfil. Se demorar, saia e entre novamente.
        </Subtitle>
        <Button title="Sair" variant="outline" onPress={signOut} />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
        animation: 'fade',
      }}
    >
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(client)" />
      <Stack.Screen name="(pro)" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="light" />
        <RootNavigation />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
