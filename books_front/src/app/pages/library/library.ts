import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Book, BooksApi, CategoryDetail } from '../../core/books-api';
import { I18nService } from '../../core/i18n.service';
import { ThemeService } from '../../core/theme.service';

@Component({
  selector: 'app-library-page',
  imports: [CommonModule, FormsModule],
  templateUrl: './library.html',
  styleUrl: './library.css',
})
export class LibraryPage implements OnInit, OnDestroy {
  private readonly api = inject(BooksApi);
  readonly i18n = inject(I18nService);
  readonly themeService = inject(ThemeService);

  @ViewChild('reservationDialog') private reservationDialog!: ElementRef<HTMLDialogElement>;
  @ViewChild('detailsDialog') private detailsDialog!: ElementRef<HTMLDialogElement>;

  readonly books = signal<Book[]>([]);
  readonly featuredBooks = signal<Book[]>([]);
  readonly categories = signal<CategoryDetail[]>([]);
  readonly totalBooks = signal(0);
  readonly allBooksCount = signal(0);
  readonly coverErrors = signal<Record<string, boolean>>({});

  readonly query = signal('');
  readonly selectedCategory = signal('');
  readonly selectedLanguage = signal('');
  readonly sortBy = signal('featured');
  readonly loading = signal(true);
  readonly loadError = signal(false);

  readonly paymobEnabled = signal(false);
  readonly paymentBanner = signal<{ type: 'success' | 'warning' | 'error'; text: string } | null>(null);

  readonly detailsBook = signal<Book | null>(null);
  readonly selectedBook = signal<Book | null>(null);
  readonly bookingBusy = signal(false);
  readonly bookingMessage = signal('');
  readonly bookingSuccess = signal(false);

  customerName = '';
  customerEmail = '';
  customerPhone = '';
  customerNote = '';
  paymentMethod: 'cod' | 'paymob' = 'cod';

  readonly skeletonItems = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  readonly hasActiveFilters = computed(
    () => Boolean(this.query().trim() || this.selectedCategory() || this.selectedLanguage()),
  );

  readonly heroShowcase = computed(() => this.featuredBooks().slice(0, 3));

  private searchTimer?: number;

  ngOnInit(): void {
    this.loadPaymentsConfig();
    this.checkPaymentReturn();
    this.loadCategories();
    this.loadFeatured();
    this.loadBooks();
  }

  ngOnDestroy(): void {
    window.clearTimeout(this.searchTimer);
  }

  private loadPaymentsConfig(): void {
    this.api.getPaymentsConfig().subscribe({
      next: (cfg) => this.paymobEnabled.set(Boolean(cfg.paymobEnabled)),
      error: () => {},
    });
  }

  private checkPaymentReturn(): void {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const payment = params.get('payment');
    const reservationId = params.get('reservationId');
    if (payment === 'return' && reservationId) {
      this.api.getPaymobStatus(reservationId).subscribe({
        next: (status) => {
          const t = this.i18n.t();
          if (status.paymentStatus === 'paid') {
            this.paymentBanner.set({ type: 'success', text: t.paymentReturnPaid });
          } else if (status.paymentStatus === 'failed') {
            this.paymentBanner.set({ type: 'error', text: t.paymentReturnFailed });
          } else {
            this.paymentBanner.set({ type: 'warning', text: t.paymentReturnPending });
          }
          window.history.replaceState({}, '', window.location.pathname);
        },
        error: () => {},
      });
    }
  }

  displayTitle(book: Book): string {
    return this.i18n.lang() === 'en' && book.titleEn ? book.titleEn : book.title;
  }

  displaySubtitle(book: Book): string {
    if (this.i18n.lang() === 'en' && book.titleEn && book.titleEn !== book.title) return book.title;
    if (this.i18n.lang() === 'ar' && book.titleEn && book.titleEn !== book.title) return book.titleEn;
    return '';
  }

  displayAuthor(book: Book): string {
    return this.i18n.lang() === 'en' && book.authorEn ? book.authorEn : book.author;
  }

  displayCategory(book: Book): string {
    return this.i18n.lang() === 'en' && book.categoryEn ? book.categoryEn : book.category;
  }

  displayCategoryLabel(cat: CategoryDetail): string {
    return this.i18n.lang() === 'en' && cat.categoryEn ? cat.categoryEn : cat.category;
  }

  displayDescription(book: Book): string {
    if (this.i18n.lang() === 'en') {
      return book.descriptionEn || book.description || '';
    }
    return book.description || book.descriptionEn || '';
  }

  coverSrc(book: Book): string {
    if (!book.coverUrl || this.coverErrors()[book.id]) return '';
    return book.coverUrl;
  }

  onCoverError(book: Book): void {
    this.coverErrors.update((current) => ({ ...current, [book.id]: true }));
  }

  coverTone(book: Book): string {
    const palettes = [
      'tone-navy',
      'tone-emerald',
      'tone-burgundy',
      'tone-amber',
      'tone-slate',
      'tone-teal',
    ];
    let hash = 0;
    for (let i = 0; i < book.title.length; i++) {
      hash = (hash * 31 + book.title.charCodeAt(i)) % 997;
    }
    return palettes[hash % palettes.length];
  }

