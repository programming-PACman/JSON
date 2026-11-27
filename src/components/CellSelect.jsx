import { resolveText, UI_STRINGS } from '../core/i18n.js';

// Выпадающий список в ячейке таблицы / поле записи списка (тип select внутри matrix и list).
export default function CellSelect({ field, value, onChange, locale, translations }) {
  const t = UI_STRINGS[locale] || UI_STRINGS.ru;
  return (
    <select value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
      <option value="" disabled>{t.selectPlaceholder}</option>
      {(field.options || []).map((opt) => (
        <option key={opt.value} value={opt.value}>{resolveText(opt, 'label', locale, translations) ?? opt.label}</option>
      ))}
    </select>
  );
}
