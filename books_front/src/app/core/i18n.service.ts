import { Injectable, computed, effect, signal } from '@angular/core';

export type AppLang = 'ar' | 'en';

export interface Translations {
  brandName: string;
  brandTagline: string;
  navCatalog: string;
  navFeatured: string;
  navWhy: string;
  navAdmin: string;
  toggleThemeLight: string;
  toggleThemeDark: string;
  switchLangLabel: string;

  heroEyebrow: string;
  heroTitleStart: string;
  heroTitleAccent: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroStatBooks: string;
  heroStatCategories: string;
  heroStatLangs: string;

  featuredEyebrow: string;
  featuredTitle: string;

  featuresEyebrow: string;
  featuresTitle: string;
  feature1Title: string;
  feature1Desc: string;
  feature2Title: string;
  feature2Desc: string;
  feature3Title: string;
  feature3Desc: string;

  catalogEyebrow: string;
  catalogTitle: string;
  booksCountSuffix: string;
  searchPlaceholder: string;
  allCategories: string;
  allLanguages: string;
  langArabic: string;
  langEnglish: string;
  sortFeatured: string;
  sortRating: string;
  sortNewest: string;
  sortTitle: string;
  resetFilters: string;
  loadingBooks: string;
  emptyBooksTitle: string;
  emptyBooksDesc: string;
  apiErrorNotice: string;
  featuredBadge: string;
  reserveBtn: string;
  detailsBtn: string;
  pagesSuffix: string;
  yearLabel: string;
  pagesLabel: string;
  ratingLabel: string;
  isbnLabel: string;
  languageLabel: string;
  categoryLabel: string;
  priceSuffix: string;
  inStock: string;
  outOfStock: string;

  bookingEyebrow: string;
  bookingSubtitle: string;
  bookingNameLabel: string;
  bookingNamePlaceholder: string;
  bookingEmailLabel: string;
  bookingEmailPlaceholder: string;
  bookingPhoneLabel: string;
  bookingPhonePlaceholder: string;
  bookingNoteLabel: string;
  bookingNotePlaceholder: string;
  paymentMethodLabel: string;
  paymentCodTitle: string;
  paymentCodDesc: string;
  paymentCardTitle: string;
  paymentCardDesc: string;
  paymentCardUnavailable: string;
  paymentRedirecting: string;
  paymentReturnPaid: string;
  paymentReturnPending: string;
  paymentReturnFailed: string;
  bookingSubmit: string;
  bookingPaySubmit: string;
  bookingSubmitting: string;
  bookingSuccessFallback: string;
  bookingErrorFallback: string;
  closeLabel: string;

  paymentCodBadge: string;
  paymentCardBadge: string;
  paymentPaidBadge: string;
  paymentPendingBadge: string;
  paymentFailedBadge: string;
  paymentUnpaidBadge: string;

  footerTagline: string;
  footerRights: string;
  footerAdminLink: string;

  adminBackToSite: string;
  adminLoginEyebrow: string;
  adminLoginTitle: string;
  adminLoginSubtitle: string;
  adminPasswordLabel: string;
  adminPasswordPlaceholder: string;
  adminLoginBtn: string;
  adminLoginBusy: string;
  adminLoginError: string;
  adminEyebrow: string;
  adminTitle: string;
  adminLogout: string;
  adminRefresh: string;
  adminTabOverview: string;
  adminTabBooks: string;
  adminTabReservations: string;

  statTotalBooks: string;
  statActiveBooks: string;
  statReservations: string;
  statNewReservations: string;

  adminAddBookTitle: string;
  adminEditBookTitle: string;
  adminCancelEdit: string;
  adminFieldTitleAr: string;
  adminFieldTitleEn: string;
  adminFieldAuthorAr: string;
  adminFieldAuthorEn: string;
  adminFieldCategory: string;
  adminFieldCategoryEn: string;
  adminFieldLanguage: string;
  adminFieldYear: string;
  adminFieldPages: string;
  adminFieldRating: string;
  adminFieldPrice: string;
  adminFieldCoverUrl: string;
  adminFieldDescAr: string;
  adminFieldDescEn: string;
  adminFieldFeatured: string;
  adminSaveBook: string;
  adminAddBookBtn: string;
  adminBookAdded: string;
  adminBookUpdated: string;
  adminBookDeleted: string;
  adminBookError: string;
  adminDeleteConfirm: string;
  adminSearchBooks: string;
  adminFilterAll: string;
  adminFilterActive: string;
  adminFilterHidden: string;
  adminActionEdit: string;
  adminActionHide: string;
  adminActionShow: string;
  adminActionDelete: string;
  adminActionFeature: string;
  adminActionUnfeature: string;
  adminHiddenBadge: string;
  adminNoBooks: string;

