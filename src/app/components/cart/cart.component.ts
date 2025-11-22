// src/app/components/cart/cart.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';

import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { OrderService } from '../../services/order.service';
import { CartItem, Toy } from '../../models/toy.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatDividerModule,
    MatTooltipModule
  ],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css']
})
export class CartComponent implements OnInit {
  cartItems: CartItem[] = [];
  displayedColumns: string[] = ['toy', 'price', 'quantity', 'total', 'actions'];

  constructor(
    private cartService: CartService,
    public authService: AuthService,
    private orderService: OrderService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.cartService.cart$.subscribe(items => {
      this.cartItems = items;
    });
  }

  removeFromCart(toyId: number): void {
    this.cartService.removeFromCart(toyId);
    this.snackBar.open('Igračka je uklonjena iz korpe!', 'Zatvori', { duration: 3000 });
  }

  increaseQuantity(toyId: number): void {
    const item = this.cartItems.find(item => item.toy.id === toyId);
    if (item) {
      this.cartService.updateQuantity(toyId, item.quantity + 1);
    }
  }

  decreaseQuantity(toyId: number): void {
    const item = this.cartItems.find(item => item.toy.id === toyId);
    if (item && item.quantity > 1) {
      this.cartService.updateQuantity(toyId, item.quantity - 1);
    } else if (item && item.quantity === 1) {
      this.removeFromCart(toyId);
    }
  }

  getTotalPrice(): number {
    return this.cartService.getTotalPrice();
  }

  getTotalQuantity(): number {
    return this.cartItems.reduce((total, item) => total + item.quantity, 0);
  }

  clearCart(): void {
    this.cartService.clearCart();
    this.snackBar.open('Korpa je ispražnjena!', 'Zatvori', { duration: 3000 });
  }

  checkout(): void {
    if (this.cartItems.length === 0) {
      this.snackBar.open('Korpa je prazna!', 'Zatvori', { duration: 3000 });
      return;
    }

    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      this.snackBar.open('Morate biti prijavljeni!', 'Zatvori', { duration: 3000 });
      return;
    }

    //kreiraj porudzbinu
    const order = this.orderService.createOrder(this.cartItems, currentUser.id);
    
    this.snackBar.open(`Porudžbina #${order.id} je uspešno kreirana! Sada možete pratiti status u profilu.`, 'Zatvori', { 
      duration: 5000,
      panelClass: ['success-snackbar']
    });
    
    this.cartService.clearCart();
  
  }

  onImageError(event: any, toy: Toy): void {
    const colors = ['4CAF50', '2196F3', 'FF9800', '9C27B0', 'F44336'];
    const color = colors[toy.id % colors.length];
    event.target.src = `https://via.placeholder.com/60x60/${color}/FFFFFF?text=${encodeURIComponent(toy.name.substring(0, 10))}`;
  }
}