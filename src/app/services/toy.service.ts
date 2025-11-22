import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError, BehaviorSubject } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators'; 
import { Toy, ToyType, AgeGroup, Rating, Comment } from '../models/toy.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class ToyService {
  private apiUrl = 'https://toy.pequla.com/api';
  private baseImageUrl = 'https://toy.pequla.com';
  private toys: Toy[] = [];
  private toysLoaded = false;
  private toysSubject = new BehaviorSubject<Toy[]>([]);

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) { }
  refreshToys(): Observable<Toy[]> {
    console.log('Refreshing toys data...');
    this.toysLoaded = false; 
    this.toys = [];
    return this.getAllToys(true);
  }

 getAllToys(forceRefresh = false): Observable<Toy[]> {
  if (forceRefresh || !this.toysLoaded || this.toys.length === 0) {
    console.log('Fetching toys from API...');
    return this.http.get<any[]>(`${this.apiUrl}/toy`).pipe(
      map((toys: any[]) => toys.map((toy: any) => this.transformToy(toy))),
      tap((toys: Toy[]) => {
        console.log('Toys transformed:', toys.length);
        this.toys = toys;
        this.toysLoaded = true;
        this.toysSubject.next(toys);
        this.loadCommentsFromLocalStorage();
      }),
      catchError((error: any) => {
        console.error('Error fetching toys:', error);
        this.toysLoaded = false;
        return throwError(() => error);
      })
    );
  }
  
  console.log('Returning cached toys:', this.toys.length);
  return of(this.toys);
}

  //pracenje promena u listi igracka
  get toys$(): Observable<Toy[]> {
    return this.toysSubject.asObservable();
  }

  getToyById(id: number | string): Observable<Toy> {
    const numericId = typeof id === 'string' ? Number(id) : id;
    
    if (isNaN(numericId)) {
      return throwError(() => new Error('Nevalidan ID igračke'));
    }
    
    // proveri kes
    const cachedToy = this.toys.find(t => t.id === numericId);
    if (cachedToy) {
      return of(cachedToy);
    }
    
    return this.http.get<any>(`${this.apiUrl}/toy/${numericId}`).pipe(
      map((toy: any) => {
        if (toy && toy.toyId) {
          return this.transformToy(toy);
        } else {
          throw new Error('Igračka nije pronađena u API-ju');
        }
      }),
      catchError((error: any) => {
        console.error('API error for toy ID', numericId, ':', error);
        return this.getAllToys().pipe(
          map((toys: Toy[]) => {
            const foundToy = toys.find(t => t.id === numericId);
            if (foundToy) {
              return foundToy;
            }
            throw new Error(`Igračka sa ID ${numericId} ne postoji`);
          })
        );
      })
    );
  }

  getToyTypes(): Observable<ToyType[]> {
    return this.http.get<ToyType[]>(`${this.apiUrl}/type`);
  }

  getAgeGroups(): Observable<AgeGroup[]> {
    return this.http.get<AgeGroup[]>(`${this.apiUrl}/age-group`);
  }

  searchToys(criteria: any): Observable<Toy[]> {
    return this.getAllToys().pipe(
      map((toys: Toy[]) => this.filterToys(toys, criteria))
    );
  }
  addComment(toyId: number, comment: Comment): Observable<Toy> {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      return throwError(() => new Error('Morate biti prijavljeni da biste ostavili komentar'));
    }

    const toy = this.toys.find(t => t.id === toyId);
    if (toy) {
      // ako ne postoje komentari napravvi
      if (!toy.comments) {
        toy.comments = [];
      }
      comment.userId = currentUser.id;
      comment.author = `${currentUser.firstName} ${currentUser.lastName}`;      
      toy.comments.push(comment);
      this.updateToyRatingFromComments(toy);
      this.saveCommentsToLocalStorage();
      this.toysSubject.next([...this.toys]);
      
      return of(toy);
    }
    return throwError(() => new Error('Igračka nije pronađena'));
  }

  getComments(toyId: number): Comment[] {
    const toy = this.toys.find(t => t.id === toyId);
    return toy?.comments || [];
  }

  // provera da li je vec komentarisao
  hasUserCommented(toyId: number): boolean {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return false;

    const toy = this.toys.find(t => t.id === toyId);
    if (!toy || !toy.comments) return false;

    return toy.comments.some(comment => comment.userId === currentUser.id);
  }

  loadCommentsFromLocalStorage(): void {
    const savedComments = localStorage.getItem('toyComments');
    if (savedComments) {
      const commentsData: {[key: number]: Comment[]} = JSON.parse(savedComments);
      
      Object.keys(commentsData).forEach(toyId => {
        const toy = this.toys.find(t => t.id === Number(toyId));
        if (toy) {
          toy.comments = commentsData[Number(toyId)];
          //update ratinga
          this.updateToyRatingFromComments(toy);
        }
      });
      
     //emituje novu listu
      this.toysSubject.next([...this.toys]);
    }
  }

  private updateToyRatingFromComments(toy: Toy): void {
    if (toy.comments && toy.comments.length > 0) {
      const totalRating = toy.comments.reduce((sum: number, comment: Comment) => sum + comment.rating, 0);
      toy.rating = Math.round((totalRating / toy.comments.length) * 10) / 10;
    }
  }

  private saveCommentsToLocalStorage(): void {
    const commentsData: {[key: number]: Comment[]} = {};
    
    this.toys.forEach(toy => {
      if (toy.comments && toy.comments.length > 0) {
        commentsData[toy.id] = toy.comments;
      }
    });
    
    localStorage.setItem('toyComments', JSON.stringify(commentsData));
  }

  private getCommentsFromStorage(toyId: number): Comment[] {
    const savedComments = localStorage.getItem('toyComments');
    if (savedComments) {
      const commentsData: {[key: number]: Comment[]} = JSON.parse(savedComments);
      return commentsData[toyId] || [];
    }
    return [];
  }

  private filterToys(toys: Toy[], criteria: any): Toy[] {
    return toys.filter(toy => {
      let matches = true;

      if (criteria.name && !toy.name.toLowerCase().includes(criteria.name.toLowerCase())) {
        matches = false;
      }

      if (criteria.description && !toy.description.toLowerCase().includes(criteria.description.toLowerCase())) {
        matches = false;
      }

      if (criteria.type && toy.type.id !== criteria.type) {
        matches = false;
      }

      if (criteria.ageGroup && toy.ageGroup.id !== criteria.ageGroup) {
        matches = false;
      }

      if (criteria.targetGroup && toy.targetGroup !== criteria.targetGroup) {
        matches = false;
      }

      if (criteria.minPrice && toy.price < criteria.minPrice) {
        matches = false;
      }

      if (criteria.maxPrice && toy.price > criteria.maxPrice) {
        matches = false;
      }

      return matches;
    });
  }

  private transformToy(apiToy: any): Toy {
    if (!apiToy) {
      throw new Error('API toy data is null or undefined');
    }

    let id: number;
    
    if (apiToy.toyId !== undefined && apiToy.toyId !== null) {
      id = typeof apiToy.toyId === 'string' ? Number(apiToy.toyId) : apiToy.toyId;
    } else {
      console.warn('No toyId found for toy, generating fallback ID');
      id = Date.now() + Math.floor(Math.random() * 1000);
    }

    if (isNaN(id)) {
      console.warn('Invalid toyId, generating fallback ID');
      id = Date.now() + Math.floor(Math.random() * 1000);
    }

    
    const savedComments = this.getCommentsFromStorage(id);

    //rating iz komentara
    let averageRating = 0;
    if (savedComments.length > 0) {
      const sum = savedComments.reduce((total: number, comment: Comment) => total + comment.rating, 0);
      averageRating = sum / savedComments.length;
    }

    return {
      id: id,
      name: apiToy.name || 'Nepoznata igračka',
      description: apiToy.description || 'Nema opisa',
      type: apiToy.type || { id: 0, name: 'Nepoznat', description: '' },
      ageGroup: apiToy.ageGroup || { id: 0, name: 'Nepoznat', description: '' },
      targetGroup: apiToy.targetGroup || 'svi',
      productionDate: apiToy.productionDate || '2023-01-01',
      price: apiToy.price || Math.floor(Math.random() * 100) + 10,
      rating: averageRating,
      ratings: this.generateRatings(id),
      reviews: [],
      comments: savedComments,
      permalink: apiToy.permalink,
      imageUrl: apiToy.imageUrl ? `${this.baseImageUrl}${apiToy.imageUrl}` : this.getFallbackImage(apiToy)
    };
  }

  private generateRatings(toyId: number): Rating[] {
    const ratingsCount = Math.floor(Math.random() * 10) + 1;
    const ratings: Rating[] = [];

    for (let i = 0; i < ratingsCount; i++) {
      ratings.push({
        userId: Math.floor(Math.random() * 1000),
        rating: Math.floor(Math.random() * 5) + 1,
        date: new Date(Date.now() - Math.floor(Math.random() * 365) * 24 * 60 * 60 * 1000).toISOString()
      });
    }

    return ratings;
  }

  private getFallbackImage(toy: any): string {
    const colors = ['4CAF50', '2196F3', 'FF9800', '9C27B0', 'F44336'];
    const color = colors[toy.id % colors.length];
    return `https://via.placeholder.com/400x300/${color}/FFFFFF?text=${encodeURIComponent(toy.name)}`;
  }
}