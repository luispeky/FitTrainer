import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, RefreshControl } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Screen, Title, Subtitle, Card, Avatar, Loading, EmptyState, Row, Badge } from '../../components/ui';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';
import { Booking, Profile } from '../../lib/types';
import { colors, roleColors, spacing } from '../../lib/theme';

type ClientRow = { client: Profile; count: number };

export default function ProClientes() {
  const { profile: me } = useAuth();
  const router = useRouter();
  const [clients, setClients] = useState<ClientRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!me) return;
    const { data } = await supabase
      .from('ft_bookings')
      .select('client_id, client:ft_profiles!client_id(*)')
      .eq('professional_id', me.id);

    const map = new Map<string, ClientRow>();
    ((data as any[]) ?? []).forEach((b) => {
      if (!b.client) return;
      const existing = map.get(b.client_id);
      if (existing) existing.count += 1;
      else map.set(b.client_id, { client: b.client, count: 1 });
    });
    setClients(Array.from(map.values()));
    setLoading(false);
    setRefreshing(false);
  }, [me]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (loading) return <Loading label="Carregando clientes..." />;

  return (
    <Screen>
      <Title>Meus clientes</Title>
      <Subtitle style={{ marginTop: 4, marginBottom: spacing.md }}>
        Pessoas que agendaram com você. Toque para ver detalhes e montar fichas.
      </Subtitle>

      <FlatList
        data={clients}
        keyExtractor={(item) => item.client.id}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          <EmptyState icon="🤝" title="Nenhum cliente ainda" subtitle="Quando alguém agendar um horário, aparece aqui." />
        }
        renderItem={({ item }) => (
          <Card onPress={() => router.push(`/(pro)/cliente/${item.client.id}`)}>
            <Row>
              <Avatar name={item.client.full_name} color={roleColors.cliente} />
              <View style={{ flex: 1, marginLeft: spacing.md }}>
                <Text style={{ color: colors.text, fontWeight: '700', fontSize: 16 }}>{item.client.full_name}</Text>
                <Text style={{ color: colors.textMuted, fontSize: 13, marginTop: 2 }}>
                  {item.client.phone || item.client.email || '—'}
                </Text>
              </View>
              <Badge label={`${item.count} agend.`} color={colors.accent} />
            </Row>
          </Card>
        )}
      />
    </Screen>
  );
}
