function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function serializeDocument(doc) {
  if (!doc) return null;
  const { _id, ...rest } = doc;
  return { id: _id.toString(), ...rest };
}

function isValidCoverUrl(value) {
  if (!value) return true;
  if (value.length > 1000) return false;
  return /^https:\/\//i.test(value) || /^\/covers\/[a-zA-Z0-9._-]+$/.test(value);
}

function normalizeBook(body = {}) {
  const title = String(body.title || "").trim();
  const titleEn = String(body.titleEn || "").trim();
  const author = String(body.author || "").trim();
  const authorEn = String(body.authorEn || "").trim();
  const category = String(body.category || "").trim();
  const categoryEn = String(body.categoryEn || "").trim();
  const coverUrl = String(body.coverUrl || "").trim();
  const description = String(body.description || "").trim();
  const descriptionEn = String(body.descriptionEn || "").trim();
  const isbn = String(body.isbn || "").trim();
  const languageRaw = String(body.language || "ar").trim().toLowerCase();
  const language = ["ar", "en"].includes(languageRaw) ? languageRaw : "ar";

  const yearRaw = body.year !== undefined && body.year !== "" ? Number(body.year) : undefined;
  const pagesRaw = body.pages !== undefined && body.pages !== "" ? Number(body.pages) : undefined;
  const ratingRaw = body.rating !== undefined && body.rating !== "" ? Number(body.rating) : undefined;
  const priceRaw = body.price !== undefined && body.price !== "" ? Number(body.price) : undefined;
  const stockRaw = body.stock !== undefined && body.stock !== "" ? Number(body.stock) : undefined;

  if (title.length < 1 || title.length > 180) {
    return { error: "Book title is required (1-180 chars). / اسم الكتاب مطلوب." };
  }
  if (author.length < 1 || author.length > 120) {
    return { error: "Author name is required (1-120 chars). / اسم المؤلف مطلوب." };
  }
  if (category.length < 1 || category.length > 80) {
    return { error: "Category is required (1-80 chars). / التصنيف مطلوب." };
  }
  if (!isValidCoverUrl(coverUrl)) {
    return { error: "Cover URL must start with https:// or /covers/. / رابط الغلاف غير صالح." };
  }
  if (description.length > 2000 || descriptionEn.length > 2000) {
    return { error: "Description is too long (max 2000 chars). / الوصف طويل جدًا." };
  }
  if (yearRaw !== undefined && (!Number.isInteger(yearRaw) || yearRaw < 500 || yearRaw > 2030)) {
    return { error: "Publication year is invalid. / سنة النشر غير صحيحة." };
  }
  if (pagesRaw !== undefined && (!Number.isInteger(pagesRaw) || pagesRaw < 1 || pagesRaw > 20000)) {
    return { error: "Pages count is invalid. / عدد الصفحات غير صحيح." };
  }
  if (ratingRaw !== undefined && (Number.isNaN(ratingRaw) || ratingRaw < 0 || ratingRaw > 5)) {
    return { error: "Rating must be between 0 and 5. / التقييم يجب أن يكون بين 0 و 5." };
  }
  if (priceRaw !== undefined && (Number.isNaN(priceRaw) || priceRaw < 0 || priceRaw > 100000)) {
    return { error: "Price is invalid. / السعر غير صحيح." };
  }
  if (stockRaw !== undefined && (!Number.isInteger(stockRaw) || stockRaw < 0 || stockRaw > 10000)) {
    return { error: "Stock count is invalid. / الكمية غير صحيحة." };
  }

  const book = {
    title,
    titleEn,
    author,
    authorEn,
    category,
    categoryEn,
    language,
    coverUrl,
    description,
    descriptionEn,
    isbn,
    featured: Boolean(body.featured),
  };

  if (yearRaw !== undefined) book.year = yearRaw;
  if (pagesRaw !== undefined) book.pages = pagesRaw;
  if (ratingRaw !== undefined) book.rating = Math.round(ratingRaw * 10) / 10;
  if (priceRaw !== undefined) book.price = Math.round(priceRaw * 100) / 100;
  if (stockRaw !== undefined) book.stock = stockRaw;

  return { book };
}

module.exports = { escapeRegex, serializeDocument, normalizeBook };
