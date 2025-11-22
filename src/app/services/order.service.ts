import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { CartItem, Order } from '../models/toy.model';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private ordersSubject = new BehaviorSubject<Order[]>([]);
  public orders$ = this.ordersSubject.asObservable();

  constructor() {
  }

  loadUserOrders(userId: number): void {
    const userOrdersKey = `userOrders_${userId}`;
    const storedOrders = localStorage.getItem(userOrdersKey);
    
    if (storedOrders) {
      try {
        const orders = JSON.parse(storedOrders);
        this.ordersSubject.next(orders);
      } catch (error) {
        console.error('Error parsing stored orders:', error);
        localStorage.removeItem(userOrdersKey);
        this.ordersSubject.next([]);
      }
    } else {
      this.ordersSubject.next([]);
    }
  }

  createOrder(cartItems: CartItem[], userId: number): Order {
    const order: Order = {
      id: Date.now(), 
      userId: userId,
      items: cartItems.map(item => ({
        ...item,
        toy: {
          ...item.toy,
          status: 'rezervisano'
        }
      })),
      totalPrice: cartItems.reduce((total, item) => total + (item.toy.price * item.quantity), 0),
      createdAt: new Date().toISOString(),
      status: 'aktivna'
    };

    const userOrdersKey = `userOrders_${userId}`;
    const currentOrders = this.ordersSubject.value;
    const updatedOrders = [...currentOrders, order];
    
    this.ordersSubject.next(updatedOrders);
    localStorage.setItem(userOrdersKey, JSON.stringify(updatedOrders));

    return order;
  }

  getOrders(): Observable<Order[]> {
    return this.orders$;
  }

  updateOrderStatus(orderId: number, itemId: number, status: 'rezervisano' | 'pristiglo' | 'otkazano', userId: number): void {
    const userOrdersKey = `userOrders_${userId}`;
    const orders = this.ordersSubject.value;
    const orderIndex = orders.findIndex(order => order.id === orderId);
    
    if (orderIndex !== -1) {
      const order = orders[orderIndex];
      const itemIndex = order.items.findIndex(item => item.toy.id === itemId);
      
      if (itemIndex !== -1) {
        order.items[itemIndex].toy.status = status;
        
        //proveri da li su sve igracke obradjene
        const allItemsProcessed = order.items.every(item => 
          item.toy.status === 'pristiglo' || item.toy.status === 'otkazano'
        );
        
        if (allItemsProcessed) {
          order.status = 'zavrsena';
        }
        
        this.ordersSubject.next([...orders]);
        localStorage.setItem(userOrdersKey, JSON.stringify(orders));
      }
    }
  }

  //ocisti za logout
  clearOrders(): void {
    this.ordersSubject.next([]);
  }
}