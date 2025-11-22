// src/app/components/profile/profile.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ToyService } from '../../services/toy.service';
import { AuthService } from '../../services/auth.service';
import { OrderService } from '../../services/order.service';
import { User, Order, Toy, ToyType } from '../../models/toy.model';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-profile',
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
    MatSelectModule,
    MatSnackBarModule,
    MatTooltip
  ],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  profileForm: FormGroup;
  user: User | null = null;
  orders: Order[] = []; 
  toyTypes: ToyType[] = [];
  isEditing = false;
  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private orderService: OrderService,
    private toyService: ToyService,
    private snackBar: MatSnackBar
  ) {
    this.profileForm = this.createProfileForm();
  }

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.user = user;
      if (user) {
        this.profileForm.patchValue(user);
      }
    });

   //ucitava orders
    this.orderService.orders$.subscribe(orders => {
      this.orders = orders;
    });
    
    this.loadToyTypes();
  }

  createProfileForm(): FormGroup {
    return this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      address: ['', Validators.required],
      username: ['', Validators.required],
      favoriteToyTypes: [[]]
    });
  }

  loadToyTypes(): void {
    this.toyService.getToyTypes().subscribe(types => {
      this.toyTypes = types;
    });
  }

   toggleEditMode(): void {
    this.isEditing = !this.isEditing;
    if (this.isEditing && this.user) {
      this.profileForm.patchValue(this.user);
    }
  }

  cancelEdit(): void {
    this.isEditing = false;
    if (this.user) {
      this.profileForm.patchValue(this.user);
    }
  }

  updateProfile(): void {
    if (this.profileForm.valid && this.user) {
      const updatedUser: User = {
        ...this.user,
        ...this.profileForm.value
      };

      this.authService.updateUserProfile(updatedUser).subscribe(success => {
        if (success) {
          this.snackBar.open('Profil je uspešno ažuriran!', 'Zatvori', { 
            duration: 3000,
            panelClass: ['success-snackbar']
          });
          this.isEditing = false;
        }
      });
    }
  }

  updateOrderStatus(orderId: number, itemId: number, status: 'rezervisano' | 'pristiglo' | 'otkazano'): void {
    if (!this.user) return;
    
    this.orderService.updateOrderStatus(orderId, itemId, status, this.user.id);
    
    if (status === 'pristiglo') {
      this.snackBar.open('Status je ažuriran. Sada možete ostaviti komentar za ovu igračku!', 'Zatvori', { duration: 4000 });
    }
  }

  onImageError(event: any, toy: Toy): void {
    const colors = ['4CAF50', '2196F3', 'FF9800', '9C27B0', 'F44336'];
    const color = colors[toy.id % colors.length];
    event.target.src = `https://via.placeholder.com/60x60/${color}/FFFFFF?text=${encodeURIComponent(toy.name.substring(0, 10))}`;
  }

  //provera da li je vec kom
  hasUserCommented(toyId: number): boolean {
    return this.toyService.hasUserCommented(toyId);
  }

//provera da li je vec ocenjeno
  getUserRating(toy: Toy): number {
    if (!this.user || !toy.ratings) return 0;
    
    const userRating = toy.ratings.find(r => r.userId === this.user!.id);
    return userRating ? userRating.rating : 0;
  }

  //menjanje teksta na dugmetu
  getRatingButtonText(toy: Toy): string {
    if (this.hasUserCommented(toy.id)) {
      return 'Već ste ocenili';
    } else if (toy.status === 'pristiglo') {
      return 'Ocenite igračku';
    } else {
      return 'Ocenite kada pristigne';
    }
  }
}