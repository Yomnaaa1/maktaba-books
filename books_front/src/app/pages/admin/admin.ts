import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AdminStats, Book, BookPayload, BooksApi, Reservation } from '../../core/books-api';
import { I18nService } from '../../core/i18n.service';
import { ThemeService } from '../../core/theme.service';

@Component({
  selector: 'app-admin-page',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class AdminPage implements OnInit {
  private readonly api = inject(BooksApi);
  readonly i18n = inject(I18nService);
  readonly themeService = inject(ThemeService);

  readonly authenticated = signal(false);
  readonly busy = signal(false);
  readonly toast = signal('');
  readonly toastType = signal<'success' | 'error'>('success');
  readonly activeTab = signal<'books' | 'reservations'>('books');

  readonly stats = signal<AdminStats | null>(null);
  readonly books = signal<Book[]>([]);
  readonly reservations = signal<Reservation[]>([]);

  readonly bookSearch = signal('');
  readonly bookStatusFilter = signal('');
  readonly reservationSearch = signal('');
  readonly reservationStatusFilter = signal('');

  readonly editingBookId = signal<string | null>(null);
  readonly formOpen = signal(false);

  password = '';
  draft: BookPayload = this.emptyDraft();

  readonly filteredBooks = computed(() => {
    const q = this.bookSearch().trim().toLowerCase();
    const status = this.bookStatusFilter();
    return this.books().filter((book) => {
      if (status === 'active' && book.active === false) return false;
      if (status === 'hidden' && book.active !== false) return false;
      if (!q) return true;
      return [book.title, book.titleEn, book.author, book.authorEn, book.category, book.categoryEn]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  });

  readonly filteredReservations = computed(() => {
    const q = this.reservationSearch().trim().toLowerCase();
    const status = this.reservationStatusFilter();
    return this.reservations().filter((item) => {
      if (status && item.status !== status) return false;
      if (!q) return true;
      return [item.name, item.email, item.phone, item.bookTitle, item.bookTitleEn]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  });

  paymentStatusLabel(item: Reservation): string {
    const t = this.i18n.t();
    switch (item.paymentStatus) {
      case 'paid':
        return t.paymentPaidBadge;
      case 'pending':
        return t.paymentPendingBadge;
      case 'failed':
        return t.paymentFailedBadge;
      default:
        return t.paymentUnpaidBadge;
    }
  }

  readonly uniqueCategories = computed(() => {
    const set = new Set<string>();
    for (const book of this.books()) {
      if (book.category) set.add(book.category);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'ar'));
  });

  ngOnInit(): void {
    this.api.adminSession().subscribe({
      next: (result) => {
        this.authenticated.set(result.authenticated);
        if (result.authenticated) void this.loadAll();
      },
      error: () => {},
    });
  }

  emptyDraft(): BookPayload {
    return {
      title: '',
      titleEn: '',
      author: '',
      authorEn: '',
      category: '',
      categoryEn: '',
      language: 'ar',
      coverUrl: '',
      description: '',
      descriptionEn: '',
      year: '',
      pages: '',
      rating: '',
      price: '',
      featured: false,
    };
  }

  showToast(message: string, type: 'success' | 'error' = 'success'): void {
    this.toast.set(message);
    this.toastType.set(type);
  }

  displayBookTitle(book: Book): string {
    return this.i18n.lang() === 'en' && book.titleEn ? book.titleEn : book.title;
  }

  displayBookAuthor(book: Book): string {
    return this.i18n.lang() === 'en' && book.authorEn ? book.authorEn : book.author;
  }

  displayBookCategory(book: Book): string {
    return this.i18n.lang() === 'en' && book.categoryEn ? book.categoryEn : book.category;
  }

  displayReservationBook(item: Reservation): string {
    return this.i18n.lang() === 'en' && item.bookTitleEn ? item.bookTitleEn : item.bookTitle;
  }

  statusLabel(status: Reservation['status']): string {
    const t = this.i18n.t();
    switch (status) {
      case 'new':
        return t.statusNew;
      case 'confirmed':
        return t.statusConfirmed;
      case 'fulfilled':
        return t.statusFulfilled;
      case 'cancelled':
        return t.statusCancelled;
    }
  }

  async login(): Promise<void> {
    this.busy.set(true);
    this.toast.set('');
    try {
      await firstValueFrom(this.api.adminLogin(this.password));
      this.authenticated.set(true);
      this.password = '';
      await this.loadAll();
    } catch {
      this.showToast(this.i18n.t().adminLoginError, 'error');
    } finally {
      this.busy.set(false);
    }
  }

  async logout(): Promise<void> {
    await firstValueFrom(this.api.adminLogout()).catch(() => {});
    this.authenticated.set(false);
    this.books.set([]);
    this.reservations.set([]);
    this.stats.set(null);
    this.toast.set('');
  }

  refresh(): void {
    void this.loadAll();
  }

  openNewBookForm(): void {
    this.editingBookId.set(null);
    this.draft = this.emptyDraft();
    this.formOpen.set(true);
  }

  editBook(book: Book): void {
    this.editingBookId.set(book.id);
    this.draft = {
      title: book.title || '',
      titleEn: book.titleEn || '',
      author: book.author || '',
      authorEn: book.authorEn || '',
      category: book.category || '',
      categoryEn: book.categoryEn || '',
      language: book.language === 'en' ? 'en' : 'ar',
      coverUrl: book.coverUrl || '',
      description: book.description || '',
      descriptionEn: book.descriptionEn || '',
      year: book.year ?? '',
      pages: book.pages ?? '',
      rating: book.rating ?? '',
      price: book.price ?? '',
      featured: Boolean(book.featured),
    };
    this.formOpen.set(true);
    this.activeTab.set('books');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelEdit(): void {
    this.editingBookId.set(null);
    this.draft = this.emptyDraft();
    this.formOpen.set(false);
  }

  async saveBook(): Promise<void> {
    this.busy.set(true);
    this.toast.set('');
    try {
      const id = this.editingBookId();
      if (id) {
        await firstValueFrom(this.api.updateBook(id, this.draft));
        this.showToast(this.i18n.t().adminBookUpdated, 'success');
      } else {
        await firstValueFrom(this.api.addBook(this.draft));
        this.showToast(this.i18n.t().adminBookAdded, 'success');
      }
      this.editingBookId.set(null);
      this.draft = this.emptyDraft();
      this.formOpen.set(false);
      await Promise.all([this.loadBooks(), this.loadStats()]);
    } catch (error) {
      const msg = error instanceof HttpErrorResponse ? error.error?.error : '';
      this.showToast(msg || this.i18n.t().adminBookError, 'error');
    } finally {
      this.busy.set(false);
    }
  }

  async toggleBookActive(book: Book): Promise<void> {
    try {
      await firstValueFrom(this.api.setBookActive(book.id, book.active === false));
      await Promise.all([this.loadBooks(), this.loadStats()]);
    } catch {
      this.showToast(this.i18n.t().adminBookError, 'error');
    }
  }

  async toggleBookFeatured(book: Book): Promise<void> {
    try {
      await firstValueFrom(this.api.setBookFeatured(book.id, !book.featured));
      await Promise.all([this.loadBooks(), this.loadStats()]);
    } catch {
      this.showToast(this.i18n.t().adminBookError, 'error');
    }
  }

  async deleteBook(book: Book): Promise<void> {
    if (!window.confirm(this.i18n.t().adminDeleteConfirm)) return;
    try {
      await firstValueFrom(this.api.deleteBook(book.id));
      this.showToast(this.i18n.t().adminBookDeleted, 'success');
      if (this.editingBookId() === book.id) this.cancelEdit();
      await Promise.all([this.loadBooks(), this.loadStats()]);
    } catch {
      this.showToast(this.i18n.t().adminBookError, 'error');
    }
  }

  async updateReservation(item: Reservation, status: Reservation['status']): Promise<void> {
    try {
      await firstValueFrom(this.api.setReservationStatus(item.id, status));
      this.showToast(this.i18n.t().adminReservationUpdated, 'success');
      await Promise.all([this.loadReservations(), this.loadStats()]);
    } catch {
      this.showToast(this.i18n.t().adminBookError, 'error');
    }
  }

  async deleteReservation(item: Reservation): Promise<void> {
    if (!window.confirm(this.i18n.t().adminDeleteConfirm)) return;
    try {
      await firstValueFrom(this.api.deleteReservation(item.id));
      this.showToast(this.i18n.t().adminReservationDeleted, 'success');
      await Promise.all([this.loadReservations(), this.loadStats()]);
    } catch {
      this.showToast(this.i18n.t().adminBookError, 'error');
    }
  }

  private async loadAll(): Promise<void> {
    await Promise.all([this.loadStats(), this.loadBooks(), this.loadReservations()]);
  }

  private async loadStats(): Promise<void> {
    const result = await firstValueFrom(this.api.adminStats());
    this.stats.set(result.stats);
  }

  private async loadBooks(): Promise<void> {
    const result = await firstValueFrom(this.api.adminBooks());
    this.books.set(result.books);
  }

  private async loadReservations(): Promise<void> {
    const result = await firstValueFrom(this.api.adminReservations());
    this.reservations.set(result.reservations);
  }
}
