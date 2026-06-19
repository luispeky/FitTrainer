import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Screen, Title, Subtitle, Card, Avatar, Badge, Input, EmptyState, Loading, Row } from '../../components/ui';
import { supabase } from '../../lib/supabase';
import { Profile, Role, ROLE_LABEL } from '../../lib/types';
import { formatMoney } from '../../lib/format';
import { colors, radius, roleColors, spacing } from '../../lib/theme';

type Filter = 'todos' | 'personal' | 'nutricionista';

export default function Professionals() {
  const router = useRouter();
  const [pros, setPros] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<Filter>('todos');
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('ft_profiles')
      .select('*')
      .in('role', ['personal', 'nutricionista'])
      .order('created_at', { ascending: false });
    if (!error && data) setPros(data as Profile[]);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const filtered = pros.filter((p) => {
    const matchRole = filter === 'todos' || p.role === filter;
    const matchSearch =
      !search ||
      p.full_name.toLowerCase().includes(search.toLowerCase()) ||
      (p.specialty || '').toLowerCase().includes(search.toLowerCase());
    return matchRole && matchSearch;
  });

  const FILTERS: { key: Filter; label: string }[] = [
    { key: 'todos', label: 'Todos' },
    { key: 'personal', label: 'Personais' },
    { key: 'nutricionista', label: 'Nutricionistas' },
  ];

  if (loading) return <Loading label="Buscando profissionais..." />;

  return (
    <Screen>
      <Title>Encontre seu profissional</Title>
      <Subtitle style={{ marginTop: 4, marginBottom: spacing.md }}>
        Personais e nutricionistas disponíveis para você.
      </Subtitle>

      <Input
        placeholder="Buscar por nome ou especialidade"
        value={search}
        onChangeText={setSearch}
        autoCapitalize="none"
      />

      <Row style={{ gap: spacing.sm, marginBottom: spacing.md }}>
        {FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <TouchableOpacity
              key={f.key}
              onPress={() => setFilter(f.key)}
              style={{
                paddingHorizontal: spacing.md,
                paddingVertical: 8,
                borderRadius: radius.pill,
                backgroundColor: active ? colors.primary : colors.surface,
                borderWidth: 1,
                borderColor: active ? colors.primary : colors.border,
              }}
            >
              <Text style={{ color: active ? colors.bg : colors.textMuted, fontWeight: '700', fontSize: 13 }}>
                {f.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </Row>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load();
            }}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon="🔍"
            title="Nenhum profissional encontrado"
            subtitle="Assim que personais e nutricionistas se cadastrarem, eles aparecem aqui."
          />
        }
        renderItem={({ item }) => (
          <Card onPress={() => router.push(`/(client)/professional/${item.id}`)}>
            <Row>
              <Avatar name={item.full_name} color={roleColors[item.role]} size={52} />
              <View style={{ flex: 1, marginLeft: spacing.md }}>
                <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>
                  {item.full_name || 'Sem nome'}
                </Text>
                <Text style={{ color: colors.textMuted, fontSize: 13, marginTop: 2 }}>
                  {item.specialty || ROLE_LABEL[item.role as Role]}
                </Text>
                <View style={{ marginTop: 8 }}>
                  <Badge label={ROLE_LABEL[item.role as Role]} color={roleColors[item.role]} />
                </View>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 15 }}>
                  {formatMoney(item.price_per_session)}
                </Text>
                <Text style={{ color: colors.textFaint, fontSize: 11 }}>/ sessão</Text>
              </View>
            </Row>
          </Card>
        )}
      />
    </Screen>
  );
}
