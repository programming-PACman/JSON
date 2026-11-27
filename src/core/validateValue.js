import { UI_STRINGS } from './i18n.js';

// Ограничение размера по умолчанию: содержимое файла хранится в значении поля (в памяти браузера).
export const DEFAULT_MAX_FILE_SIZE = 5 * 1024 * 1024;

export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, '')} MB`;
}

// accept — как у <input type="file">: через запятую расширения (.txt), типы (text/plain) и маски (image/*).
export function fileMatchesAccept(file, accept) {
  const name = String(file.name || '').toLowerCase();
  const type = String(file.type || '').toLowerCase();
  return accept.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean).some((rule) => {
    if (rule.startsWith('.')) return name.endsWith(rule);
    if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
}

export function validateValue(element, value, locale = 'ru', label = element.label) {
  const t = UI_STRINGS[locale] || UI_STRINGS.ru;

  if (element.required && (value === undefined || value === null || value === '')) {
    return t.required(label);
  }

  if (value === undefined || value === null || value === '') return null;

  if (element.type === 'file') {
    // значение файла: { name, size, type, content } (content — data-URL)
    if (typeof value !== 'object' || typeof value.name !== 'string') return t.fileInvalid;
    const limit = element.maxSize ?? DEFAULT_MAX_FILE_SIZE;
    if (value.size > limit) return t.fileTooLarge(formatFileSize(limit));
    if (element.accept && !fileMatchesAccept(value, element.accept)) return t.fileWrongType(element.accept);
    return null;
  }

  if (element.type === 'number') {
    const num = Number(value);
    if (Number.isNaN(num)) return t.invalidNumber;
    if (element.integer && !Number.isInteger(num)) return t.integerRequired;
    if (element.min !== undefined && num < element.min) return t.minValue(element.min);
    if (element.max !== undefined && num > element.max) return t.maxValue(element.max);
  }

  if (element.type === 'text' || element.type === 'textarea') {
    if (element.minLength !== undefined && value.length < element.minLength) return t.minLength(element.minLength);
    if (element.maxLength !== undefined && value.length > element.maxLength) return t.maxLength(element.maxLength);
  }

  if (element.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return t.invalidEmail;

  return null;
}

// Валидирует КАЖДЫЙ элемент array по правилам itemType.
export function validateArrayItems(element, items, locale) {
  if (!Array.isArray(items)) return [];
  const itemElement = { label: element.label, type: element.itemType };
  return items.map((item) => validateValue(itemElement, item, locale));
}

// Валидирует КАЖДУЮ ячейку КАЖДОЙ строки matrix по правилам её столбца.
export function validateMatrixRows(element, rows, locale) {
  if (!Array.isArray(rows)) return [];
  return rows.map((row) => {
    const rowErrors = {};
    element.columns.forEach((col) => {
      const message = validateValue(col, row?.[col.name], locale);
      if (message) rowErrors[col.name] = message;
    });
    return rowErrors;
  });
}

// Валидирует КАЖДОЕ поле КАЖДОЙ записи list по правилам поля из template —
// тот же паттерн, что validateMatrixRows, просто "столбцы" называются "template".
export function validateListRows(element, rows, locale) {
  if (!Array.isArray(rows)) return [];
  return rows.map((row) => {
    const rowErrors = {};
    element.template.forEach((field) => {
      const message = validateValue(field, row?.[field.name], locale);
      if (message) rowErrors[field.name] = message;
    });
    return rowErrors;
  });
}

export function hasAnyArrayError(errs) { return errs.some((m) => m !== null); }
export function hasAnyMatrixError(errs) { return errs.some((row) => Object.keys(row).length > 0); }
export function hasAnyListError(errs) { return errs.some((row) => Object.keys(row).length > 0); }
