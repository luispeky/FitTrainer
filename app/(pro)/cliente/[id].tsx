import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, Avatar, Badge, Button, Loading, EmptyState, Row, SectionTitle } from '../../../components/ui';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../lib/auth';
import { Booking, Plan, Profile } from '../../../lib/types';
import { formatDateTime, formatMoney, STATUS_LABEL, STATUS_COLOR } from '../../../lib/format';
import { colors, roleColors, spacing } from '../../../lib/theme';

export default function ClienteDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile: me } = useAuth();
  const router = useRouter();
  const [client, setClient] = useState<Profile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!me) return;
    const [{ data: c }, { data: b }, { data: p }] = await Promise.all([
      supabase.from('ft_profiles').select('*').eq('id', id).maybeSingle(),
      supabase.from('ft_bookings').select('*').eq('professional_id', me.id).eq('client_id', id).order('scheduled_at', { ascending: false }),
      supabase.from('ft_plans').select('*').eq('professional_id', me.id).eq('client_id', id).order('updated_at', { ascending: false }),
    ]);
    setClient((c as Profile) ?? null);
    setBookings((b as Booking[]) ?? []);
    setPlans((p as Plan[]) ?? []);
    setLoading(false);
  }, [me, id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (loading) return <Loading />;
  if (!client) return <EmptyState title="Cliente não encontrado" />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <Stack.Screen options={{ headerShown: false }} />
      <Row style={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.sm }}>
        <TouchableOpacity onPress={() => router.back()} style={{ padding: 6 }}>
          <Ionicons name="chevron-back" size={26} color={colors.text} />
        </TouchableOpacity>
        <Text style={{ color: colors.text, fontSize: 17, fontWeight: '700', marginLeft: 4 }}>Cliente</Text>
      </Row>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxl }}>
        <Card style={{ alignItems: 'center' }}>
          <Avatar name={client.full_name} color={roleColors.cliente} size={64} />
          <Text style={{ color: colors.text, fontSize: 20, fontWeight: '800', marginTop: spacing.md }}>{client.full_name}</Text>
          <Text style={{ color: colors.textMuted, fontSize: 13 }}>{client.phone || client.email}</Text>
          {client.city ? <Text style={{ color: colors.textFaint, fontSize: 12, marginTop: 2 }}>{client.city}</Text> : null}
        </Card>

        <Button
          title="+ Montar ficha para este cliente"
          onPress={() => router.push(`/(pro)/nova-ficha?clientId=${client.id}`)}
        />

        <SectionTitle>Fichas ({plans.length})</SectionTitle>
        {plans.length === 0 ? (
          <Text style={{ color: colors.textFaint }}>Nenhuma ficha ainda.</Text>
        ) : (
          plans.map((p) => (
            <Card key={p.id}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Text style={{ color: colors.text, fontWeight: '700', flex: 1 }}>
                  {p.type === 'treino' ? '🏋️ ' : '🥗 '}{p.title}
                </Text>
                <Badge label={p.type === 'treino' ? 'Treino' : 'Dieta'} color={p.type === 'treino' ? colors.primary : colors.accent} />
              </Row>
            </Card>
          ))
        )}

        <SectionTitle>Histórico de agendamentos ({bookings.length})</SectionTitle>
        {bookings.length === 0 ? (
          <Text style={{ color: colors.textFaint }}>Nenhum agendamento.</Text>
        ) : (
          bookings.map((b) => (
            <Card key={b.id}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Text style={{ color: colors.text, fontSize: 14 }}>{formatDateTime(b.scheduled_at)}</Text>
                <Badge label={STATUS_LABEL[b.status]} color={STATUS_COLOR[b.status]} />
              </Row>
              <Text style={{ color: colors.primary, fontWeight: '700', marginTop: 6 }}>{formatMoney(b.price)}</Text>
            </Card>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
