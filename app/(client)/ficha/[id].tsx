import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge, Card, Loading, EmptyState, Row } from '../../../components/ui';
import { supabase } from '../../../lib/supabase';
import { Plan, WorkoutItem, MealItem } from '../../../lib/types';
import { colors, spacing } from '../../../lib/theme';

export default function FichaDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('ft_plans')
      .select('*, professional:ft_profiles!professional_id(*)')
      .eq('id', id)
      .maybeSingle();
    setPlan((data as Plan) ?? null);
    setLoading(false);
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (loading) return <Loading />;
  if (!plan) return <EmptyState title="Ficha não encontrada" />;

  const isTreino = plan.type === 'treino';
  const accent = isTreino ? colors.primary : colors.accent;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <Stack.Screen options={{ headerShown: false }} />
      <Row style={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.sm }}>
        <TouchableOpacity onPress={() => router.back()} style={{ padding: 6 }}>
          <Ionicons name="chevron-back" size={26} color={colors.text} />
        </TouchableOpacity>
        <Text style={{ color: colors.text, fontSize: 17, fontWeight: '700', marginLeft: 4 }}>Ficha</Text>
      </Row>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxl }}>
        <Row style={{ justifyContent: 'space-between', marginBottom: spacing.sm }}>
          <Text style={{ fontSize: 34 }}>{isTreino ? '🏋️' : '🥗'}</Text>
          <Badge label={isTreino ? 'Treino' : 'Dieta'} color={accent} />
        </Row>
        <Text style={{ color: colors.text, fontSize: 24, fontWeight: '800' }}>{plan.title}</Text>
        {plan.description ? (
          <Text style={{ color: colors.textMuted, fontSize: 14, marginTop: 6, lineHeight: 20 }}>
            {plan.description}
          </Text>
        ) : null}
        <Text style={{ color: colors.textFaint, fontSize: 12, marginTop: spacing.sm, marginBottom: spacing.lg }}>
          Montado por {plan.professional?.full_name || 'profissional'}
        </Text>

        {plan.items.length === 0 ? (
          <EmptyState title="Ficha sem itens" />
        ) : (
          plan.items.map((item, idx) =>
            isTreino ? (
              <Card key={idx}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <Text style={{ color: colors.text, fontWeight: '700', fontSize: 16, flex: 1 }}>
                    {idx + 1}. {(item as WorkoutItem).name}
                  </Text>
                </Row>
                <Row style={{ gap: spacing.lg, marginTop: spacing.sm }}>
                  {(item as WorkoutItem).sets ? (
                    <Metric label="Séries" value={(item as WorkoutItem).sets!} color={accent} />
                  ) : null}
                  {(item as WorkoutItem).reps ? (
                    <Metric label="Reps" value={(item as WorkoutItem).reps!} color={accent} />
                  ) : null}
                  {(item as WorkoutItem).rest ? (
                    <Metric label="Descanso" value={(item as WorkoutItem).rest!} color={accent} />
                  ) : null}
                </Row>
                {(item as WorkoutItem).notes ? (
                  <Text style={{ color: colors.textMuted, fontSize: 13, marginTop: spacing.sm }}>
                    💡 {(item as WorkoutItem).notes}
                  </Text>
                ) : null}
              </Card>
            ) : (
              <Card key={idx}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <Text style={{ color: colors.text, fontWeight: '700', fontSize: 16, flex: 1 }}>
                    {(item as MealItem).meal}
                  </Text>
                  {(item as MealItem).time ? (
                    <Text style={{ color: accent, fontWeight: '700' }}>{(item as MealItem).time}</Text>
                  ) : null}
                </Row>
                {(item as MealItem).foods ? (
                  <Text style={{ color: colors.text, fontSize: 14, marginTop: spacing.sm, lineHeight: 20 }}>
                    {(item as MealItem).foods}
                  </Text>
                ) : null}
                {(item as MealItem).notes ? (
                  <Text style={{ color: colors.textMuted, fontSize: 13, marginTop: spacing.sm }}>
                    💡 {(item as MealItem).notes}
                  </Text>
                ) : null}
              </Card>
            ),
          )
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Metric({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View>
      <Text style={{ color: colors.textFaint, fontSize: 11 }}>{label}</Text>
      <Text style={{ color, fontSize: 16, fontWeight: '700' }}>{value}</Text>
    </View>
  );
}
