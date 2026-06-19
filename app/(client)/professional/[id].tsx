import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Title, Subtitle, Card, Avatar, Badge, Button, Loading, Row, SectionTitle, EmptyState } from '../../../components/ui';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../lib/auth';
import { Availability, Profile, Role, ROLE_LABEL } from '../../../lib/types';
import { formatMoney, formatDate, formatTime } from '../../../lib/format';
import { colors, radius, roleColors, spacing } from '../../../lib/theme';

export default function ProfessionalDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile: me } = useAuth();
  const router = useRouter();
  const [pro, setPro] = useState<Profile | null>(null);
  const [slots, setSlots] = useState<Availability[]>([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState<string | null>(null);

  const load = useCallback(async () => {
    const today = new Date().toISOString().slice(0, 10);
    const [{ data: p }, { data: s }] = await Promise.all([
      supabase.from('ft_profiles').select('*').eq('id', id).maybeSingle(),
      supabase
        .from('ft_availability')
        .select('*')
        .eq('professional_id', id)
        .eq('is_booked', false)
        .gte('slot_date', today)
        .order('slot_date', { ascending: true })
        .order('start_time', { ascending: true }),
    ]);
    setPro((p as Profile) ?? null);
    setSlots((s as Availability[]) ?? []);
    setLoading(false);
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function book(slot: Availability) {
    if (!me) return;
    Alert.alert(
      'Confirmar agendamento',
      `${formatDate(slot.slot_date)} às ${formatTime(slot.start_time)}\n${formatMoney(pro?.price_per_session)}`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Agendar',
          onPress: async () => {
            setBooking(slot.id);
            const scheduledAt = new Date(`${slot.slot_date}T${slot.start_time}`).toISOString();
            const { error: bErr } = await supabase.from('ft_bookings').insert({
              client_id: me.id,
              professional_id: id,
              availability_id: slot.id,
              scheduled_at: scheduledAt,
              price: pro?.price_per_session ?? null,
              status: 'pendente',
            });
            if (bErr) {
              setBooking(null);
              Alert.alert('Ops', 'Não foi possível agendar. Tente novamente.');
              return;
            }
            await supabase.from('ft_availability').update({ is_booked: true }).eq('id', slot.id);
            setBooking(null);
            Alert.alert('Agendado! ✅', 'Seu horário foi reservado. Acompanhe na aba Agenda.', [
              { text: 'Ver agenda', onPress: () => router.push('/(client)/agenda') },
              { text: 'OK' },
            ]);
            load();
          },
        },
      ],
    );
  }

  if (loading) return <Loading label="Carregando perfil..." />;
  if (!pro) return <EmptyState title="Profissional não encontrado" />;

  // agrupa slots por data
  const grouped = slots.reduce<Record<string, Availability[]>>((acc, s) => {
    (acc[s.slot_date] = acc[s.slot_date] || []).push(s);
    return acc;
  }, {});

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <Stack.Screen options={{ headerShown: false }} />
      <Row style={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.sm }}>
        <TouchableOpacity onPress={() => router.back()} style={{ padding: 6 }}>
          <Ionicons name="chevron-back" size={26} color={colors.text} />
        </TouchableOpacity>
        <Text style={{ color: colors.text, fontSize: 17, fontWeight: '700', marginLeft: 4 }}>Perfil</Text>
      </Row>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxl }}>
        <Card>
          <Row>
            <Avatar name={pro.full_name} color={roleColors[pro.role]} size={64} />
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <Text style={{ color: colors.text, fontSize: 20, fontWeight: '800' }}>{pro.full_name}</Text>
              <View style={{ marginTop: 6 }}>
                <Badge label={ROLE_LABEL[pro.role as Role]} color={roleColors[pro.role]} />
              </View>
            </View>
          </Row>

          <Row style={{ marginTop: spacing.lg, justifyContent: 'space-between' }}>
            <View>
              <Text style={{ color: colors.textFaint, fontSize: 12 }}>Valor por sessão</Text>
              <Text style={{ color: colors.primary, fontSize: 22, fontWeight: '800' }}>
                {formatMoney(pro.price_per_session)}
              </Text>
            </View>
            {pro.city ? (
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ color: colors.textFaint, fontSize: 12 }}>Atende em</Text>
                <Text style={{ color: colors.text, fontSize: 15, fontWeight: '600' }}>{pro.city}</Text>
              </View>
            ) : null}
          </Row>
        </Card>

        {pro.specialty ? (
          <Card>
            <Text style={{ color: colors.textFaint, fontSize: 12, marginBottom: 4 }}>Especialidade</Text>
            <Text style={{ color: colors.text, fontSize: 15 }}>{pro.specialty}</Text>
          </Card>
        ) : null}

        {pro.bio ? (
          <Card>
            <Text style={{ color: colors.textFaint, fontSize: 12, marginBottom: 4 }}>Sobre</Text>
            <Text style={{ color: colors.text, fontSize: 15, lineHeight: 21 }}>{pro.bio}</Text>
          </Card>
        ) : null}

        <SectionTitle>Horários livres</SectionTitle>
        {slots.length === 0 ? (
          <EmptyState
            icon="🗓️"
            title="Sem horários no momento"
            subtitle="Este profissional ainda não publicou horários livres."
          />
        ) : (
          Object.entries(grouped).map(([date, daySlots]) => (
            <View key={date} style={{ marginBottom: spacing.md }}>
              <Text style={{ color: colors.textMuted, fontWeight: '700', marginBottom: spacing.sm }}>
                {formatDate(date)}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
                {daySlots.map((slot) => (
                  <TouchableOpacity
                    key={slot.id}
                    disabled={booking === slot.id}
                    onPress={() => book(slot)}
                    style={{
                      paddingHorizontal: spacing.lg,
                      paddingVertical: 12,
                      borderRadius: radius.md,
                      backgroundColor: colors.primarySoft,
                      borderWidth: 1,
                      borderColor: colors.primary + '66',
                      opacity: booking === slot.id ? 0.5 : 1,
                    }}
                  >
                    <Text style={{ color: colors.primary, fontWeight: '700' }}>
                      {formatTime(slot.start_time)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
