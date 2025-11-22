import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm: FormGroup;
  errorMessage = '';
  loading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService
  ) {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  login(): void {
    if (this.loginForm.valid) {
      this.loading = true;
      this.errorMessage = '';
      const { username, password } = this.loginForm.value;     
      this.authService.login(username, password).subscribe({
        next: (success) => {
          this.loading = false;
          if (!success) {
            this.errorMessage = 'Pogrešno korisničko ime ili lozinka';
            console.log('Login failed in component');
          } else {
            console.log('Login successful in component');
           //navigacija u servicu
          }
        },
        error: (error) => {
          this.loading = false;
          this.errorMessage = 'Došlo je do greške pri prijavi';
          console.error('Login error:', error);
        }
      });
    } else {
      this.errorMessage = 'Popunite sva obavezna polja';
    }
  }
}