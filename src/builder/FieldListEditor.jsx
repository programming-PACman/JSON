import { sanitizeName, nextName } from './builderUtils.js';
import OptionsEditor from './OptionsEditor.jsx';

const SIMPLE_TYPES = ['text', 'number', 'email', 'select', 'file'];

// Редактор массива [{ name, label, type }] — общий для columns (matrix) и
// template (list), поэтому один компонент вместо двух почти одинаковых.
// Для select — вложенный редактор вариантов, для number — «только целые», для file — accept.
export default function FieldListEditor({ fields, onChange, namePlaceholder }) {
  const items = Array.isArray(fields) ? fields : [];
  const names = items.map((f) => f.name);

  const update = (i, patch) => {
    const next = items.map((f, idx) => {
      if (idx !== i) return f;
      const merged = { ...f, ...patch };
      Object.keys(merged).forEach((k) => { if (merged[k] === undefined) delete merged[k]; });
      return merged;
    });
    onChange(next);
  };
  const changeType = (i, type) => {
    // сбрасываем настройки старого типа, добавляем нужное новому
    const base = items[i];
    const next = { name: base.name, label: base.label, type };
    if (type === 'select') next.options = [{ value: 'option_1', label: 'Вариант 1' }];
    onChange(items.map((f, idx) => (idx === i ? next : f)));
  };
  const add = () => {
    const name = nextName('field', names);
    onChange([...items, { name, label: 'Новое поле', type: 'text' }]);
  };
  const remove = (i) => onChange(items.filter((_, idx) => idx !== i));

  return (
    <div className="fieldlist-editor">
      {items.map((f, i) => (
        <div className="fieldlist-editor-item" key={i}>
          <div className="fieldlist-editor-row">
            <input
              placeholder={namePlaceholder || 'name'}
              value={f.name ?? ''}
              onChange={(e) => update(i, { name: sanitizeName(e.target.value) })}
            />
            <input placeholder="label" value={f.label ?? ''} onChange={(e) => update(i, { label: e.target.value })} />
            <select value={f.type} onChange={(e) => changeType(i, e.target.value)}>
              {SIMPLE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            {f.type === 'number' && (
              <label className="fieldlist-flag" title="Только целые числа">
                <input type="checkbox" checked={!!f.integer} onChange={(e) => update(i, { integer: e.target.checked || undefined })} /> целое
              </label>
            )}
            {f.type === 'file' && (
              <input
                placeholder="accept: .txt,.csv"
                title="Допустимые типы файлов"
                value={f.accept ?? ''}
                onChange={(e) => update(i, { accept: e.target.value || undefined })}
              />
            )}
            <button type="button" onClick={() => remove(i)} disabled={items.length <= 1}>✕</button>
          </div>
          {f.type === 'select' && (
            <div className="fieldlist-editor-options">
              <OptionsEditor options={f.options} dataTypes onChange={(opts) => update(i, { options: opts })} />
            </div>
          )}
        </div>
      ))}
      <button type="button" onClick={add}>+ Поле</button>
    </div>
  );
}
