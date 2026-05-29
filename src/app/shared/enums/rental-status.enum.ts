export const RENTAL_STATUS: Record<string, { label: string; color: string; bg: string }> = {
  RESERVED: { label: 'Réservé', color: 'text-purple-700', bg: 'bg-purple-50' },
  ACTIVE: { label: 'Active', color: 'text-blue-700', bg: 'bg-blue-50' },
  RETURNED: { label: 'Retournée', color: 'text-emerald-700', bg: 'bg-emerald-50' },
  CANCELLED: { label: 'Annulée', color: 'text-slate-700', bg: 'bg-slate-100' },
  OVERDUE: { label: 'En retard', color: 'text-red-700', bg: 'bg-red-50' },
};
