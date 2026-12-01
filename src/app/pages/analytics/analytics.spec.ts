import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Analytics } from './analytics';
import { AnalyticsService } from '../../services/analytics';

describe('Analytics', () => {
  let component: Analytics;
  let fixture: ComponentFixture<Analytics>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Analytics],
      providers: [
        provideRouter([]),
        {
          provide: AnalyticsService,
          useValue: {
            getAnalytics: async () => ({
              activeNow: 0,
              users1Day: 0,
              users7Days: 0,
              users30Days: 0,
              pageViews30Days: 0,
              totalUsers: 0,
              totalPageViews: 0,
              avgEngagementSeconds: 0,
              engagedSessionsPerUser: 0,
              dailyVisitors: [],
              topCountries: [],
              topPages: [],
              trafficSources: [],
              devices: []
            })
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Analytics);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
