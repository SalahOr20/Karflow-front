import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { INVOICE_STATUS } from '../../../shared/enums';
import { LucideAngularModule, CreditCard, Download } from 'lucide-angular';

interface Invoice {
  id: string; invoiceNumber: string; totalAmount: number; totalPaid: number;
  remainingAmount: number; status: string; clientFullName: string;
  vehicleLicensePlate: string; dueDate: string; createdAt: string;
}

@Component({
  selector: 'app-invoice-list',
  standalone: true,
  imports: [StatusBadgeComponent, DecimalPipe, LucideAngularModule],
  template: `
    <div class="animate-fade-in-up">
      <div class="mb-8">
        <h1 class="text-2xl font-bold text-slate-800">Factures</h1>
        <p class="text-sm text-slate-400 mt-1">Suivi de votre facturation</p>
      </div>
      @if (invoices().length) {
        <div class="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <table class="w-full text-sm">
            <thead><tr class="border-b border-slate-100">
              <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">N Facture</th>
              <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Client</th>
              <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total</th>
              <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Paye</th>
              <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Reste</th>
              <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Statut</th>
              <th class="px-6 py-4 w-16"></th>
            </tr></thead>
            <tbody>
              @for (inv of invoices(); track inv.id) {
                <tr class="border-b border-slate-50 hover:bg-slate-50/50 transition-colors duration-150">
                  <td class="px-6 py-4"><span class="font-mono text-xs font-semibold bg-slate-100 px-2 py-1 rounded-md text-slate-600">{{ inv.invoiceNumber }}</span></td>
                  <td class="px-6 py-4 font-medium text-slate-700">{{ inv.clientFullName }}</td>
                  <td class="px-6 py-4 font-semibold text-slate-700">{{ inv.totalAmount | number:'1.2-2' }} MAD</td>
                  <td class="px-6 py-4 text-emerald-600 font-medium">{{ inv.totalPaid | number:'1.2-2' }} MAD</td>
                  <td class="px-6 py-4 font-medium" [class]="inv.remainingAmount > 0 ? 'text-rose-600' : 'text-slate-400'">{{ inv.remainingAmount | number:'1.2-2' }} MAD</td>
                  <td class="px-6 py-4"><app-status-badge [status]="inv.status" [label]="invoiceStatusLabel(inv.status)" /></td>
                  <td class="px-6 py-4">
                    <button (click)="downloadPdf(inv.id)" class="p-2 rounded-lg text-slate-300 hover:text-blue-500 hover:bg-blue-50 transition-all duration-150" title="PDF">
                      <lucide-icon [img]="DownloadIcon" [size]="16"></lucide-icon>
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else {
        <div class="bg-white rounded-2xl border border-slate-100 flex flex-col items-center justify-center py-20">
          <div class="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
            <lucide-icon [img]="CreditCardIcon" [size]="28" class="text-slate-300"></lucide-icon>
          </div>
          <p class="text-lg font-semibold text-slate-400">Aucune facture</p>
        </div>
      }
    </div>
  `
})
export class InvoiceListComponent implements OnInit {
  private api = inject(ApiService);
  CreditCardIcon = CreditCard; DownloadIcon = Download;
  invoices = signal<Invoice[]>([]);

  ngOnInit(): void { this.api.getPage<Invoice>('/invoices', 0, 50).subscribe(res => this.invoices.set(res.content)); }

  invoiceStatusLabel(status: string): string {
    return INVOICE_STATUS[status]?.label || status;
  }

  downloadPdf(id: string): void {
    this.api.getBlob(`/invoices/${id}/pdf`).subscribe(blob => {
      const u = window.URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = `facture-${id}.pdf`; a.click(); window.URL.revokeObjectURL(u);
    });
  }
}
