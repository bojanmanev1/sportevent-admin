import { Tournament, TournamentService } from './../../services/tournament.service';
import { SliderAdminService, SliderItem } from './../../services/slider.service';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-slider-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, MatButtonModule, MatSnackBarModule, RouterLink],
  templateUrl: './slider.component.html',
  styleUrls: ['./slider.component.scss']
})
export class SliderAdminComponent implements OnInit {
  private destroyRef = inject(DestroyRef);

  slides: SliderItem[] = [];
  tournaments: Tournament[] = [];
  form = {
    imageUrl: '',
    imagePath: '',
    order: 1,
    active: true,
    tournamentId: ''
  };

  editingId: string | null = null;
  private originalImagePath = '';
  loading = false;
  selectedFile: File | null = null;

  constructor(
    private sliderService: SliderAdminService,
    private tournamentService: TournamentService,
    private snack: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.sliderService
      .getSlides()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(items => {
        this.slides = items;
      });

    this.tournamentService
      .list()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(items => {
        this.tournaments = items;
      });
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    this.selectedFile = input.files?.[0] ?? null;
  }

  getTournamentName(tournamentId: string | null): string {
    if (!tournamentId) return 'None';
    return this.tournaments.find(t => t.id === tournamentId)?.name || tournamentId;
  }

  async save() {
    if (!this.editingId && !this.selectedFile) {
      this.snack.open('Please select an image', 'OK', { duration: 2500 });
      return;
    }

    this.loading = true;

    try {
      let imageUrl = this.form.imageUrl;
      let imagePath = this.form.imagePath;

      if (this.selectedFile) {
        const uploadResult = await this.sliderService.uploadImage(this.selectedFile);
        imageUrl = uploadResult.imageUrl;
        imagePath = uploadResult.imagePath;
      }

      const payload = {
        imageUrl,
        imagePath,
        order: this.form.order,
        active: this.form.active,
        tournamentId: this.form.tournamentId || null
      };

      if (this.editingId) {
        await this.sliderService.updateSlide(this.editingId, payload, this.originalImagePath);
        this.snack.open('Slide updated', 'OK', { duration: 2000 });
      } else {
        await this.sliderService.createSlide(payload);
        this.snack.open('Slide created', 'OK', { duration: 2000 });
      }

      this.resetForm();
    } catch (error) {
      console.error(error);
      this.snack.open('Error saving slide', 'OK', { duration: 3000 });
    } finally {
      this.loading = false;
    }
  }

  editSlide(item: SliderItem) {
    this.editingId = item.id ?? null;
    this.originalImagePath = item.imagePath ?? '';
    this.form = {
      imageUrl: item.imageUrl,
      imagePath: item.imagePath ?? '',
      order: item.order,
      active: item.active,
      tournamentId: item.tournamentId ?? ''
    };
    this.selectedFile = null;
  }

  async deleteSlide(item: SliderItem) {
    if (!item.id) return;

    const confirmed = confirm('Delete this slide?');
    if (!confirmed) return;

    try {
      await this.sliderService.deleteSlide(item.id, item.imagePath);
      this.snack.open('Slide deleted', 'OK', { duration: 2000 });

      if (this.editingId === item.id) {
        this.resetForm();
      }
    } catch (error) {
      console.error(error);
      this.snack.open('Error deleting slide', 'OK', { duration: 3000 });
    }
  }

  resetForm() {
    this.editingId = null;
    this.originalImagePath = '';
    this.selectedFile = null;
    this.form = {
      imageUrl: '',
      imagePath: '',
      order: 1,
      active: true,
      tournamentId: ''
    };
  }
}