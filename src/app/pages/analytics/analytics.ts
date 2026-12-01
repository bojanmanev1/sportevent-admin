import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AnalyticsService } from '../../services/analytics';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  Title,
  CategoryScale,
  Legend,
  Tooltip,
  ChartConfiguration,
  ChartOptions
} from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  Title,
  CategoryScale,
  Legend,
  Tooltip
);

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    BaseChartDirective
  ],
  templateUrl: './analytics.html',
  styleUrls: ['./analytics.scss']
})
export class Analytics implements OnInit {
  loading = true;
  error = '';

  stats = {
    activeNow: 0,
    users1Day: 0,
    users7Days: 0,
    users30Days: 0,
    pageViews30Days: 0,
    totalUsers: 0,
    totalPageViews: 0,
    avgEngagementSeconds: 0,
    engagedSessionsPerUser: 0
  };

  lineChartData: ChartConfiguration<'line'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Visitors',
        fill: false,
        tension: 0.3
      },
      {
        data: [],
        label: 'Page Views',
        fill: false,
        tension: 0.3
      }
    ]
  };

  lineChartOptions: ChartOptions<'line'> = {
    responsive: true
  };

  countries: { name: string; users: number }[] = [];
  pages: { name: string; path: string; views: number }[] = [];
  trafficSources: { name: string; users: number }[] = [];
  devices: { name: string; users: number }[] = [];

  constructor(private analyticsService: AnalyticsService) {}

  async ngOnInit() {
    await this.loadAnalytics();
  }

  async loadAnalytics() {
    this.loading = true;
    this.error = '';

    try {
      const data = await this.analyticsService.getAnalytics();

      this.stats = {
        activeNow: data.activeNow ?? 0,
        users1Day: data.users1Day ?? 0,
        users7Days: data.users7Days ?? 0,
        users30Days: data.users30Days ?? 0,
        pageViews30Days: data.pageViews30Days ?? 0,
        totalUsers: data.totalUsers ?? 0,
        totalPageViews: data.totalPageViews ?? 0,
        avgEngagementSeconds: data.avgEngagementSeconds ?? 0,
        engagedSessionsPerUser: data.engagedSessionsPerUser ?? 0
      };

      const daily = data.dailyVisitors ?? [];
      this.lineChartData = {
        labels: daily.map(d => d.date),
        datasets: [
          {
            data: daily.map(d => d.users),
            label: 'Visitors',
            fill: false,
            tension: 0.3
          },
          {
            data: daily.map(d => d.views ?? 0),
            label: 'Page Views',
            fill: false,
            tension: 0.3
          }
        ]
      };

      this.countries = data.topCountries ?? [];
      this.pages = data.topPages ?? [];
      this.trafficSources = data.trafficSources ?? [];
      this.devices = data.devices ?? [];
    } catch (err: any) {
      console.error('FUNCTION ERROR:', err);
      this.error =
        err?.message ||
        'Failed to load analytics data. Make sure the getAnalytics Cloud Function is deployed.';
    } finally {
      this.loading = false;
    }
  }

  formatDuration(totalSeconds: number): string {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  }
}
