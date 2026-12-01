import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {
  email = '';
  password = '';
  loading = false;
  error = '';

  constructor(private auth: AuthService, private router: Router) {}

  async submit() {
    if (this.loading) return;
    const email = this.email.trim();
    if (!email || !this.password) {
      this.error = 'Please enter email and password.';
      return;
    }

    this.error = '';
    this.loading = true;
    try {
      await this.auth.login(email, this.password);
      await this.router.navigate(['/dashboard']);
    } catch (err: any) {
      this.error = err?.message || 'Login failed';
    } finally {
      this.loading = false;
    }
  }
}
