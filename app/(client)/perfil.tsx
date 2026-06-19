import React, { useState } from 'react';
import { View, Text, Alert } from 'react-native';
import { Screen, Title, Card, Avatar, Input, Button, Row, Badge } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { ROLE_LABEL } from '../../lib/types';
import { colors, roleColors, spacing } from '../../lib/theme';

export default function ClientProfile() {
  const { profile, updateProfile, signOut } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [city, setCity] = useState(profile?.city || '');
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      await updateProfile({ full_name: fullName, phone, city });
      Alert.alert('Pronto', 'Perfil atualizado.');
    } catch (e: any) {
      Alert.alert('Ops', e.message);
    } finally {
      setSaving(false);
    }
  }

  if (!profile) return null;

  return (
    <Screen scroll>
      <Title>Meu perfil</Title>

      <Card style={{ marginTop: spacing.md, alignItems: 'center' }}>
        <Avatar name={fullName} color={roleColors[profile.role]} size={72} />
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: '700', marginTop: spacing.md }}>
          {fullName || 'Sem nome'}
        </Text>
        <Text style={{ color: colors.textMuted, fontSize: 13, marginTop: 2 }}>{profile.email}</Text>
        <View style={{ marginTop: spacing.sm }}>
          <Badge label={ROLE_LABEL[profile.role]} color={roleColors[profile.role]} />
        </View>
      </Card>

      <Input label="Nome completo" value={fullName} onChangeText={setFullName} />
      <Input label="Telefone / WhatsApp" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="(00) 00000-0000" />
      <Input label="Cidade" value={city} onChangeText={setCity} placeholder="Sua cidade" />

      <Button title="Salvar alterações" onPress={save} loading={saving} />
      <Button title="Sair da conta" variant="danger" onPress={signOut} style={{ marginTop: spacing.md }} />
    </Screen>
  );
}
