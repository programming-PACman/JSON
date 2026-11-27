import { resolveText, UI_STRINGS } from '../core/i18n.js';
import ArrayField from './ArrayField.jsx';
import MatrixField from './MatrixField.jsx';
import ListField from './ListField.jsx';
import FileField from './FileField.jsx';

export default function FormRenderer({ spec, values, errors, locale, dynamicOptions, visibility, onFieldChange }) {
  return (
    <div className="form-renderer">
      {spec.elements.map((element) => {
        if (element.hidden || visibility?.[element.name] === false) return null;
        return (
          <Field
            key={element.name}
            element={element}
            value={values[element.name]}
            error={errors[element.name]}
            locale={locale}
            translations={spec.translations}
            options={dynamicOptions?.[element.name] ?? element.options}
            onChange={(v) => onFieldChange(element.name, v)}
          />
        );
      })}
    </div>
  );
}

function Field({ element, value, error, locale, translations, options, onChange }) {
  const t = UI_STRINGS[locale] || UI_STRINGS.ru;
  const label = resolveText(element, 'label', locale, translations) ?? element.label;
  const description = resolveText(element, 'description', locale, translations);
  const hint = description ? <p className="field-hint">{description}</p> : null;
  const placeholder = resolveText(element, 'placeholder', locale, translations);

  const resolveOption = (opt) => ({
    value: opt.value,
    label: resolveText(opt, 'label', locale, translations) ?? opt.label,
  });

  if (element.type === 'array') {
    return (
      <div className="field">
        <span>{label}{element.required && <span className="required">*</span>}</span>
        {hint}
        <ArrayField element={element} value={value} error={error} onChange={onChange} locale={locale} />
      </div>
    );
  }

  if (element.type === 'matrix') {
    return (
      <div className="field">
        <span>{label}{element.required && <span className="required">*</span>}</span>
        {hint}
        <MatrixField element={element} value={value} error={error} onChange={onChange} locale={locale} translations={translations} />
      </div>
    );
  }

  if (element.type === 'list') {
    return (
      <div className="field">
        <span>{label}{element.required && <span className="required">*</span>}</span>
        {hint}
        <ListField element={element} value={value} error={error} onChange={onChange} locale={locale} translations={translations} />
      </div>
    );
  }

  if (element.type === 'file') {
    return (
      <div className="field">
        <span>{label}{element.required && <span className="required">*</span>}</span>
        {hint}
        <FileField element={element} value={value} error={error} onChange={onChange} locale={locale} />
      </div>
    );
  }

  if (element.type === 'radio') {
    return (
      <div className="field">
        <span>{label}{element.required && <span className="required">*</span>}</span>
        {hint}
        {(options || []).map(resolveOption).map((opt) => (
          <label key={opt.value} className="radio-option">
            <input type="radio" name={element.name} checked={value === opt.value} disabled={element.disabled} onChange={() => onChange(opt.value)} />
            {opt.label}
          </label>
        ))}
        {error && <p className="field-error">{error}</p>}
      </div>
    );
  }

  if (element.type === 'checkbox') {
    return (
      <div className="field field-inline">
        <label>
          <input type="checkbox" checked={!!value} disabled={element.disabled} onChange={(e) => onChange(e.target.checked)} />
          {' '}{label}
        </label>
        {hint}
        {error && <p className="field-error">{error}</p>}
      </div>
    );
  }

  let input;
  if (element.type === 'select') {
    input = (
      <select id={element.name} value={value ?? ''} disabled={element.disabled} onChange={(e) => onChange(e.target.value)}>
        <option value="" disabled>{t.selectPlaceholder}</option>
        {(options || []).map(resolveOption).map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    );
  } else if (element.type === 'textarea') {
    input = <textarea id={element.name} rows={4} placeholder={placeholder} value={value ?? ''} onChange={(e) => onChange(e.target.value)} disabled={element.disabled} />;
  } else {
    const inputType = element.type === 'number' ? 'number' : element.type === 'email' ? 'email' : element.type === 'date' ? 'date' : 'text';
    input = (
      <input
        id={element.name}
        type={inputType}
        placeholder={placeholder}
        value={value ?? ''}
        disabled={element.disabled}
        onChange={(e) => onChange(element.type === 'number' ? Number(e.target.value) : e.target.value)}
      />
    );
  }

  return (
    <div className="field">
      <label htmlFor={element.name}>{label}{element.required && <span className="required">*</span>}</label>
      {hint}
      {input}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
