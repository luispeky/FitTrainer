import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Screen, Title, Subtitle, Loading, Row, SectionTitle } from '../../components/ui';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';
import { Availability } from '../../lib/types';
import { formatDate, formatTime } from '../../lib/format';
import { colors, radius, spacing } from '../../lib/theme';

const HOURS = Array.from({ length: 16 }, (_, i) => 6 + i); // 06h..21h

function isoDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function ProHorarios() {
  const { profile: me } = useAuth();
  const [slots, setSlots] = useState<Availability[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  const days = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 14 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      return isoDate(d);
    });
  }, []);

  const [selectedDate, setSelectedDate] = useState(days[0]);

  const load = useCallback(async () => {
    if (!me) return;
    const { data } = await supabase
      .from('ft_availability')
      .select('*')
      .eq('professional_id', me.id)
      .gte('slot_date', days[0])
      .order('start_time', { ascending: true });
    setSlots((data as Availability[]) ?? []);
    setLoading(false);
  }, [me, days]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const daySlots = slots.filter((s) => s.slot_date === selectedDate);

  function slotForHour(hour: number) {
    const hh = String(hour).padStart(2, '0') + ':00:00';
    return daySlots.find((s) => s.start_time === hh);
  }

  async function toggle(hour: number) {
    if (!me) return;
    const existing = slotForHour(hour);
    const key = `${selectedDate}-${hour}`;
    setBusy(key);
    try {
      if (existing) {
        if (existing.is_booked) {
          Alert.alert('Horário reservado', 'Este horário já foi agendado por um cliente e não pode ser removido.');
          return;
        }
        await supabase.from('ft_availability').delete().eq('id', existing.id);
      } else {
        const start = `${String(hour).padStart(2, '0')}:00:00`;
        const end = `${String(hour + 1).padStart(2, '0')}:00:00`;
        await supabase.from('ft_availability').insert({
          professional_id: me.id,
          slot_date: selectedDate,
          start_time: start,
          end_time: end,
        });
      }
      await load();
    } finally {
      setBusy(null);
    }
  }

  if (loading) return <Loading label="Carregando horários..." />;

  return (
    <Screen>
      <Title>Horários livres</Title>
      <Subtitle style={{ marginTop: 4 }}>Toque para abrir ou fechar um horário. Clientes só veem os horários abertos.</Subtitle>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: spacing.md }}>
        <Row style={{ gap: spacing.sm }}>
          {days.map((d) => {
            const active = d === selectedDate;
            const count = slots.filter((s) => s.slot_date === d).length;
            const dateObj = new Date(`${d}T00:00:00`);
            return (
              <TouchableOpacity
                key={d}
                onPress={() => setSelectedDate(d)}
                style={{
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.sm,
                  borderRadius: radius.md,
                  backgroundColor: active ? colors.primary : colors.surface,
                  borderWidth: 1,
                  borderColor: active ? colors.primary : colors.border,
                  alignItems: 'center',
                  minWidth: 58,
                }}
              >
                <Text style={{ color: active ? colors.bg : colors.textMuted, fontSize: 11, fontWeight: '600' }}>
                  {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][dateObj.getDay()]}
                </Text>
                <Text style={{ color: active ? colors.bg : colors.text, fontSize: 18, fontWeight: '800' }}>
                  {dateObj.getDate()}
                </Text>
                {count > 0 ? (
                  <View
                    style={{
                      width: 6, height: 6, borderRadius: 3,
                      backgroundColor: active ? colors.bg : colors.primary, marginTop: 2,
                    }}
                  />
                ) : (
                  <View style={{ height: 8 }} />
                )}
              </TouchableOpacity>
            );
          })}
        </Row>
      </ScrollView>

      <SectionTitle>{formatDate(selectedDate)}</SectionTitle>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {HOURS.map((h) => {
            const slot = slotForHour(h);
            const booked = slot?.is_booked;
            const open = !!slot;
            const key = `${selectedDate}-${h}`;
            const bg = booked ? colors.warning + '22' : open ? colors.primarySoft : colors.surface;
            const bc = booked ? colors.warning : open ? colors.primary : colors.border;
            const tc = booked ? colors.warning : open ? colors.primary : colors.textMuted;
            return (
              <TouchableOpacity
                key={h}
                disabled={busy === key}
                onPress={() => toggle(h)}
                style={{
                  width: '22%',
                  paddingVertical: 14,
                  borderRadius: radius.md,
                  alignItems: 'center',
                  backgroundColor: bg,
                  borderWidth: 1,
                  borderColor: bc,
                  opacity: busy === key ? 0.5 : 1,
                }}
              >
                <Text style={{ color: tc, fontWeight: '700' }}>{String(h).padStart(2, '0')}:00</Text>
                {booked ? <Text style={{ color: colors.warning, fontSize: 9, marginTop: 2 }}>reservado</Text> : null}
              </TouchableOpacity>
            );
          })}
        </View>
        <View style={{ height: spacing.xxl }} />
      </ScrollView>
    </Screen>
  );
}
