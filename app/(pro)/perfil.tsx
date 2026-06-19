import React, { useState } from 'react';
import { View, Text, Alert } from 'react-native';
import { Screen, Title, Card, Avatar, Input, Button, Badge } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { ROLE_LABEL } from '../../lib/types';
import { colors, roleColors, spacing } from '../../lib/theme';

export default function ProProfile() {
  const { profile, updateProfile, signOut } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [specialty, setSpecialty] = useState(profile?.specialty || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [city, setCity] = useState(profile?.city || '');
  const [price, setPrice] = useState(profile?.price_per_session != null ? String(profile.price_per_session) : '');
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      const parsedPrice = price.replace(',', '.').trim();
      await updateProfile({
        full_name: fullName,
        specialty: specialty || null,
        bio: bio || null,
        phone: phone || null,
        city: city || null,
        price_per_session: parsedPrice ? Number(parsedPrice) : null,
      });
      Alert.alert('Pronto', 'Perfil atualizado. Os clientes já veem suas informações.');
    } catch (e: any) {
      Alert.alert('Ops', e.message);
    } finally {
      setSaving(false);
    }
  }

  if (!profile) return null;

  return (
    <Screen scroll>
      <Title>Meu perfil profissional</Title>

      <Card style={{ marginTop: spacing.md, alignItems: 'center' }}>
        <Avatar name={fullName} color={roleColors[profile.role]} size={72} />
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: '700', marginTop: spacing.md }}>{fullName || 'Sem nome'}</Text>
        <Text style={{ color: colors.textMuted, fontSize: 13 }}>{profile.email}</Text>
        <View style={{ marginTop: spacing.sm }}>
          <Badge label={ROLE_LABEL[profile.role]} color={roleColors[profile.role]} />
        </View>
      </Card>

      <Input label="Nome completo" value={fullName} onChangeText={setFullName} />
      <Input
        label="Especialidade"
        value={specialty}
        onChangeText={setSpecialty}
        placeholder={profile.role === 'nutricionista' ? 'Ex: Nutrição esportiva' : 'Ex: Hipertrofia e emagrecimento'}
      />
      <Input
        label="Valor por sessão (R$)"
        value={price}
        onChangeText={setPrice}
        keyboardType="decimal-pad"
        placeholder="Ex: 120"
      />
      <Input label="Cidade" value={city} onChangeText={setCity} placeholder="Onde você atende" />
      <Input label="Telefone / WhatsApp" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="(00) 00000-0000" />
      <Input label="Sobre você" value={bio} onChangeText={setBio} multiline placeholder="Conte sua experiência, formação e diferenciais" style={{ height: 110, paddingTop: 14 }} />

      <Button title="Salvar perfil" onPress={save} loading={saving} />
      <Button title="Sair da conta" variant="danger" onPress={signOut} style={{ marginTop: spacing.md }} />
    </Screen>
  );
}
