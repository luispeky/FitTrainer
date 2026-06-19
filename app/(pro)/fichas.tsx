import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, RefreshControl, Alert, TouchableOpacity } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Title, Subtitle, Card, Badge, Button, Loading, EmptyState, Row } from '../../components/ui';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';
import { Plan } from '../../lib/types';
import { colors, spacing } from '../../lib/theme';

export default function ProFichas() {
  const { profile: me } = useAuth();
  const router = useRouter();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!me) return;
    const { data } = await supabase
      .from('ft_plans')
      .select('*, client:ft_profiles!client_id(*)')
      .eq('professional_id', me.id)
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

  function remove(plan: Plan) {
    Alert.alert('Excluir ficha', `Remover "${plan.title}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          await supabase.from('ft_plans').delete().eq('id', plan.id);
          load();
        },
      },
    ]);
  }

  if (loading) return <Loading label="Carregando fichas..." />;

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <Title>Fichas</Title>
          <Subtitle style={{ marginTop: 4 }}>Treinos e dietas que você montou.</Subtitle>
        </View>
        <TouchableOpacity
          onPress={() => router.push('/(pro)/nova-ficha')}
          style={{
            backgroundColor: colors.primary,
            width: 44, height: 44, borderRadius: 22,
            alignItems: 'center', justifyContent: 'center',
          }}
        >
          <Ionicons name="add" size={26} color={colors.bg} />
        </TouchableOpacity>
      </Row>

      <FlatList
        style={{ marginTop: spacing.md }}
        data={plans}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          <EmptyState icon="📋" title="Nenhuma ficha criada" subtitle="Toque no + para montar um treino ou dieta para um cliente." />
        }
        renderItem={({ item }) => {
          const isTreino = item.type === 'treino';
          return (
            <Card>
              <Row style={{ justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 24 }}>{isTreino ? '🏋️' : '🥗'}</Text>
                <Row style={{ gap: spacing.sm }}>
                  <Badge label={isTreino ? 'Treino' : 'Dieta'} color={isTreino ? colors.primary : colors.accent} />
                  <TouchableOpacity onPress={() => remove(item)} style={{ padding: 2 }}>
                    <Ionicons name="trash-outline" size={20} color={colors.danger} />
                  </TouchableOpacity>
                </Row>
              </Row>
              <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700', marginTop: spacing.sm }}>{item.title}</Text>
              <Text style={{ color: colors.textMuted, fontSize: 13, marginTop: 2 }}>
                Para {item.client?.full_name || 'cliente'} · {item.items?.length || 0} itens
              </Text>
            </Card>
          );
        }}
      />
    </Screen>
  );
}
