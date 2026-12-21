import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Book {
  id: string;
  legacyId?: string;
  title: string;
  titleEn?: string;
  author: string;
  authorEn?: string;
  category: string;
  categoryEn?: string;
  language?: 'ar' | 'en';
  coverUrl?: string;
  description?: string;
  descriptionEn?: string;
  isbn?: string;
  year?: number;
  pages?: number;
  rating?: number;
  price?: number;
  stock?: number;
  featured?: boolean;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryDetail {
  category: string;
  categoryEn: string;
  count: number;
}

export interface BooksResponse {
  books: Book[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Reservation {
  id: string;
  bookId: string;
  bookTitle: string;
  bookTitleEn?: string;
  name: string;
  email?: string;
  phone: string;
  note?: string;
  amount?: number;
  paymentMethod?: 'cod' | 'paymob';
  paymentStatus?: 'unpaid' | 'pending' | 'paid' | 'failed';
  status: 'new' | 'confirmed' | 'fulfilled' | 'cancelled';
  createdAt: string;
}

export interface PaymentsConfig {
  paymobEnabled: boolean;
  emailEnabled: boolean;
}

export interface PaymobCheckoutResponse {
  reservationId: string;
  checkoutUrl: string;
  paymentStatus: string;
}

export interface PaymobStatusResponse {
  reservationId: string;
  bookTitle: string;
  bookTitleEn: string;
  paymentMethod: string;
  paymentStatus: 'unpaid' | 'pending' | 'paid' | 'failed';
  amount: number;
}

export interface AdminStats {
  totalBooks: number;
  activeBooks: number;
  hiddenBooks: number;
  featuredBooks: number;
  categoriesCount: number;
  totalReservations: number;
  newReservations: number;
  confirmedReservations: number;
  fulfilledReservations: number;
  cancelledReservations: number;
  paidReservations?: number;
}

export type BookPayload = {
  title: string;
  titleEn?: string;
  author: string;
  authorEn?: string;
  category: string;
  categoryEn?: string;
  language: 'ar' | 'en';
  coverUrl?: string;
  description?: string;
  descriptionEn?: string;
  year?: number | '';
  pages?: number | '';
  rating?: number | '';
  price?: number | '';
  featured?: boolean;
};

@Injectable({ providedIn: 'root' })
export class BooksApi {
  private readonly http = inject(HttpClient);

  getBooks(options: {
    search?: string;
    category?: string;
    language?: string;
    featured?: boolean;
    sort?: string;
    page?: number;
    limit?: number;
  } = {}): Observable<BooksResponse> {
    let params = new HttpParams();
    if (options.search) params = params.set('search', options.search);
    if (options.category) params = params.set('category', options.category);
    if (options.language) params = params.set('language', options.language);
    if (options.featured) params = params.set('featured', 'true');
    if (options.sort) params = params.set('sort', options.sort);
    if (options.page) params = params.set('page', String(options.page));
    if (options.limit) params = params.set('limit', String(options.limit));
    return this.http.get<BooksResponse>('/api/books', { params });
  }

  getBookById(id: string): Observable<{ book: Book }> {
    return this.http.get<{ book: Book }>(`/api/books/${id}`);
  }

  getCategories(): Observable<{ categories: string[]; details: CategoryDetail[] }> {
    return this.http.get<{ categories: string[]; details: CategoryDetail[] }>('/api/categories');
  }

  getPaymentsConfig(): Observable<PaymentsConfig> {
    return this.http.get<PaymentsConfig>('/api/payments/config');
  }

  reserve(body: {
    bookId: string;
    name: string;
    email: string;
    phone: string;
    note?: string;
  }): Observable<{ message: string; messageAr?: string; reservationId?: string }> {
    return this.http.post<{ message: string; messageAr?: string; reservationId?: string }>(
      '/api/reservations',
      body,
    );
  }

  startPaymobCheckout(body: {
    bookId: string;
    name: string;
    email: string;
    phone: string;
    note?: string;
  }): Observable<PaymobCheckoutResponse> {
    return this.http.post<PaymobCheckoutResponse>('/api/payments/paymob/checkout', body);
  }

  getPaymobStatus(reservationId: string): Observable<PaymobStatusResponse> {
    return this.http.get<PaymobStatusResponse>(`/api/payments/paymob/status/${reservationId}`);
  }

  adminSession(): Observable<{ authenticated: boolean }> {
    return this.http.get<{ authenticated: boolean }>('/api/admin/session', {
      withCredentials: true,
    });
  }

  adminLogin(password: string): Observable<{ ok: boolean }> {
    return this.http.post<{ ok: boolean }>(
      '/api/admin/login',
      { password },
      { withCredentials: true },
    );
  }

  adminLogout(): Observable<{ ok: boolean }> {
    return this.http.post<{ ok: boolean }>('/api/admin/logout', {}, { withCredentials: true });
  }

  adminStats(): Observable<{ stats: AdminStats }> {
    return this.http.get<{ stats: AdminStats }>('/api/admin/stats', { withCredentials: true });
  }

  adminBooks(filters: { search?: string; status?: string } = {}): Observable<{ books: Book[] }> {
    let params = new HttpParams();
    if (filters.search) params = params.set('search', filters.search);
    if (filters.status) params = params.set('status', filters.status);
    return this.http.get<{ books: Book[] }>('/api/admin/books', {
      params,
      withCredentials: true,
    });
  }

  addBook(book: BookPayload): Observable<{ book: Book }> {
    return this.http.post<{ book: Book }>('/api/admin/books', book, { withCredentials: true });
  }

  updateBook(id: string, book: Partial<BookPayload> & { active?: boolean }): Observable<{ ok: boolean; book: Book }> {
    return this.http.patch<{ ok: boolean; book: Book }>(`/api/admin/books/${id}`, book, {
      withCredentials: true,
    });
  }

  deleteBook(id: string): Observable<{ ok: boolean }> {
    return this.http.delete<{ ok: boolean }>(`/api/admin/books/${id}`, { withCredentials: true });
  }

  setBookActive(id: string, active: boolean): Observable<unknown> {
    return this.http.patch(`/api/admin/books/${id}`, { active }, { withCredentials: true });
  }

  setBookFeatured(id: string, featured: boolean): Observable<unknown> {
    return this.http.patch(`/api/admin/books/${id}`, { featured }, { withCredentials: true });
  }

  adminReservations(filters: { status?: string; search?: string } = {}): Observable<{ reservations: Reservation[] }> {
    let params = new HttpParams();
    if (filters.status) params = params.set('status', filters.status);
    if (filters.search) params = params.set('search', filters.search);
    return this.http.get<{ reservations: Reservation[] }>('/api/admin/reservations', {
      params,
      withCredentials: true,
    });
  }

  setReservationStatus(id: string, status: Reservation['status']): Observable<unknown> {
    return this.http.patch(`/api/admin/reservations/${id}`, { status }, { withCredentials: true });
  }

  deleteReservation(id: string): Observable<{ ok: boolean }> {
    return this.http.delete<{ ok: boolean }>(`/api/admin/reservations/${id}`, {
      withCredentials: true,
    });
  }
}
