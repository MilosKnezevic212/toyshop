import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { Router } from '@angular/router';
import { User } from '../models/toy.model';
import { OrderService } from './order.service'; 

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  private users: User[] = [
    {
      id: 1,
      firstName: 'Marko',
      lastName: 'Marković',
      email: 'marko@example.com',
      phone: '0611234567',
      address: 'Beograd, Srbija',
      favoriteToyTypes: [1, 2],
      username: 'marko',
      password: 'marko123'
    }
  ];

  constructor(private router: Router, private orderService: OrderService) {
    
    //provera local storage
    this.loadUserFromStorage();
    
  }

  private loadUserFromStorage(): void {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        this.currentUserSubject.next(user);
        //ucitaj poeudz za korisnika iz locala
        this.orderService.loadUserOrders(user.id);
      } catch (error) {
        console.error('Error parsing stored user:', error);
        localStorage.removeItem('currentUser');
      }
    }
  }

  login(username: string, password: string): Observable<boolean> {
    console.log('Login attempt:', username);
    
    const user = this.users.find(u => 
      u.username.toLowerCase() === username.toLowerCase() && 
      u.password === password
    );

    if (user) {
      console.log('Login successful:', user.firstName);
      this.currentUserSubject.next(user);
      localStorage.setItem('currentUser', JSON.stringify(user));
      
      //ucita korisnike za trenutnog usera
      this.orderService.loadUserOrders(user.id);
      
      this.router.navigate(['/toys']);
      return of(true);
    } else {
      console.log('Login failed - user not found or wrong password');
      return of(false);
    }
  }

  register(user: User): Observable<boolean> {
    console.log('Register attempt:', user.username);
    
    const existingUser = this.users.find(u => u.username.toLowerCase() === user.username.toLowerCase());
    if (existingUser) {
      console.log('Registration failed - username exists');
      return of(false);
    }

    user.id = this.users.length + 1;
    this.users.push(user);
    
    console.log('Registration successful:', user.firstName);
    console.log('Total users:', this.users.length);
    
    this.currentUserSubject.next(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
    
    //prazne porudz za novog usera
    this.orderService.loadUserOrders(user.id);
    
    this.router.navigate(['/toys']);
    
    return of(true);
  }

  logout(): void {
    console.log('Logout');
    this.currentUserSubject.next(null);
    localStorage.removeItem('currentUser');
    
    //ocisti porudz za logout
    this.orderService.clearOrders();
    
    this.router.navigate(['/login']);
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  updateUserProfile(updatedUser: User): Observable<boolean> {
    const index = this.users.findIndex(u => u.id === updatedUser.id);
    if (index !== -1) {
      this.users[index] = updatedUser;
      this.currentUserSubject.next(updatedUser);
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      return of(true);
    }
    return of(false);
  }

  isLoggedIn(): boolean {
    return this.currentUserSubject.value !== null;
  }

}