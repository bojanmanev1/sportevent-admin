import { Injectable, inject } from '@angular/core';
import { Functions, httpsCallable } from '@angular/fire/functions';

export interface AnalyticsResponse {
  activeNow: number;
  users1Day: number;
  users7Days: number;
  users30Days: number;
  pageViews30Days: number;
  totalUsers: number;
  totalPageViews: number;
  avgEngagementSeconds: number;
  engagedSessionsPerUser: number;
  dailyVisitors: { date: string; users: number; views: number }[];
  topCountries: { name: string; users: number }[];
  topPages: { name: string; path: string; views: number }[];
  trafficSources: { name: string; users: number }[];
  devices: { name: string; users: number }[];
}

@Injectable({
  providedIn: 'root'
})
export class AnalyticsService {
  private functions = inject(Functions);
  private getAnalyticsCallable = httpsCallable<Record<string, never>, AnalyticsResponse>(
    this.functions,
    'getAnalytics'
  );

  async getAnalytics(): Promise<AnalyticsResponse> {
    const result = await this.getAnalyticsCallable({});
    return result.data;
  }
}
