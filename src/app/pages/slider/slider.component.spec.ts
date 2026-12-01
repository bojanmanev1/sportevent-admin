import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { SliderAdminComponent } from './slider.component';
import { SliderAdminService } from '../../services/slider.service';
import { TournamentService } from '../../services/tournament.service';

describe('SliderAdminComponent', () => {
  let component: SliderAdminComponent;
  let fixture: ComponentFixture<SliderAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SliderAdminComponent],
      providers: [
        provideRouter([]),
        { provide: SliderAdminService, useValue: { getSlides: () => of([]) } },
        { provide: TournamentService, useValue: { list: () => of([]) } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SliderAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
