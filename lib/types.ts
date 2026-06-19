export type Role = 'cliente' | 'personal' | 'nutricionista';

export type Profile = {
  id: string;
  role: Role;
  full_name: string;
  email: string | null;
  phone: string | null;
  bio: string | null;
  avatar_url: string | null;
  specialty: string | null;
  price_per_session: number | null;
  city: string | null;
  created_at: string;
  updated_at: string;
};

export type Availability = {
  id: string;
  professional_id: string;
  slot_date: string; // YYYY-MM-DD
  start_time: string; // HH:MM:SS
  end_time: string;
  is_booked: boolean;
  created_at: string;
};

export type BookingStatus = 'pendente' | 'confirmado' | 'cancelado' | 'concluido';

export type Booking = {
  id: string;
  client_id: string;
  professional_id: string;
  availability_id: string | null;
  scheduled_at: string;
  status: BookingStatus;
  price: number | null;
  notes: string | null;
  created_at: string;
  // joins opcionais
  professional?: Profile;
  client?: Profile;
};

export type PlanType = 'treino' | 'dieta';

export type WorkoutItem = {
  name: string;
  sets?: string;
  reps?: string;
  rest?: string;
  notes?: string;
};

export type MealItem = {
  meal: string;
  time?: string;
  foods?: string;
  notes?: string;
};

export type Plan = {
  id: string;
  client_id: string;
  professional_id: string;
  type: PlanType;
  title: string;
  description: string | null;
  items: (WorkoutItem | MealItem)[];
  created_at: string;
  updated_at: string;
  professional?: Profile;
  client?: Profile;
};

export const ROLE_LABEL: Record<Role, string> = {
  cliente: 'Cliente',
  personal: 'Personal Trainer',
  nutricionista: 'Nutricionista',
};

export const isProfessional = (role?: Role | null) =>
  role === 'personal' || role === 'nutricionista';
