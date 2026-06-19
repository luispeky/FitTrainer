import React, { useState } from 'react';
import { View, Text, TouchableOpacity, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { Link } from 'expo-router';
import { Screen, Title, Subtitle, Input, Button } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { Role, ROLE_LABEL } from '../../lib/types';
import { colors, radius, roleColors, spacing } from '../../lib/theme';

const ROLES: { role: Role; icon: string; desc: string }[] = [
  { role: 'cliente', icon: '🧍', desc: 'Quero treinar e acompanhar minhas fichas' },
  { role: 'personal', icon: '💪', desc: 'Sou personal trainer' },
  { role: 'nutricionista', icon: '🥗', desc: 'Sou nutricionista' },
];

export default function Register() {
  const { signUp } = useAuth();
  const [role, setRole] = useState<Role>('cliente');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    setError('');
    if (!fullName.trim()) return setError('Informe seu nome.');
    if (!email.trim()) return setError('Informe seu e-mail.');
    if (password.length < 6) return setError('A senha precisa ter ao menos 6 caracteres.');

    setLoading(true);
    try {
      const { needsConfirmation } = await signUp({ email, password, role, fullName });
      if (needsConfirmation) {
        Alert.alert(
          'Confirme seu e-mail',
          'Enviamos um link de confirmação para o seu e-mail. Confirme e depois faça login.',
        );
      }
    } catch (e: any) {
      setError(e.message || 'Não foi possível criar a conta.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen scroll>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={{ marginTop: spacing.lg, marginBottom: spacing.lg }}>
          <Title>Criar conta</Title>
          <Subtitle style={{ marginTop: 6 }}>Escolha seu perfil para começar.</Subtitle>
        </View>

        <View style={{ gap: spacing.sm, marginBottom: spacing.lg }}>
          {ROLES.map((r) => {
            const selected = role === r.role;
            const c = roleColors[r.role];
            return (
              <TouchableOpacity
                key={r.role}
                activeOpacity={0.85}
                onPress={() => setRole(r.role)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: spacing.lg,
                  borderRadius: radius.lg,
                  borderWidth: 1.5,
                  borderColor: selected ? c : colors.border,
                  backgroundColor: selected ? c + '1A' : colors.surface,
                }}
              >
                <Text style={{ fontSize: 26, marginRight: spacing.md }}>{r.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontWeight: '700', fontSize: 16 }}>
                    {ROLE_LABEL[r.role]}
                  </Text>
                  <Text style={{ color: colors.textMuted, fontSize: 13 }}>{r.desc}</Text>
                </View>
                <View
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 11,
                    borderWidth: 2,
                    borderColor: selected ? c : colors.textFaint,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {selected ? (
                    <View style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: c }} />
                  ) : null}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <Input label="Nome completo" placeholder="Seu nome" value={fullName} onChangeText={setFullName} />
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
          placeholder="mínimo 6 caracteres"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        {error ? <Text style={{ color: colors.danger, marginBottom: spacing.md }}>{error}</Text> : null}

        <Button title="Criar conta" onPress={handleRegister} loading={loading} />

        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: spacing.xl }}>
          <Text style={{ color: colors.textMuted }}>Já tem conta? </Text>
          <Link href="/(auth)/login" style={{ color: colors.primary, fontWeight: '700' }}>
            Entrar
          </Link>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
