export function formatMoney(value: number | null | undefined): string {
  if (value === null || value === undefined) return 'A combinar';
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

// slot_date vem como 'YYYY-MM-DD' — parse manual evita timezone shift
function parseDateOnly(d: string): Date {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(y, m - 1, day);
}

export function formatDate(dateStr: string): string {
  const d = parseDateOnly(dateStr);
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function formatDateShort(dateStr: string): string {
  const d = parseDateOnly(dateStr);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function formatTime(t: string): string {
  // 'HH:MM:SS' -> 'HH:MM'
  return t.slice(0, 5);
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  const data = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
  const hora = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  return `${data} às ${hora}`;
}

export const STATUS_LABEL: Record<string, string> = {
  pendente: 'Pendente',
  confirmado: 'Confirmado',
  cancelado: 'Cancelado',
  concluido: 'Concluído',
};

export const STATUS_COLOR: Record<string, string> = {
  pendente: '#F59E0B',
  confirmado: '#22D07A',
  cancelado: '#EF4444',
  concluido: '#3B82F6',
};
