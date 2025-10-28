import { CommonModule, DatePipe, CurrencyPipe, NgClass } from '@angular/common';
import { Component } from '@angular/core';
import {
  ReactiveFormsModule,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';

import {
  CurrentExchangeRateResponse,
  DailyExchangeRateEntry,
  DailyExchangeRateResponse,
} from './models/exchange-rate.model';
import { ExchangeRateService } from './services/exchange-rate.service';

interface HistoryItem extends DailyExchangeRateEntry {
  dateObj: Date;
  closeDiff: number | null;
  closeDiffPercent: number | null;
  trend: 'up' | 'down' | 'flat' | 'none';
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgClass, DatePipe, CurrencyPipe],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  readonly currencyForm = new FormGroup({
    currency: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.pattern(/^[A-Za-z]{3}$/),
      ],
    }),
  });

  loading = false;
  errorMessage: string | null = null;
  showHistory = false;

  currentRate: CurrentExchangeRateResponse | null = null;
  currentRateDate: Date | null = null;
  history: HistoryItem[] = [];

  constructor(private readonly exchangeRateService: ExchangeRateService) {}

  get currencyControl(): FormControl<string> {
    return this.currencyForm.controls.currency;
  }

  onSubmit(): void {
    if (this.currencyForm.invalid) {
      this.currencyForm.markAllAsTouched();
      return;
    }

    const code = this.currencyControl.value.trim().toUpperCase();

    if (!code) {
      return;
    }

    this.loading = true;
    this.showHistory = false;
    this.errorMessage = null;

    this.exchangeRateService.getCurrentExchangeRate(code).subscribe({
      next: (current) => {
        if (!current.success) {
          this.handleError(
            'Não encontramos essa moeda. Verifique o código e tente novamente.',
          );
          return;
        }

        this.exchangeRateService.getDailyExchangeRates(code).subscribe({
          next: (history) => {
            if (!history.success || !history.data?.length) {
              this.handleError(
                'Nenhum histórico disponível para essa moeda no momento.',
              );
              return;
            }

            this.applyRateData(current, history);
            this.loading = false;
          },
          error: () => {
            this.handleError(
              'Não foi possível recuperar o histórico agora. Tente novamente em instantes.',
            );
          },
        });
      },
      error: () => {
        this.handleError(
          'Não foi possível recuperar o câmbio agora. Tente novamente em instantes.',
        );
      },
    });
  }

  toggleHistory(): void {
    this.showHistory = !this.showHistory;
  }

  trackByHistoryDate(_: number, item: HistoryItem): string {
    return item.dateObj.toISOString();
  }

  private applyRateData(
    current: CurrentExchangeRateResponse,
    historyResponse: DailyExchangeRateResponse,
  ): void {
    this.currentRate = current;
    this.currentRateDate = current.lastUpdatedAt
      ? new Date(current.lastUpdatedAt)
      : null;

    const sortedHistory = [...(historyResponse.data ?? [])].sort(
      (a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime(),
    );

    const limitedHistory = sortedHistory.slice(0, 30);

    this.history = limitedHistory.map((entry, index, array) => {
      const next = array[index + 1] ?? null;
      const closeDiff = next != null ? entry.close - next.close : null;
      const closeDiffPercent =
        next != null && next.close !== 0
          ? ((entry.close - next.close) / next.close) * 100
          : null;

      let trend: HistoryItem['trend'] = 'none';
      if (closeDiff == null) {
        trend = 'none';
      } else if (closeDiff > 0) {
        trend = 'up';
      } else if (closeDiff < 0) {
        trend = 'down';
      } else {
        trend = 'flat';
      }

      return {
        ...entry,
        dateObj: new Date(entry.date),
        closeDiff,
        closeDiffPercent,
        trend,
      };
    });
    this.errorMessage = null;
  }

  private handleError(message: string): void {
    this.loading = false;
    this.errorMessage = message;
    this.currentRate = null;
    this.currentRateDate = null;
    this.history = [];
  }
}