  adminReservationsTitle: string;
  adminSearchReservations: string;
  adminNoReservations: string;
  statusNew: string;
  statusConfirmed: string;
  statusFulfilled: string;
  statusCancelled: string;
  adminReservationUpdated: string;
  adminReservationDeleted: string;
}

const AR: Translations = {
  brandName: 'مكتبة Books',
  brandTagline: 'كتب مختارة بعناية',
  navCatalog: 'تصفّح الكتب',
  navFeatured: 'المختارة',
  navWhy: 'مميزاتنا',
  navAdmin: 'الإدارة',
  toggleThemeLight: 'الوضع الفاتح',
  toggleThemeDark: 'الوضع الداكن',
  switchLangLabel: 'EN',

  heroEyebrow: 'مجموعة عربية وإنجليزية متكاملة',
  heroTitleStart: 'اكتشف كتابك القادم في ',
  heroTitleAccent: 'مساحة قراءة هادئة',
  heroSubtitle: 'تصفّح روايات خالدة، كتب علم نفس، تطوير ذات، وتقنية بأغلفة حقيقية وتفاصيل دقيقة، واحجز نسختك في ثوانٍ.',
  heroPrimaryCta: 'استكشف المكتبة',
  heroSecondaryCta: 'المختارة لك',
  heroStatBooks: 'كتاب في الفهرس',
  heroStatCategories: 'تصنيفات متنوعة',
  heroStatLangs: 'لغتين (عربي / EN)',

  featuredEyebrow: 'ترشيحات المحرر',
  featuredTitle: 'كتب لا تُفوَّت',

  featuresEyebrow: 'لماذا مكتبة Books؟',
  featuresTitle: 'تجربة مكتبة مصمّمة لتليق بوقتك',
  feature1Title: 'أغلفة وتفاصيل موثّقة',
  feature1Desc: 'كل كتاب يعرض نبذة واضحة، التقييم، عدد الصفحات، وسنة النشر بدقة.',
  feature2Title: 'بحث وفلترة فورية',
  feature2Desc: 'ابحث بالعربية أو الإنجليزية بالاسم أو المؤلف أو التصنيف مع فرز ذكي.',
  feature3Title: 'حجز سريع ولوحة إدارة',
  feature3Desc: 'اطلب كتابك مباشرة من الصفحة، مع نظام إدارة كامل للمتابعة وتحديث الحالات.',

  catalogEyebrow: 'الفهرس الكامل',
  catalogTitle: 'المكتبة',
  booksCountSuffix: 'كتاب متاح',
  searchPlaceholder: 'ابحث باسم الكتاب، المؤلف، أو التصنيف...',
  allCategories: 'كل التصنيفات',
  allLanguages: 'كل اللغات',
  langArabic: 'عربي',
  langEnglish: 'English',
  sortFeatured: 'الأكثر تميزًا',
  sortRating: 'الأعلى تقييمًا',
  sortNewest: 'الأحدث إصدارًا',
  sortTitle: 'أبجديًا',
  resetFilters: 'إعادة ضبط الفلاتر',
  loadingBooks: 'جارٍ تحميل رفوف المكتبة...',
  emptyBooksTitle: 'مفيش نتائج مطابقة',
  emptyBooksDesc: 'جرّب تغيّر كلمة البحث أو تلغي أحد الفلاتر لعرض كل الكتب.',
  apiErrorNotice: 'تعذّر الاتصال بالخادم. تأكّد من تشغيل الباك إند وحاول مرة أخرى.',
  featuredBadge: 'مميّز',
  reserveBtn: 'احجز الآن',
  detailsBtn: 'التفاصيل',
  pagesSuffix: 'صفحة',
  yearLabel: 'سنة النشر',
  pagesLabel: 'الصفحات',
  ratingLabel: 'التقييم',
  isbnLabel: 'ISBN',
  languageLabel: 'اللغة',
  categoryLabel: 'التصنيف',
  priceSuffix: 'ج.م',
  inStock: 'متوفر للحجز',
  outOfStock: 'غير متوفر حاليًا',

  bookingEyebrow: 'طلب حجز كتاب',
  bookingSubtitle: 'سجّل بياناتك وهنتواصل معاك لتأكيد التوفر وموعد الاستلام.',
  bookingNameLabel: 'الاسم الكامل',
  bookingNamePlaceholder: 'مثال: أحمد محمد',
  bookingEmailLabel: 'البريد الإلكتروني (لتأكيد الحجز)',
  bookingEmailPlaceholder: 'name@example.com',
  bookingPhoneLabel: 'رقم الهاتف / واتساب',
  bookingPhonePlaceholder: '01xxxxxxxxx',
  bookingNoteLabel: 'ملاحظة (اختياري)',
  bookingNotePlaceholder: 'موعد مناسب للتواصل أو أي تفاصيل إضافية...',
  paymentMethodLabel: 'طريقة الدفع',
  paymentCodTitle: 'الدفع عند الاستلام',
  paymentCodDesc: 'ادفع نقدًا عند استلام الكتاب.',
  paymentCardTitle: 'الدفع بالبطاقة أونلاين (Paymob)',
  paymentCardDesc: 'Visa / Mastercard عبر بوابة Paymob الآمنة.',
  paymentCardUnavailable: 'بوابة Paymob جاهزة في الباك إند، أضف المفاتيح في ملف .env لتفعيل الدفع الفعلي.',
  paymentRedirecting: 'جارٍ تحويلك إلى بوابة Paymob الآمنة...',
  paymentReturnPaid: 'تم تأكيد الدفع بنجاح! وأرسلنا رسالة تأكيد إلى بريدك الإلكتروني.',
  paymentReturnPending: 'عملية الدفع قيد المراجعة حاليًا. ستصلك رسالة تأكيد فور اكتمالها.',
  paymentReturnFailed: 'لم تكتمل عملية الدفع. يمكنك المحاولة مرة أخرى أو اختيار الدفع عند الاستلام.',
  bookingSubmit: 'تأكيد طلب الحجز',
  bookingPaySubmit: 'متابعة للدفع الآمن',
  bookingSubmitting: 'جارٍ تسجيل الطلب...',
  bookingSuccessFallback: 'تم تسجيل طلب الحجز بنجاح! سنتواصل معك قريبًا.',
  bookingErrorFallback: 'تعذّر تسجيل الطلب. راجع البيانات وحاول مرة أخرى.',
  closeLabel: 'إغلاق',

  paymentCodBadge: 'عند الاستلام',
  paymentCardBadge: 'بطاقة Paymob',
  paymentPaidBadge: 'مدفوع',
  paymentPendingBadge: 'قيد الدفع',
  paymentFailedBadge: 'فشل الدفع',
  paymentUnpaidBadge: 'غير مدفوع',

  footerTagline: '',
  footerRights: '© 2026 Books Library. جميع الحقوق محفوظة.',
  footerAdminLink: 'لوحة الإدارة',

  adminBackToSite: 'العودة للمكتبة',
  adminLoginEyebrow: 'بوابة الإدارة',
  adminLoginTitle: 'مرحبًا بعودتك',
  adminLoginSubtitle: 'سجّل الدخول لإدارة الكتب، الأغلفة، وطلبات الحجز.',
  adminPasswordLabel: 'كلمة المرور',
  adminPasswordPlaceholder: '••••••••',
  adminLoginBtn: 'دخول لوحة التحكم',
  adminLoginBusy: 'جارٍ التحقق...',
  adminLoginError: 'كلمة المرور غير صحيحة أو تعذّر الاتصال بالخادم.',
  adminEyebrow: 'نظام الإدارة',
  adminTitle: 'لوحة التحكم',
  adminLogout: 'تسجيل الخروج',
  adminRefresh: 'تحديث',
  adminTabOverview: 'نظرة عامة',
  adminTabBooks: 'إدارة الكتب',
  adminTabReservations: 'الحجوزات',

  statTotalBooks: 'إجمالي الكتب',
  statActiveBooks: 'الكتب الظاهرة',
  statReservations: 'إجمالي الحجوزات',
  statNewReservations: 'حجوزات جديدة',

  adminAddBookTitle: 'إضافة كتاب جديد',
  adminEditBookTitle: 'تعديل بيانات الكتاب',
  adminCancelEdit: 'إلغاء التعديل',
  adminFieldTitleAr: 'اسم الكتاب (عربي)',
  adminFieldTitleEn: 'اسم الكتاب (إنجليزي)',
  adminFieldAuthorAr: 'المؤلف (عربي)',
  adminFieldAuthorEn: 'المؤلف (إنجليزي)',
  adminFieldCategory: 'التصنيف (عربي)',
  adminFieldCategoryEn: 'التصنيف (إنجليزي)',
  adminFieldLanguage: 'لغة الكتاب',
  adminFieldYear: 'سنة النشر',
  adminFieldPages: 'عدد الصفحات',
  adminFieldRating: 'التقييم (0 - 5)',
  adminFieldPrice: 'السعر (ج.م)',
  adminFieldCoverUrl: 'رابط الغلاف',
  adminFieldDescAr: 'نبذة عن الكتاب (عربي)',
  adminFieldDescEn: 'نبذة عن الكتاب (إنجليزي)',
  adminFieldFeatured: 'عرض في قسم الكتب المميزة',
  adminSaveBook: 'حفظ التعديلات',
  adminAddBookBtn: 'إضافة الكتاب',
  adminBookAdded: 'تم إضافة الكتاب بنجاح.',
  adminBookUpdated: 'تم تحديث بيانات الكتاب بنجاح.',
  adminBookDeleted: 'تم حذف الكتاب.',
  adminBookError: 'حدث خطأ أثناء حفظ الكتاب. راجع البيانات وحاول مرة أخرى.',
  adminDeleteConfirm: 'هل أنت متأكد من حذف هذا العنصر نهائيًا؟',
  adminSearchBooks: 'ابحث في الكتب...',
  adminFilterAll: 'الكل',
  adminFilterActive: 'ظاهر',
  adminFilterHidden: 'مخفي',
  adminActionEdit: 'تعديل',
  adminActionHide: 'إخفاء',
  adminActionShow: 'إظهار',
  adminActionDelete: 'حذف',
  adminActionFeature: 'تمييز',
  adminActionUnfeature: 'إلغاء التمييز',
  adminHiddenBadge: 'مخفي',
  adminNoBooks: 'لا توجد كتب مطابقة.',

  adminReservationsTitle: 'طلبات الحجز',
  adminSearchReservations: 'ابحث بالاسم أو الهاتف أو الكتاب...',
  adminNoReservations: 'لا توجد طلبات حجز حتى الآن.',
  statusNew: 'جديد',
  statusConfirmed: 'تم التأكيد',
  statusFulfilled: 'تم التسليم',
  statusCancelled: 'ملغي',
  adminReservationUpdated: 'تم تحديث حالة الحجز.',
  adminReservationDeleted: 'تم حذف طلب الحجز.',
};