  loadCategories(): void {
    this.api.getCategories().subscribe({
      next: (result) => {
        const list = result.details || [];
        this.categories.set(list);
        this.allBooksCount.set(list.reduce((sum, item) => sum + item.count, 0));
      },
      error: () => {},
    });
  }

  loadFeatured(): void {
    this.api.getBooks({ featured: true, sort: 'rating', limit: 6 }).subscribe({
      next: (result) => {
        if (result.books.length > 0) {
          this.featuredBooks.set(result.books);
        } else {
          this.api.getBooks({ sort: 'rating', limit: 4 }).subscribe({
            next: (fallback) => this.featuredBooks.set(fallback.books),
            error: () => {},
          });
        }
      },
      error: () => {},
    });
  }

  loadBooks(): void {
    this.loading.set(true);
    this.loadError.set(false);
    this.api
      .getBooks({
        search: this.query().trim(),
        category: this.selectedCategory(),
        language: this.selectedLanguage(),
        sort: this.sortBy(),
        limit: 100,
      })
      .subscribe({
        next: (result) => {
          this.books.set(result.books);
          this.totalBooks.set(result.total);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.loadError.set(true);
        },
      });
  }

  onQueryChange(value: string): void {
    this.query.set(value);
    window.clearTimeout(this.searchTimer);
    this.searchTimer = window.setTimeout(() => this.loadBooks(), 220);
  }

  selectCategory(category: string): void {
    this.selectedCategory.set(this.selectedCategory() === category ? '' : category);
    this.loadBooks();
  }

  selectLanguage(lang: string): void {
    this.selectedLanguage.set(lang);
    this.loadBooks();
  }

  onSortChange(sort: string): void {
    this.sortBy.set(sort);
    this.loadBooks();
  }

  resetFilters(): void {
    this.query.set('');
    this.selectedCategory.set('');
    this.selectedLanguage.set('');
    this.sortBy.set('featured');
    this.loadBooks();
  }

  openDetails(book: Book): void {
    this.detailsBook.set(book);
    this.detailsDialog.nativeElement.showModal();
  }

  closeDetails(): void {
    this.detailsDialog.nativeElement.close();
  }

  reserveFromDetails(): void {
    const book = this.detailsBook();
    this.closeDetails();
    if (book) this.openBooking(book);
  }

  openBooking(book: Book): void {
    this.selectedBook.set(book);
    this.bookingMessage.set('');
    this.bookingSuccess.set(false);
    this.bookingBusy.set(false);
    this.customerName = '';
    this.customerEmail = '';
    this.customerPhone = '';
    this.customerNote = '';
    this.paymentMethod = 'cod';
    this.reservationDialog.nativeElement.showModal();
  }

  closeBooking(): void {
    this.reservationDialog.nativeElement.close();
  }

  onDialogBackdropClick(event: MouseEvent, dialog: HTMLDialogElement): void {
    if (event.target === dialog) {
      dialog.close();
    }
  }

  submitBooking(): void {
    const book = this.selectedBook();
    if (!book || this.bookingBusy()) return;

    if (this.paymentMethod === 'paymob' && !this.paymobEnabled()) {
      this.bookingSuccess.set(false);
      this.bookingMessage.set(this.i18n.t().paymentCardUnavailable);
      return;
    }

    const payload = {
      bookId: book.id,
      name: this.customerName.trim(),
      email: this.customerEmail.trim(),
      phone: this.customerPhone.trim(),
      note: this.customerNote.trim(),
    };

    this.bookingBusy.set(true);
    this.bookingSuccess.set(false);

    if (this.paymentMethod === 'paymob') {
      this.bookingMessage.set(this.i18n.t().paymentRedirecting);
      this.api.startPaymobCheckout(payload).subscribe({
        next: (result) => {
          window.location.href = result.checkoutUrl;
        },
        error: (error: HttpErrorResponse) => {
          this.bookingBusy.set(false);
          this.bookingSuccess.set(false);
          this.bookingMessage.set(error.error?.error || this.i18n.t().bookingErrorFallback);
        },
      });
      return;
    }

    this.bookingMessage.set(this.i18n.t().bookingSubmitting);
    this.api.reserve(payload).subscribe({
      next: (result) => {
        this.bookingBusy.set(false);
        this.bookingSuccess.set(true);
        this.bookingMessage.set(
          this.i18n.lang() === 'ar'
            ? result.messageAr || this.i18n.t().bookingSuccessFallback
            : result.message || this.i18n.t().bookingSuccessFallback,
        );
        this.customerName = '';
        this.customerEmail = '';
        this.customerPhone = '';
        this.customerNote = '';
      },
      error: (error: HttpErrorResponse) => {
        this.bookingBusy.set(false);
        this.bookingSuccess.set(false);
        this.bookingMessage.set(error.error?.error || this.i18n.t().bookingErrorFallback);
      },
    });
  }
}
