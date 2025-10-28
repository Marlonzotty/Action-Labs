import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import {
  CurrentExchangeRateResponse,
  DailyExchangeRateResponse,
} from '../models/exchange-rate.model';

@Injectable({
  providedIn: 'root',
})
export class ExchangeRateService {
  private readonly baseUrl =
    'https://api-brl-exchange.actionlabs.com.br/api/1.0/open';
  private readonly apiKey = 'RVZG0GHEV2KORLNA';
  private readonly targetSymbol = 'BRL';

  constructor(private readonly http: HttpClient) {}

  getCurrentExchangeRate(
    currencyCode: string,
  ): Observable<CurrentExchangeRateResponse> {
    const params = this.buildParams(currencyCode);
    return this.http.get<CurrentExchangeRateResponse>(
      `${this.baseUrl}/currentExchangeRate`,
      { params },
    );
  }

  getDailyExchangeRates(
    currencyCode: string,
  ): Observable<DailyExchangeRateResponse> {
    const params = this.buildParams(currencyCode);
    return this.http.get<DailyExchangeRateResponse>(
      `${this.baseUrl}/dailyExchangeRate`,
      { params },
    );
  }

  private buildParams(currencyCode: string): HttpParams {
    const normalizedCode = currencyCode.trim().toUpperCase();

    return new HttpParams()
      .set('apiKey', this.apiKey)
      .set('from_symbol', normalizedCode)
      .set('to_symbol', this.targetSymbol);
  }
}