const EN: Translations = {
  brandName: 'Books Library',
  brandTagline: 'Curated reading catalog',
  navCatalog: 'Catalog',
  navFeatured: 'Featured',
  navWhy: 'Features',
  navAdmin: 'Admin',
  toggleThemeLight: 'Light mode',
  toggleThemeDark: 'Dark mode',
  switchLangLabel: 'عربي',

  heroEyebrow: 'Bilingual Arabic & English collection',
  heroTitleStart: 'Discover your next read in a ',
  heroTitleAccent: 'refined digital library',
  heroSubtitle: 'Explore timeless fiction, psychology, self-development, and software engineering titles with verified covers and instant online reservation.',
  heroPrimaryCta: 'Explore catalog',
  heroSecondaryCta: 'Editor picks',
  heroStatBooks: 'Catalog titles',
  heroStatCategories: 'Curated genres',
  heroStatLangs: 'Languages (AR / EN)',

  featuredEyebrow: 'Editor picks',
  featuredTitle: 'Featured Reads',

  featuresEyebrow: 'Why Books Library?',
  featuresTitle: 'A reading experience built with clarity',
  feature1Title: 'Verified covers & details',
  feature1Desc: 'Every book includes crisp artwork, concise synopsis, rating, page count, and year.',
  feature2Title: 'Instant bilingual search',
  feature2Desc: 'Filter by title, author, genre, or language with smart sorting across Arabic and English.',
  feature3Title: 'Seamless reservation & admin',
  feature3Desc: 'Reserve directly from any book card and manage inventory & requests in a clean dashboard.',

  catalogEyebrow: 'Full collection',
  catalogTitle: 'Library',
  booksCountSuffix: 'books available',
  searchPlaceholder: 'Search by title, author, or category...',
  allCategories: 'All categories',
  allLanguages: 'All languages',
  langArabic: 'Arabic',
  langEnglish: 'English',
  sortFeatured: 'Featured first',
  sortRating: 'Highest rated',
  sortNewest: 'Newest releases',
  sortTitle: 'Alphabetical',
  resetFilters: 'Reset filters',
  loadingBooks: 'Loading library shelves...',
  emptyBooksTitle: 'No matching books',
  emptyBooksDesc: 'Try adjusting your search query or clearing active filters.',
  apiErrorNotice: 'Unable to reach the server. Please make sure the backend is running.',
  featuredBadge: 'Featured',
  reserveBtn: 'Reserve',
  detailsBtn: 'Details',
  pagesSuffix: 'pages',
  yearLabel: 'Published',
  pagesLabel: 'Pages',
  ratingLabel: 'Rating',
  isbnLabel: 'ISBN',
  languageLabel: 'Language',
  categoryLabel: 'Category',
  priceSuffix: 'EGP',
  inStock: 'Available to reserve',
  outOfStock: 'Currently unavailable',

  bookingEyebrow: 'Reserve this book',
  bookingSubtitle: 'Leave your details and our team will confirm availability shortly.',
  bookingNameLabel: 'Full name',
  bookingNamePlaceholder: 'e.g. Sarah Ahmed',
  bookingEmailLabel: 'Email address (for confirmation)',
  bookingEmailPlaceholder: 'name@example.com',
  bookingPhoneLabel: 'Phone / WhatsApp',
  bookingPhonePlaceholder: '+20 1xxxxxxxxx',
  bookingNoteLabel: 'Note (optional)',
  bookingNotePlaceholder: 'Preferred contact time or any extra details...',
  paymentMethodLabel: 'Payment method',
  paymentCodTitle: 'Cash on delivery',
  paymentCodDesc: 'Pay when you receive your book.',
  paymentCardTitle: 'Online card (Paymob)',
  paymentCardDesc: 'Visa / Mastercard via Paymob checkout.',
  paymentCardUnavailable: 'Paymob integration is ready on the backend — add keys to .env to enable live checkout.',
  paymentRedirecting: 'Redirecting to Paymob secure checkout...',
  paymentReturnPaid: 'Payment confirmed! A confirmation email has been queued for your address.',
  paymentReturnPending: 'Your payment is being verified. We will email you once confirmed.',
  paymentReturnFailed: 'Payment was not completed. Please try again or choose Cash on Delivery.',
  bookingSubmit: 'Confirm reservation',
  bookingPaySubmit: 'Continue to secure payment',
  bookingSubmitting: 'Submitting request...',
  bookingSuccessFallback: 'Reservation submitted successfully! We will contact you soon.',
  bookingErrorFallback: 'Could not submit reservation. Please check your details.',
  closeLabel: 'Close',

  paymentCodBadge: 'Cash on delivery',
  paymentCardBadge: 'Paymob card',
  paymentPaidBadge: 'Paid',
  paymentPendingBadge: 'Pending payment',
  paymentFailedBadge: 'Payment failed',
  paymentUnpaidBadge: 'Unpaid',

  footerTagline: '',
  footerRights: '© 2026 Books Library. All rights reserved.',
  footerAdminLink: 'Admin panel',

  adminBackToSite: 'Back to library',
  adminLoginEyebrow: 'Admin Portal',
  adminLoginTitle: 'Welcome back',
  adminLoginSubtitle: 'Sign in to manage books, covers, and reservation requests.',
  adminPasswordLabel: 'Password',
  adminPasswordPlaceholder: '••••••••',
  adminLoginBtn: 'Sign in to dashboard',
  adminLoginBusy: 'Verifying...',
  adminLoginError: 'Incorrect password or unable to connect to the server.',
  adminEyebrow: 'Management',
  adminTitle: 'Admin Dashboard',
  adminLogout: 'Sign out',
  adminRefresh: 'Refresh',
  adminTabOverview: 'Overview',
  adminTabBooks: 'Books',
  adminTabReservations: 'Reservations',

  statTotalBooks: 'Total books',
  statActiveBooks: 'Active books',
  statReservations: 'Total reservations',
  statNewReservations: 'New requests',

  adminAddBookTitle: 'Add new book',
  adminEditBookTitle: 'Edit book',
  adminCancelEdit: 'Cancel edit',
  adminFieldTitleAr: 'Title (Arabic)',
  adminFieldTitleEn: 'Title (English)',
  adminFieldAuthorAr: 'Author (Arabic)',
  adminFieldAuthorEn: 'Author (English)',
  adminFieldCategory: 'Category (Arabic)',
  adminFieldCategoryEn: 'Category (English)',
  adminFieldLanguage: 'Language',
  adminFieldYear: 'Year',
  adminFieldPages: 'Pages',
  adminFieldRating: 'Rating (0 - 5)',
  adminFieldPrice: 'Price (EGP)',
  adminFieldCoverUrl: 'Cover URL',
  adminFieldDescAr: 'Description (Arabic)',
  adminFieldDescEn: 'Description (English)',
  adminFieldFeatured: 'Show in Featured Reads',
  adminSaveBook: 'Save changes',
  adminAddBookBtn: 'Add book',
  adminBookAdded: 'Book added successfully.',
  adminBookUpdated: 'Book updated successfully.',
  adminBookDeleted: 'Book deleted.',
  adminBookError: 'Failed to save book. Please verify fields and try again.',
  adminDeleteConfirm: 'Are you sure you want to permanently delete this item?',
  adminSearchBooks: 'Search books...',
  adminFilterAll: 'All',
  adminFilterActive: 'Active',
  adminFilterHidden: 'Hidden',
  adminActionEdit: 'Edit',
  adminActionHide: 'Hide',
  adminActionShow: 'Show',
  adminActionDelete: 'Delete',
  adminActionFeature: 'Feature',
  adminActionUnfeature: 'Unfeature',
  adminHiddenBadge: 'Hidden',
  adminNoBooks: 'No matching books found.',

  adminReservationsTitle: 'Reservation Requests',
  adminSearchReservations: 'Search by name, phone, or book...',
  adminNoReservations: 'No reservations received yet.',
  statusNew: 'New',
  statusConfirmed: 'Confirmed',
  statusFulfilled: 'Fulfilled',
  statusCancelled: 'Cancelled',
  adminReservationUpdated: 'Reservation status updated.',
  adminReservationDeleted: 'Reservation deleted.',
};

@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly lang = signal<AppLang>(this.readInitialLang());
  readonly t = computed<Translations>(() => (this.lang() === 'ar' ? AR : EN));
  readonly isRtl = computed(() => this.lang() === 'ar');

  constructor() {
    effect(() => {
      const current = this.lang();
      if (typeof document !== 'undefined') {
        document.documentElement.lang = current;
        document.documentElement.dir = current === 'ar' ? 'rtl' : 'ltr';
      }
      try {
        localStorage.setItem('books-lang', current);
      } catch {}
    });
  }

  toggle(): void {
    this.lang.update((current) => (current === 'ar' ? 'en' : 'ar'));
  }

  set(lang: AppLang): void {
    this.lang.set(lang);
  }

  private readInitialLang(): AppLang {
    try {
      const saved = localStorage.getItem('books-lang');
      if (saved === 'ar' || saved === 'en') return saved;
    } catch {}
    return 'ar';
  }
}
