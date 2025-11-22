import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { CartItem, Toy } from '../models/toy.model';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cart: CartItem[] = [];
  private cartSubject = new BehaviorSubject<CartItem[]>([]);

  constructor() {
    //korpa iz local storage
    this.loadCartFromStorage();
  }

  //promene u korpi
  get cart$(): Observable<CartItem[]> {
    return this.cartSubject.asObservable();
  }

  addToCart(toy: Toy): void {
    const existingItem = this.cart.find(item => item.toy.id === toy.id);
    
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      this.cart.push({ toy, quantity: 1 });
    }
    
    this.saveCartToStorage();
    this.cartSubject.next([...this.cart]);
  }

  removeFromCart(toyId: number): void {
    this.cart = this.cart.filter(item => item.toy.id !== toyId);
    this.saveCartToStorage();
    this.cartSubject.next([...this.cart]);
  }

  updateQuantity(toyId: number, quantity: number): void {
    const item = this.cart.find(item => item.toy.id === toyId);
    if (item) {
      if (quantity <= 0) {
        this.removeFromCart(toyId);
      } else {
        item.quantity = quantity;
        this.saveCartToStorage();
        this.cartSubject.next([...this.cart]);
      }
    }
  }

  clearCart(): void {
    this.cart = [];
    this.saveCartToStorage();
    this.cartSubject.next([]);
  }

  getCartItems(): CartItem[] {
    return [...this.cart];
  }

  getTotalPrice(): number {
    return this.cart.reduce((total: number, item: CartItem) => {
      return total + (item.toy.price * item.quantity);
    }, 0);
  }

  getTotalItems(): number {
    return this.cart.reduce((total: number, item: CartItem) => {
      return total + item.quantity;
    }, 0);
  }

  private saveCartToStorage(): void {
    localStorage.setItem('shoppingCart', JSON.stringify(this.cart));
  }

  private loadCartFromStorage(): void {
    const savedCart = localStorage.getItem('shoppingCart');
    if (savedCart) {
      try {
        this.cart = JSON.parse(savedCart);
        this.cartSubject.next([...this.cart]);
      } catch (error) {
        console.error('Error loading cart from storage:', error);
        this.cart = [];
      }
    }
  }
}