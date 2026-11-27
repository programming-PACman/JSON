import { useRef, useState } from 'react';
import { UI_STRINGS } from '../core/i18n.js';
import { DEFAULT_MAX_FILE_SIZE, formatFileSize, fileMatchesAccept } from '../core/validateValue.js';

// Загрузка файла. Значение поля — { name, size, type, content }, где content — data-URL
// (содержимое читается в браузере через FileReader). Слишком большой или неподходящий
// файл не принимается: показывается ошибка, прежнее значение остаётся.
export default function FileField({ element, value, error, onChange, locale }) {
  const t = UI_STRINGS[locale] || UI_STRINGS.ru;
  const inputRef = useRef(null);
  const [localError, setLocalError] = useState(null);
  const limit = element.maxSize ?? DEFAULT_MAX_FILE_SIZE;
  const has = value && typeof value === 'object' && value.name;

  const pick = (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // чтобы можно было выбрать тот же файл повторно
    if (!file) return;
    if (file.size > limit) { setLocalError(t.fileTooLarge(formatFileSize(limit))); return; }
    if (element.accept && !fileMatchesAccept(file, element.accept)) { setLocalError(t.fileWrongType(element.accept)); return; }
    const reader = new FileReader();
    reader.onload = () => {
      setLocalError(null);
      onChange({ name: file.name, size: file.size, type: file.type, content: reader.result });
    };
    reader.onerror = () => setLocalError(t.fileReadError);
    reader.readAsDataURL(file);
  };

  const remove = () => { setLocalError(null); onChange(undefined); };
  const shown = localError || error;

  return (
    <div className="file-field" data-file-field={element.name}>
      <input ref={inputRef} type="file" hidden accept={element.accept} disabled={element.disabled} onChange={pick} />
      <button type="button" disabled={element.disabled} onClick={() => inputRef.current?.click()}>
        {has ? t.fileReplace : t.fileChoose}
      </button>
      {' '}
      <span className="file-name">{has ? `${value.name} (${formatFileSize(value.size)})` : t.fileNone}</span>
      {has && !element.disabled && <>{' '}<button type="button" onClick={remove}>{t.fileRemove}</button></>}
      {shown && <p className="field-error">{shown}</p>}
    </div>
  );
}
