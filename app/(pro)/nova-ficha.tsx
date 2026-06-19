import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Title, Subtitle, Card, Input, Button, Loading, Row, SectionTitle, Avatar, EmptyState } from '../../components/ui';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';
import { Profile, PlanType, WorkoutItem, MealItem } from '../../lib/types';
import { colors, radius, roleColors, spacing } from '../../lib/theme';

type AnyItem = WorkoutItem & MealItem;

export default function NovaFicha() {
  const { profile: me } = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams<{ clientId?: string }>();

  const [clients, setClients] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [clientId, setClientId] = useState<string | undefined>(params.clientId);
  const [type, setType] = useState<PlanType>('treino');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [items, setItems] = useState<AnyItem[]>([{} as AnyItem]);

  const load = useCallback(async () => {
    if (!me) return;
    const { data } = await supabase
      .from('ft_bookings')
      .select('client_id, client:ft_profiles!client_id(*)')
      .eq('professional_id', me.id);
    const map = new Map<string, Profile>();
    ((data as any[]) ?? []).forEach((b) => b.client && map.set(b.client_id, b.client));
    setClients(Array.from(map.values()));
    setLoading(false);
  }, [me]);

  useEffect(() => {
    load();
  }, [load]);

  // nutricionista monta dieta por padrão
  useEffect(() => {
    if (me?.role === 'nutricionista') setType('dieta');
  }, [me]);

  function updateItem(idx: number, patch: Partial<AnyItem>) {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  }
  function addItem() {
    setItems((prev) => [...prev, {} as AnyItem]);
  }
  function removeItem(idx: number) {
    setItems((prev) => (prev.length === 1 ? prev : prev.filter((_, i) => i !== idx)));
  }

  async function save() {
    if (!me) return;
    if (!clientId) return Alert.alert('Selecione o cliente', 'Escolha para quem é esta ficha.');
    if (!title.trim()) return Alert.alert('Dê um título', 'Ex: Treino A — Peito e Tríceps');

    const cleanItems = items.filter((it) =>
      type === 'treino' ? it.name?.trim() : it.meal?.trim(),
    );
    if (cleanItems.length === 0) {
      return Alert.alert('Adicione itens', type === 'treino' ? 'Inclua ao menos um exercício.' : 'Inclua ao menos uma refeição.');
    }

    setSaving(true);
    const { error } = await supabase.from('ft_plans').insert({
      client_id: clientId,
      professional_id: me.id,
      type,
      title: title.trim(),
      description: description.trim() || null,
      items: cleanItems,
    });
    setSaving(false);
    if (error) {
      Alert.alert('Ops', error.message);
      return;
    }
    Alert.alert('Ficha criada ✅', 'O cliente já pode visualizar.', [{ text: 'OK', onPress: () => router.back() }]);
  }

  if (loading) return <Loading />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <Stack.Screen options={{ headerShown: false }} />
      <Row style={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.sm }}>
        <TouchableOpacity onPress={() => router.back()} style={{ padding: 6 }}>
          <Ionicons name="chevron-back" size={26} color={colors.text} />
        </TouchableOpacity>
        <Text style={{ color: colors.text, fontSize: 17, fontWeight: '700', marginLeft: 4 }}>Nova ficha</Text>
      </Row>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxl }} keyboardShouldPersistTaps="handled">
        {clients.length === 0 ? (
          <EmptyState icon="👥" title="Você ainda não tem clientes" subtitle="A ficha é vinculada a um cliente que já agendou com você." />
        ) : (
          <>
            <SectionTitle>Cliente</SectionTitle>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <Row style={{ gap: spacing.sm }}>
                {clients.map((c) => {
                  const sel = c.id === clientId;
                  return (
                    <TouchableOpacity
                      key={c.id}
                      onPress={() => setClientId(c.id)}
                      style={{
                        alignItems: 'center', padding: spacing.sm, borderRadius: radius.md,
                        borderWidth: 1.5, borderColor: sel ? colors.primary : colors.border,
                        backgroundColor: sel ? colors.primarySoft : colors.surface, minWidth: 80,
                      }}
                    >
                      <Avatar name={c.full_name} color={roleColors.cliente} size={40} />
                      <Text numberOfLines={1} style={{ color: colors.text, fontSize: 12, marginTop: 6, maxWidth: 76 }}>
                        {c.full_name.split(' ')[0]}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </Row>
            </ScrollView>

            <SectionTitle>Tipo de ficha</SectionTitle>
            <Row style={{ gap: spacing.sm }}>
              {(['treino', 'dieta'] as PlanType[]).map((t) => {
                const sel = type === t;
                const c = t === 'treino' ? colors.primary : colors.accent;
                return (
                  <TouchableOpacity
                    key={t}
                    onPress={() => setType(t)}
                    style={{
                      flex: 1, padding: spacing.md, borderRadius: radius.md, alignItems: 'center',
                      borderWidth: 1.5, borderColor: sel ? c : colors.border,
                      backgroundColor: sel ? c + '1A' : colors.surface,
                    }}
                  >
                    <Text style={{ fontSize: 22 }}>{t === 'treino' ? '🏋️' : '🥗'}</Text>
                    <Text style={{ color: sel ? c : colors.textMuted, fontWeight: '700', marginTop: 4 }}>
                      {t === 'treino' ? 'Treino' : 'Dieta'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </Row>

            <View style={{ height: spacing.md }} />
            <Input label="Título" placeholder={type === 'treino' ? 'Treino A — Peito e Tríceps' : 'Plano alimentar — Cutting'} value={title} onChangeText={setTitle} />
            <Input label="Descrição (opcional)" placeholder="Observações gerais" value={description} onChangeText={setDescription} multiline />

            <SectionTitle>{type === 'treino' ? 'Exercícios' : 'Refeições'}</SectionTitle>
            {items.map((it, idx) => (
              <Card key={idx}>
                <Row style={{ justifyContent: 'space-between', marginBottom: spacing.sm }}>
                  <Text style={{ color: colors.textMuted, fontWeight: '700' }}>#{idx + 1}</Text>
                  {items.length > 1 ? (
                    <TouchableOpacity onPress={() => removeItem(idx)}>
                      <Ionicons name="close-circle" size={22} color={colors.danger} />
                    </TouchableOpacity>
                  ) : null}
                </Row>
                {type === 'treino' ? (
                  <>
                    <Input placeholder="Exercício (ex: Supino reto)" value={it.name} onChangeText={(v) => updateItem(idx, { name: v })} />
                    <Row style={{ gap: spacing.sm }}>
                      <View style={{ flex: 1 }}>
                        <Input placeholder="Séries" value={it.sets} onChangeText={(v) => updateItem(idx, { sets: v })} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Input placeholder="Reps" value={it.reps} onChangeText={(v) => updateItem(idx, { reps: v })} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Input placeholder="Descanso" value={it.rest} onChangeText={(v) => updateItem(idx, { rest: v })} />
                      </View>
                    </Row>
                    <Input placeholder="Observação (opcional)" value={it.notes} onChangeText={(v) => updateItem(idx, { notes: v })} />
                  </>
                ) : (
                  <>
                    <Row style={{ gap: spacing.sm }}>
                      <View style={{ flex: 2 }}>
                        <Input placeholder="Refeição (ex: Café da manhã)" value={it.meal} onChangeText={(v) => updateItem(idx, { meal: v })} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Input placeholder="Hora" value={it.time} onChangeText={(v) => updateItem(idx, { time: v })} />
                      </View>
                    </Row>
                    <Input placeholder="Alimentos" value={it.foods} onChangeText={(v) => updateItem(idx, { foods: v })} multiline />
                    <Input placeholder="Observação (opcional)" value={it.notes} onChangeText={(v) => updateItem(idx, { notes: v })} />
                  </>
                )}
              </Card>
            ))}

            <Button title={type === 'treino' ? '+ Adicionar exercício' : '+ Adicionar refeição'} variant="outline" onPress={addItem} />
            <Button title="Salvar ficha" onPress={save} loading={saving} style={{ marginTop: spacing.md }} />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
