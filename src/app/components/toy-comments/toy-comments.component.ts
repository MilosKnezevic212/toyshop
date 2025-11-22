
import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDividerModule } from '@angular/material/divider';
import { Router } from '@angular/router';

import { Comment, Toy } from '../../models/toy.model';
import { ToyService } from '../../services/toy.service';
import { AuthService } from '../../services/auth.service';
import { OrderService } from '../../services/order.service';

@Component({
  selector: 'app-toy-comments',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDividerModule
  ],
  templateUrl: './toy-comments.component.html',
  styleUrls: ['./toy-comments.component.css']
})
export class ToyCommentsComponent implements OnInit {
  @Input() toyId!: number;
  @Input() toyStatus?: string;
  @Output() commentAdded = new EventEmitter<void>();
  
  comments: Comment[] = [];
  newComment: Partial<Comment> = {
    text: '',
    rating: 5
  };
  isLoggedIn = false;
  userHasCommented = false;
  canComment = false;
  actualToyStatus: string = 'rezervisano';

  constructor(
    private toyService: ToyService,
    private authService: AuthService,
    private orderService: OrderService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadComments();
    this.authService.currentUser$.subscribe(user => {
      this.isLoggedIn = !!user;
      if (user) {
        this.userHasCommented = this.toyService.hasUserCommented(this.toyId);
        this.checkActualToyStatus(user.id);
      }
    });
  }

  private checkActualToyStatus(userId: number): void {
    this.orderService.orders$.subscribe(orders => {
      let foundStatus: string = 'rezervisano'; 
      
      for (const order of orders) {
        if (order.userId === userId) {
          const item = order.items.find(item => item.toy.id === this.toyId);
          if (item && item.toy.status) {
            foundStatus = item.toy.status;
            break;
          }
        }
      }
      
      this.actualToyStatus = foundStatus;
      this.canComment = this.actualToyStatus === 'pristiglo';
    });
  }

  loadComments(): void {
    this.comments = this.toyService.getComments(this.toyId);
    this.comments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  addComment(): void {
    if (!this.isLoggedIn) {
      this.router.navigate(['/login']);
      return;
    }

    if (!this.canComment) {
      alert('Možete ostaviti komentar samo za pristigle igračke! Trenutni status: ' + this.actualToyStatus);
      return;
    }

    if (this.userHasCommented) {
      alert('Već ste ostavili komentar za ovu igračku!');
      return;
    }

    if (this.newComment.text) {
      const comment: Comment = {
        id: Date.now(),
        author: '',
        text: this.newComment.text,
        date: new Date(),
        rating: this.newComment.rating || 5
      };
      
      this.toyService.addComment(this.toyId, comment).subscribe({
        next: () => {
          this.loadComments();
          this.commentAdded.emit();
          this.resetForm();
          this.userHasCommented = true;
        },
        error: (error) => {
          console.error('Error adding comment:', error);
          alert(error.message || 'Greška pri dodavanju komentara');
        }
      });
    }
  }

  private resetForm(): void {
    this.newComment = {
      text: '',
      rating: 5
    };
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('sr-RS', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getStarRating(rating: number): string {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5 ? 1 : 0;
    const emptyStars = 5 - fullStars - halfStar;
    return '★'.repeat(fullStars) + '½'.repeat(halfStar) + '☆'.repeat(emptyStars);
  }

  navigateToLogin(): void {
    this.router.navigate(['/login']);
  }

  getCommentStatusMessage(): string {
    if (!this.isLoggedIn) {
      return 'Prijavite se da biste ostavili komentar';
    }
    
    if (!this.canComment) {
      return `Komentarisanje dostupno samo za pristigle igračke (trenutni status: ${this.actualToyStatus})`;
    }
    
    if (this.userHasCommented) {
      return 'Već ste ostavili komentar za ovu igračku';
    }
    
    return 'Ostavite vaš komentar';
  }

  getStatusClass(): string {
    if (!this.isLoggedIn) {
      return 'comment-status info';
    }
    
    if (!this.canComment) {
      return 'comment-status warning';
    }
    
    if (this.userHasCommented) {
      return 'comment-status success';
    }
    
    return 'comment-status info';
  }

  getStatusIcon(): string {
    if (!this.isLoggedIn) {
      return 'lock';
    }
    
    if (!this.canComment) {
      return 'warning';
    }
    
    if (this.userHasCommented) {
      return 'check_circle';
    }
    
    return 'info';
  }
}