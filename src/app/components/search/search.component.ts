import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { ToyService } from '../../services/toy.service';
import { CartService } from '../../services/cart.service';
import { Toy, ToyType, AgeGroup, Review } from '../../models/toy.model';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    RouterModule
  ],
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.css']
})
export class SearchComponent implements OnInit {
  searchForm: FormGroup;
  toys: Toy[] = [];
  toyTypes: ToyType[] = [];
  ageGroups: AgeGroup[] = [];
  loading = false;

  constructor(
    private fb: FormBuilder,
    private toyService: ToyService,
    private cartService: CartService
  ) {
    this.searchForm = this.createSearchForm();
  }

  ngOnInit(): void {
    this.loadToyTypes();
    this.loadAgeGroups();
  }

  createSearchForm(): FormGroup {
    return this.fb.group({
      name: [''],
      description: [''],
      type: [''],
      ageGroup: [''],
      targetGroup: [''],
      minPrice: [''],
      maxPrice: ['']
    });
  }

  loadToyTypes(): void {
    this.toyService.getToyTypes().subscribe(types => {
      this.toyTypes = types;
    });
  }

  loadAgeGroups(): void {
    this.toyService.getAgeGroups().subscribe(groups => {
      this.ageGroups = groups;
    });
  }

  search(): void {
    this.loading = true;
    const criteria = this.searchForm.value;

    this.toyService.searchToys(criteria).subscribe({
      next: (toys) => {
        this.toys = toys;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error searching toys:', error);
        this.loading = false;
      }
    });
  }

  resetForm(): void {
    this.searchForm.reset();
    this.toys = [];
  }

  addToCart(toy: Toy): void {
    this.cartService.addToCart(toy);
  }

  getAverageRating(reviews: Review[]): number {
    if (!reviews || reviews.length === 0) return 0;
    const sum = reviews.reduce((total, review) => total + review.rating, 0);
    return sum / reviews.length;
  }
getStarIcon(rating: number, star: number): string {
  if (rating >= star) {
    return 'star';
  } else if (rating >= star - 0.5) {
    return 'star_half';
  } else {
    return 'star_border';
  }
}
  getStarRating(rating: number): string {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5 ? 1 : 0;
    const emptyStars = 5 - fullStars - halfStar;
    
    return '★'.repeat(fullStars) + '½'.repeat(halfStar) + '☆'.repeat(emptyStars);
  }

onImageError(event: any, toy: Toy): void {
  const colors = ['4CAF50', '2196F3', 'FF9800', '9C27B0', 'F44336'];
  const color = colors[toy.id % colors.length];
  event.target.src = `https://via.placeholder.com/400x300/${color}/FFFFFF?text=${encodeURIComponent(toy.name)}`;
}
}