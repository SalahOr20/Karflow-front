export const INVOICE_STATUS: Record<string, { label: string; color: string; bg: string }> = {
  DRAFT: { label: 'Brouillon', color: 'text-slate-700', bg: 'bg-slate-100' },
  SENT: { label: 'Envoyée', color: 'text-blue-700', bg: 'bg-blue-50' },
  PAID: { label: 'Payée', color: 'text-emerald-700', bg: 'bg-emerald-50' },
  OVERDUE: { label: 'En retard', color: 'text-red-700', bg: 'bg-red-50' },
  CANCELLED: { label: 'Annulée', color: 'text-slate-700', bg: 'bg-slate-100' },
};
