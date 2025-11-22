import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, NavigationEnd, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Subscription, filter } from 'rxjs';

import { ToyService } from '../../services/toy.service';
import { CartService } from '../../services/cart.service';
import { Toy, Review } from '../../models/toy.model';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-toy-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './toy-list.component.html',
  styleUrls: ['./toy-list.component.css']
})
export class ToyListComponent implements OnInit {
  toys: Toy[] = [];
  filteredToys: Toy[] = [];
  loading = true;
  searchTerm = '';
  constructor(
    private toyService: ToyService,
    private cartService: CartService,
    private snackBar: MatSnackBar,
  ) {
    
  }

  ngOnInit(): void {
    this.loadToys();
  }


  loadToys(): void {
    this.loading = true;
    this.toyService.getAllToys().subscribe({
      next: (toys) => {
        this.toys = toys;
        this.filteredToys = toys;
        this.loading = false;
       
        console.log('Toys loaded:', toys.length);
      },
      error: (error) => {
        console.error('Error loading toys:', error);
        this.loading = false;
        this.snackBar.open('Greška pri učitavanju igračaka', 'Zatvori', { duration: 3000 });
      }
    });
  }
  searchToys(): void {
    if (!this.searchTerm.trim()) {
      this.filteredToys = this.toys;
      return;
    }
  this.filteredToys = this.toys.filter(toy =>
      toy.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
      toy.description.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }

  addToCart(toy: Toy): void {
    this.cartService.addToCart(toy);
    this.snackBar.open(`Igračka "${toy.name}" je dodata u korpu!`, 'Zatvori', { 
      duration: 3000,
      panelClass: ['success-snackbar']
    });
  }

  getAverageRating(reviews: Review[]): number {
    if (!reviews || reviews.length === 0) return 0;
    const sum = reviews.reduce((total, review) => total + review.rating, 0);
    return sum / reviews.length;
  }

  getStarRating(rating: number): string {
    //zastita od nan
    if (!rating || rating <= 0 || isNaN(rating)) {
      return '☆☆☆☆☆'; // Prazne zvezdice ako nema ocene
    }
    
    //da ogranici 
    const safeRating = Math.max(0, Math.min(5, rating));
    
    const fullStars = Math.floor(safeRating);
    const halfStar = safeRating % 1 >= 0.5 ? 1 : 0;
    const emptyStars = 5 - fullStars - halfStar;
    
    return '★'.repeat(fullStars) + '½'.repeat(halfStar) + '☆'.repeat(emptyStars);
  }

  getRating(toy: Toy): number {
    return toy.rating && toy.rating > 0 ? toy.rating : 0;
  }

  onImageError(event: any, toy: Toy): void {
    event.target.src = this.getFallbackImage(toy);
  }

  private getFallbackImage(toy: Toy): string {
    const colors = ['4CAF50', '2196F3', 'FF9800', '9C27B0', 'F44336'];
    const color = colors[toy.id % colors.length];
    return `https://via.placeholder.com/400x300/${color}/FFFFFF?text=${encodeURIComponent(toy.name)}`;
  }
}