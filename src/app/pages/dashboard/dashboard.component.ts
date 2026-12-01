import { Component } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TournamentService, Tournament } from '../../services/tournament.service';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog } from '@angular/material/dialog';
import { TournamentFormDialogComponent } from '../tournament-form-dialog/tournament-form-dialog.component';
import { Observable, firstValueFrom } from 'rxjs';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { Auth, signOut } from '@angular/fire/auth';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
imports: [
  RouterModule,
  CommonModule,
  FormsModule,            
  MatTableModule,
  MatCardModule,
  MatButtonModule,
  MatIconModule,
  MatTooltipModule,
  MatSnackBarModule,
  MatFormFieldModule,     
  MatInputModule,          
  MatSelectModule         
],
providers: [DatePipe],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent {
  tournaments$: Observable<Tournament[]>;
  displayedColumns = ['name', 'sport', 'discipline', 'location', 'registration', 'actions'];

  filterSport: string = '';
  filterName: string = '';
  private allTournaments: Tournament[] = [];
  filteredList: Tournament[] = [];

  // provide the sports list (reuse same array you have)
  sports = [
    'Animal Sports','Athletics','Badminton','Basketball','Billiard','Board Sports','Bowling','Mountain Sports',
    'Combat Sports','Cycling','ESports','Football','Gymnastics','Handball','Ice Sports','Padel',
    'Parasports','Racing','Rugby','Tennis','Teqball','Triathlon','Volleyball','Water Sports','Weapons', 'Ping Pong'
  ];

  constructor(
    private svc: TournamentService,
    private dialog: MatDialog,
    private snack: MatSnackBar,
    private auth: Auth,
    private router: Router
  ) {
    this.tournaments$ = this.svc.list();

    this.tournaments$
      .pipe(takeUntilDestroyed())
      .subscribe(list => {
        this.allTournaments = list;
        this.applyFilter();
      });
  }

  applyFilter() {
    const nameQuery = this.filterName.trim().toLowerCase();
    this.filteredList = this.allTournaments.filter(item => {
      const matchSport =
        !this.filterSport || item.sport === this.filterSport;

      const matchName =
        !nameQuery ||
        (item.name || '').toLowerCase().includes(nameQuery);

      return matchSport && matchName;
    });
  }

async logout() {
  await signOut(this.auth);
  this.router.navigate(['/login']);
}
getRegistrationStatus(el: Tournament): string {
    const rawReg = el.registration;
    
    if (!rawReg) {
      return 'Not open yet';
    }

    let regDate: Date;
    if (typeof (rawReg as any).toDate === 'function') {
      regDate = (rawReg as any).toDate();
    } else {
      regDate = new Date(rawReg);
    }

    if (isNaN(regDate.getTime())) {
      return 'Not open yet';
    }

    // Force date evaluation to 23:59:59.999 of that calendar day
    const endOfDeadlineDay = new Date(regDate);
    endOfDeadlineDay.setHours(23, 59, 59, 999);

    const now = new Date();
    const timeDifferenceMs = endOfDeadlineDay.getTime() - now.getTime();
    
    // Use Math.floor or Math.ceil based on your preference; 
    // Math.max(0, ...) ensures it doesn't drop to negative hours mid-day
    const hoursRemaining = Math.ceil(timeDifferenceMs / (1000 * 60 * 60));

    if (hoursRemaining <= 0) {
      return 'Closed';
    }

    if (hoursRemaining <= 48) {
      return `Open (${hoursRemaining}h remaining)`;
    }

    return 'Open';
  }

  async openCreate() {
    const ref = this.dialog.open(TournamentFormDialogComponent, {
      data: { mode: 'create', sports: this.sports },
      width: '520px'
    });

    const result = await firstValueFrom(ref.afterClosed());
    if (result) {
      try {
        await this.svc.create(result);
        this.snack.open('Tournament created', 'OK', { duration: 2000 });
      } catch (err) {
        console.error(err);
        this.snack.open('Create failed', 'OK', { duration: 3000 });
      }
    }
  }

  async openEdit(item: Tournament) {
    const ref = this.dialog.open(TournamentFormDialogComponent, {
      data: { mode: 'edit', tournament: item, sports: this.sports },
      width: '520px'
    });

    const result = await firstValueFrom(ref.afterClosed());
    if (result) {
      try {
        await this.svc.update(item.id as string, result);
        this.snack.open('Tournament updated', 'OK', { duration: 2000 });
      } catch (err) {
        console.error(err);
        this.snack.open('Update failed', 'OK', { duration: 3000 });
      }
    }
  }

  async delete(item: Tournament) {
    if (!confirm(`Delete tournament "${item.name}"?`)) return;
    try {
      await this.svc.delete(item.id as string);
      this.snack.open('Tournament deleted', 'OK', { duration: 2000 });
    } catch (err) {
      console.error(err);
      this.snack.open('Delete failed', 'OK', { duration: 3000 });
    }
  }
}
