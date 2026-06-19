import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, RefreshControl, Alert, TouchableOpacity } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Screen, Title, Subtitle, Card, Badge, Avatar, Loading, EmptyState, Row } from '../../components/ui';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';
import { Booking, BookingStatus } from '../../lib/types';
import { formatMoney, formatDateTime, STATUS_LABEL, STATUS_COLOR } from '../../lib/format';
import { colors, roleColors, spacing, radius } from '../../lib/theme';

export default function ProAgenda() {
  const { profile: me } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!me) return;
    const { data } = await supabase
      .from('ft_bookings')
      .select('*, client:ft_profiles!client_id(*)')
      .eq('professional_id', me.id)
      .order('scheduled_at', { ascending: true });
    setBookings((data as Booking[]) ?? []);
    setLoading(false);
    setRefreshing(false);
  }, [me]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function setStatus(b: Booking, status: BookingStatus) {
    await supabase.from('ft_bookings').update({ status }).eq('id', b.id);
    if (status === 'cancelado' && b.availability_id) {
      await supabase.from('ft_availability').update({ is_booked: false }).eq('id', b.availability_id);
    }
    load();
  }

  if (loading) return <Loading label="Carregando agenda..." />;

  const pendentes = bookings.filter((b) => b.status === 'pendente').length;

  return (
    <Screen>
      <Title>Agenda</Title>
      <Subtitle style={{ marginTop: 4, marginBottom: spacing.md }}>
        {pendentes > 0 ? `${pendentes} solicitação(ões) aguardando confirmação.` : 'Seus atendimentos agendados.'}
      </Subtitle>

      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          <EmptyState icon="📅" title="Nenhum agendamento" subtitle="Publique horários livres na aba Horários para receber solicitações." />
        }
        renderItem={({ item }) => (
          <Card>
            <Row style={{ justifyContent: 'space-between' }}>
              <Row style={{ flex: 1 }}>
                <Avatar name={item.client?.full_name} color={roleColors.cliente} />
                <View style={{ marginLeft: spacing.md, flex: 1 }}>
                  <Text style={{ color: colors.text, fontWeight: '700', fontSize: 15 }}>
                    {item.client?.full_name || 'Cliente'}
                  </Text>
                  <Text style={{ color: colors.textMuted, fontSize: 13, marginTop: 2 }}>
                    {formatDateTime(item.scheduled_at)}
                  </Text>
                </View>
              </Row>
              <Badge label={STATUS_LABEL[item.status]} color={STATUS_COLOR[item.status]} />
            </Row>

            <Row style={{ justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.md }}>
              <Text style={{ color: colors.primary, fontWeight: '700' }}>{formatMoney(item.price)}</Text>
              <Row style={{ gap: spacing.sm }}>
                {item.status === 'pendente' && (
                  <>
                    <ActionBtn label="Confirmar" color={colors.primary} onPress={() => setStatus(item, 'confirmado')} />
                    <ActionBtn label="Recusar" color={colors.danger} onPress={() => setStatus(item, 'cancelado')} />
                  </>
                )}
                {item.status === 'confirmado' && (
                  <ActionBtn label="Concluir" color={colors.accent} onPress={() => setStatus(item, 'concluido')} />
                )}
              </Row>
            </Row>
          </Card>
        )}
      />
    </Screen>
  );
}

function ActionBtn({ label, color, onPress }: { label: string; color: string; onPress: () => void }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        paddingHorizontal: spacing.md,
        paddingVertical: 8,
        borderRadius: radius.sm,
        backgroundColor: color + '22',
        borderWidth: 1,
        borderColor: color + '66',
      }}
    >
      <Text style={{ color, fontWeight: '700', fontSize: 13 }}>{label}</Text>
    </TouchableOpacity>
  );
}
