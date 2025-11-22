// src/app/app.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, NavigationEnd, Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { filter } from 'rxjs/operators';
import { CartService } from './services/cart.service';
import { AuthService } from './services/auth.service';
import { ToyService } from './services/toy.service';
import { CartItem } from './models/toy.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'Toy Shop';
  cartItemCount = 0;

  constructor(
    public authService: AuthService,
    private cartService: CartService,
    private toyService: ToyService,
    private router: Router
  ) {
    // prati promene u korpi
    this.cartService.cart$.subscribe((cart: CartItem[]) => {
      this.cartItemCount = cart.reduce((total: number, item: CartItem) => total + item.quantity, 0);
    });

  }
}