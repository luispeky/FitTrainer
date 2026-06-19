import React, { useState } from 'react';
import { View, Text, KeyboardAvoidingView, Platform } from 'react-native';
import { Link } from 'expo-router';
import { Screen, Title, Subtitle, Input, Button } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { colors, spacing } from '../../lib/theme';

export default function Login() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setError('');
    if (!email || !password) {
      setError('Preencha e-mail e senha.');
      return;
    }
    setLoading(true);
    try {
      await signIn(email, password);
      // navegação cuidada pelo gate em _layout
    } catch (e: any) {
      setError(e.message || 'Não foi possível entrar.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen scroll>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={{ marginTop: spacing.xxl, marginBottom: spacing.xl }}>
          <Text style={{ fontSize: 44 }}>🏋️</Text>
          <Title style={{ marginTop: spacing.sm }}>FitTrainer</Title>
          <Subtitle style={{ marginTop: 6 }}>
            Treinos, dietas e agendamentos com seu personal e nutricionista — tudo em um só app.
          </Subtitle>
        </View>

        <Input
          label="E-mail"
          placeholder="voce@email.com"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <Input
          label="Senha"
          placeholder="••••••••"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        {error ? <Text style={{ color: colors.danger, marginBottom: spacing.md }}>{error}</Text> : null}

        <Button title="Entrar" onPress={handleLogin} loading={loading} />

        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: spacing.xl }}>
          <Text style={{ color: colors.textMuted }}>Não tem conta? </Text>
          <Link href="/(auth)/register" style={{ color: colors.primary, fontWeight: '700' }}>
            Criar agora
          </Link>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
