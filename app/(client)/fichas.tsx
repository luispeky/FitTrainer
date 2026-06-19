import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, RefreshControl } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Screen, Title, Subtitle, Card, Badge, Loading, EmptyState, Row } from '../../components/ui';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';
import { Plan } from '../../lib/types';
import { formatDateTime } from '../../lib/format';
import { colors, spacing } from '../../lib/theme';

export default function ClientPlans() {
  const { profile: me } = useAuth();
  const router = useRouter();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!me) return;
    const { data } = await supabase
      .from('ft_plans')
      .select('*, professional:ft_profiles!professional_id(*)')
      .eq('client_id', me.id)
      .order('updated_at', { ascending: false });
    setPlans((data as Plan[]) ?? []);
    setLoading(false);
    setRefreshing(false);
  }, [me]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (loading) return <Loading label="Carregando fichas..." />;

  return (
    <Screen>
      <Title>Minhas fichas</Title>
      <Subtitle style={{ marginTop: 4, marginBottom: spacing.md }}>
        Treinos e dietas exclusivos montados para você.
      </Subtitle>

      <FlatList
        data={plans}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          <EmptyState icon="📋" title="Nenhuma ficha ainda" subtitle="Quando um profissional montar seu treino ou dieta, ela aparece aqui." />
        }
        renderItem={({ item }) => {
          const isTreino = item.type === 'treino';
          return (
            <Card onPress={() => router.push(`/(client)/ficha/${item.id}`)}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 26 }}>{isTreino ? '🏋️' : '🥗'}</Text>
                <Badge label={isTreino ? 'Treino' : 'Dieta'} color={isTreino ? colors.primary : colors.accent} />
              </Row>
              <Text style={{ color: colors.text, fontSize: 17, fontWeight: '700', marginTop: spacing.sm }}>
                {item.title}
              </Text>
              {item.description ? (
                <Text style={{ color: colors.textMuted, fontSize: 13, marginTop: 2 }} numberOfLines={2}>
                  {item.description}
                </Text>
              ) : null}
              <Text style={{ color: colors.textFaint, fontSize: 12, marginTop: spacing.sm }}>
                {item.items?.length || 0} {isTreino ? 'exercícios' : 'refeições'} · por {item.professional?.full_name || 'profissional'}
              </Text>
            </Card>
          );
        }}
      />
    </Screen>
  );
}
