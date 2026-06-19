import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, RefreshControl, Alert } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Screen, Title, Subtitle, Card, Badge, Avatar, Button, Loading, EmptyState, Row } from '../../components/ui';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';
import { Booking } from '../../lib/types';
import { formatMoney, formatDateTime, STATUS_LABEL, STATUS_COLOR } from '../../lib/format';
import { colors, roleColors, spacing } from '../../lib/theme';

export default function ClientAgenda() {
  const { profile: me } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!me) return;
    const { data } = await supabase
      .from('ft_bookings')
      .select('*, professional:ft_profiles!professional_id(*)')
      .eq('client_id', me.id)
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

  function cancel(b: Booking) {
    Alert.alert('Cancelar agendamento', 'Tem certeza que deseja cancelar?', [
      { text: 'Voltar', style: 'cancel' },
      {
        text: 'Cancelar agendamento',
        style: 'destructive',
        onPress: async () => {
          await supabase.from('ft_bookings').update({ status: 'cancelado' }).eq('id', b.id);
          if (b.availability_id) {
            await supabase.from('ft_availability').update({ is_booked: false }).eq('id', b.availability_id);
          }
          load();
        },
      },
    ]);
  }

  if (loading) return <Loading label="Carregando agenda..." />;

  return (
    <Screen>
      <Title>Minha agenda</Title>
      <Subtitle style={{ marginTop: 4, marginBottom: spacing.md }}>Seus agendamentos com profissionais.</Subtitle>

      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          <EmptyState icon="📅" title="Nenhum agendamento" subtitle="Busque um profissional e reserve um horário livre." />
        }
        renderItem={({ item }) => {
          const canCancel = item.status === 'pendente' || item.status === 'confirmado';
          return (
            <Card>
              <Row style={{ justifyContent: 'space-between' }}>
                <Row style={{ flex: 1 }}>
                  <Avatar name={item.professional?.full_name} color={roleColors[item.professional?.role || 'cliente']} />
                  <View style={{ marginLeft: spacing.md, flex: 1 }}>
                    <Text style={{ color: colors.text, fontWeight: '700', fontSize: 15 }}>
                      {item.professional?.full_name || 'Profissional'}
                    </Text>
                    <Text style={{ color: colors.textMuted, fontSize: 13, marginTop: 2 }}>
                      {formatDateTime(item.scheduled_at)}
                    </Text>
                  </View>
                </Row>
                <Badge label={STATUS_LABEL[item.status]} color={STATUS_COLOR[item.status]} />
              </Row>
              <Row style={{ justifyContent: 'space-between', marginTop: spacing.md }}>
                <Text style={{ color: colors.primary, fontWeight: '700' }}>{formatMoney(item.price)}</Text>
                {canCancel ? (
                  <Button title="Cancelar" variant="ghost" onPress={() => cancel(item)} style={{ height: 36, paddingHorizontal: 0 }} />
                ) : null}
              </Row>
            </Card>
          );
        }}
      />
    </Screen>
  );
}
