import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { AuthService } from '../../services/auth.service';
import { User } from '../../models/toy.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule
  ],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  registerForm: FormGroup;
  errorMessage = '';
  loading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService
  ) {
    this.registerForm = this.createRegisterForm();
  }

  createRegisterForm(): FormGroup {
    return this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      address: ['', Validators.required],
      username: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    });
  }

  register(): void {
    if (this.registerForm.valid) {
      if (this.registerForm.value.password !== this.registerForm.value.confirmPassword) {
        this.errorMessage = 'Lozinke se ne poklapaju';
        return;
      }

      this.loading = true;
      this.errorMessage = '';

      const { confirmPassword, ...userData } = this.registerForm.value;
      
      const user: User = {
        id: 0,
        ...userData,
        favoriteToyTypes: []
      };

      this.authService.register(user).subscribe({
        next: (success) => {
          this.loading = false;
          if (!success) {
            this.errorMessage = 'Korisničko ime već postoji';
          }
          //uspesna reg ce biti obradjena u servicu
        },
        error: (error) => {
          this.loading = false;
          this.errorMessage = 'Došlo je do greške pri registraciji';
          console.error('Registration error:', error);
        }
      });
    } else {
      this.errorMessage = 'Popunite sva obavezna polja ispravno';
    }
  }
}