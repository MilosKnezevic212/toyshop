// src/app/components/toy-detail/toy-detail.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { ToyService } from '../../services/toy.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { OrderService } from '../../services/order.service';
import { Toy } from '../../models/toy.model';
import { ToyCommentsComponent } from '../toy-comments/toy-comments.component';

@Component({
  selector: 'app-toy-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatChipsModule,
    MatProgressSpinner,
    ToyCommentsComponent
  ],
  templateUrl: './toy-detail.component.html',
  styleUrls: ['./toy-detail.component.css']
})
export class ToyDetailComponent implements OnInit {
  toy: Toy | null = null;
  loading = true;
  similarToys: Toy[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private toyService: ToyService,
    private cartService: CartService,
    public authService: AuthService,
    private snackBar: MatSnackBar,
    private orderService: OrderService,
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const toyId = params['id'];
      console.log('Route param ID:', toyId, 'Type:', typeof toyId);
      
      const id = Number(toyId);
      console.log('Converted ID:', id);
      
      if (isNaN(id)) {
        console.error('Invalid toy ID:', toyId);
        this.snackBar.open('Nevalidan ID igračke', 'Zatvori', { duration: 3000 });
        this.router.navigate(['/toys']);
        return;
      }
      
      this.loadToyDetails(id);
    });
  }

  loadToyDetails(toyId: number): void {
    this.loading = true;
    this.toyService.getToyById(toyId).subscribe({
      next: (toy) => {
        this.toy = toy;
        this.loading = false;
        this.loadSimilarToys(toy);
      },
      error: (error) => {
        console.error('Error loading toy details:', error);
        this.loading = false;
        this.snackBar.open('Greška pri učitavanju igračke', 'Zatvori', { duration: 3000 });
        this.router.navigate(['/toys']);
      }
    });
  }

  loadSimilarToys(toy: Toy): void {
    this.toyService.getAllToys().subscribe(toys => {
      this.similarToys = toys
        .filter(t => t.id !== toy.id && t.type.id === toy.type.id)
        .slice(0, 4);
    });
  }

  addToCart(): void {
    if (this.toy) {
      this.cartService.addToCart(this.toy);
      this.snackBar.open(`Igračka "${this.toy.name}" je dodata u korpu!`, 'Zatvori', { 
        duration: 3000,
        panelClass: ['success-snackbar']
      });
    }
  }

  onCommentAdded(): void {
    if (this.toy) {
      this.toyService.getToyById(this.toy.id).subscribe(toy => {
        this.toy = toy;
      });
    }
  }

  getStarRating(rating: number): string {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5 ? 1 : 0;
    const emptyStars = 5 - fullStars - halfStar;
    return '★'.repeat(fullStars) + '½'.repeat(halfStar) + '☆'.repeat(emptyStars);
  }

  onImageError(event: any): void {
    if (this.toy) {
      const colors = ['4CAF50', '2196F3', 'FF9800', '9C27B0', 'F44336'];
      const color = colors[this.toy.id % colors.length];
      event.target.src = `https://via.placeholder.com/600x400/${color}/FFFFFF?text=${encodeURIComponent(this.toy.name)}`;
    }
  }

  goBack(): void {
    this.router.navigate(['/toys']);
  }
}