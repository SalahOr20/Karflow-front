export const VEHICLE_STATUS: Record<string, { label: string; color: string; bg: string }> = {
  AVAILABLE: { label: 'Disponible', color: 'text-emerald-700', bg: 'bg-emerald-50' },
  RENTED: { label: 'Loué', color: 'text-blue-700', bg: 'bg-blue-50' },
  MAINTENANCE: { label: 'Maintenance', color: 'text-amber-700', bg: 'bg-amber-50' },
  GARAGE: { label: 'Garage', color: 'text-slate-700', bg: 'bg-slate-100' },
  DECOMMISSIONED: { label: 'Déclassé', color: 'text-red-700', bg: 'bg-red-50' },
};
