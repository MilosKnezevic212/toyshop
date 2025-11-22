export interface Rating {
  userId: number;
  rating: number;
  date: string;
}

export interface Comment {
  id: number;
  author: string;
  text: string;
  date: Date;
  rating: number;
  userId?: number;
}

export interface Review {
  id: number;
  userId: number;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface ToyType {
  id: number;
  name: string;
  description: string;
}

export interface AgeGroup {
  id: number;
  name: string;
  description: string;
}

export interface Toy {
  id: number;
  name: string;
  description: string;
  type: ToyType;
  ageGroup: AgeGroup;
  targetGroup: 'devojčica' | 'dečak' | 'svi';
  productionDate: string;
  price: number;
  status?: 'rezervisano' | 'pristiglo' | 'otkazano';
  rating: number; // prosek ocena
  ratings?: Rating[]; // Sve ocene
  reviews: Review[];
  permalink?: string;
  imageUrl?: string;
  comments: Comment[];
}

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  favoriteToyTypes: number[];
  username: string;
  password: string;
}

export interface CartItem {
  toy: Toy;
  quantity: number;
}

export interface Order {
  id: number;
  userId: number;
  items: CartItem[];
  totalPrice: number;
  createdAt: string;
  status: 'aktivna' | 'zavrsena';
}