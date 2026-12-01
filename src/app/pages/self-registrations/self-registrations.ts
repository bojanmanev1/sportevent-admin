import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Firestore, collectionData, collection, doc, updateDoc, addDoc, serverTimestamp } from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { RouterLink } from '@angular/router';

export interface SelfRegistration {
  id: string;
  name: string;
  sport: string;
  discipline?: string;
  startDate?: any; 
  location: string;
  registration?: any;
  fee?: any;
  website?: string;
  description?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: any;
}


@Component({
  selector: 'app-self-registrations',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
    MatTooltipModule,
    MatSnackBarModule,
    RouterLink
  ],
  templateUrl: './self-registrations.html',
  styleUrls: ['./self-registrations.scss']
})
export class SelfRegistrations implements OnInit {

  displayedColumns = [
    'name',
    'sport',
    'discipline',
    'startDate',
    'location',
    'registration',
    'fee',
    'website',
    'status',
    'actions'
  ];
  registrations$!: Observable<SelfRegistration[]>;
  processingIds = new Set<string>();

  constructor(private firestore: Firestore, private snack: MatSnackBar) {}

  ngOnInit(): void {
    const ref = collection(this.firestore, 'selfregistrations');
    this.registrations$ = collectionData(ref, { idField: 'id' }) as Observable<SelfRegistration[]>;
  }

  toDate(v: any): Date | null {
    if (!v) return null;
    if (v instanceof Date) return v;
    if (typeof v?.toDate === 'function') return v.toDate();
    const d = new Date(v);
    return isNaN(d.getTime()) ? null : d;
  }

  safeWebsiteUrl(url?: string): string | null {
    const trimmed = url?.trim();
    if (!trimmed) return null;
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
      const parsed = new URL(candidate);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.toString() : null;
    } catch {
      return null;
    }
  }

  isProcessing(id: string): boolean {
    return this.processingIds.has(id);
  }

  async approve(el: SelfRegistration) {
    if (this.processingIds.has(el.id) || el.status !== 'pending') return;
    this.processingIds.add(el.id);

    try {
      const tournamentsRef = collection(this.firestore, 'tournaments');

      const newTournament = {
        name: el.name,
        sport: el.sport,
        discipline: el.discipline ?? '',
        startDate: el.startDate ?? null,
        location: el.location,
        registration: el.registration ?? null,
        fee: el.fee ?? null,
        website: el.website ?? '',
        description: el.description ?? '',
        showInTopMenu: false,
        status: 'upcoming' as const,
        createdAt: new Date().toISOString()
      };

      await addDoc(tournamentsRef, newTournament);

      const reqRef = doc(this.firestore, 'selfregistrations', el.id);
      await updateDoc(reqRef, { status: 'approved', approvedAt: serverTimestamp() });
      this.snack.open('Tournament approved and published', 'OK', { duration: 2500 });
    } catch (err) {
      console.error(err);
      this.snack.open('Approval failed', 'OK', { duration: 3000 });
    } finally {
      this.processingIds.delete(el.id);
    }
  }

  async reject(el: SelfRegistration) {
    if (this.processingIds.has(el.id) || el.status !== 'pending') return;
    this.processingIds.add(el.id);

    try {
      const reqRef = doc(this.firestore, 'selfregistrations', el.id);
      await updateDoc(reqRef, { status: 'rejected', rejectedAt: serverTimestamp() });
      this.snack.open('Registration rejected', 'OK', { duration: 2500 });
    } catch (err) {
      console.error(err);
      this.snack.open('Reject failed', 'OK', { duration: 3000 });
    } finally {
      this.processingIds.delete(el.id);
    }
  }

  view(el: SelfRegistration) {
    this.snack.open(el.description || 'No description', 'Close', { duration: 5000 });
  }
}
