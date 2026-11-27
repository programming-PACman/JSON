import { validateMatrixRows, validateListRows } from '../src/core/validateValue.js';
import { validateValue, fileMatchesAccept, formatFileSize } from '../src/core/validateValue.js';
import { validateSpec } from '../src/core/validateSpec.js';
import { addPresetOption, DATA_TYPE_PRESETS, createElement, changeType, supportsProp, ELEMENT_TYPES } from '../src/builder/builderUtils.js';

let failed = 0;
const check = (n, c) => { console.log((c ? 'ok:   ' : 'FAIL: ') + n); if (!c) failed++; };

const f = (name, size, type = '') => ({ name, size, type, content: 'data:;base64,AA==' });
const el = { name: 'data', label: 'Данные', type: 'file', accept: '.txt,.csv', maxSize: 1024 };

check('допустимый файл проходит', validateValue(el, f('a.txt', 10, 'text/plain')) === null);
check('регистр расширения не важен', validateValue(el, f('A.CSV', 10)) === null);
check('неподходящее расширение отклоняется', /Недопустимый тип/.test(validateValue(el, f('a.exe', 10)) ?? ''));
check('слишком большой файл отклоняется', /слишком большой/.test(validateValue(el, f('a.txt', 2048)) ?? ''));
check('сообщения на английском', /too large/.test(validateValue(el, f('a.txt', 2048), 'en') ?? ''));
check('обязательное поле без файла — ошибка', validateValue({ ...el, required: true }, undefined) !== null);
check('необязательное без файла — нет ошибки', validateValue(el, undefined) === null);
check('мусор вместо значения — ошибка', validateValue(el, 'abc') !== null);
check('без maxSize действует лимит по умолчанию 5 МБ', validateValue({ name: 'x', label: 'x', type: 'file' }, f('a.bin', 6 * 1024 * 1024)) !== null);
check('маска image/*', fileMatchesAccept(f('p.png', 1, 'image/png'), 'image/*') && !fileMatchesAccept(f('a.txt', 1, 'text/plain'), 'image/*'));
check('формат размера', formatFileSize(500) === '500 B' && formatFileSize(2048) === '2 KB' && formatFileSize(5 * 1024 * 1024) === '5 MB');

check('спецификация с file валидна', validateSpec({ title: 'T', elements: [el] }).length === 0);
check('accept не строка — ошибка спецификации', validateSpec({ title: 'T', elements: [{ ...el, accept: 5 }] }).length === 1);
check('maxSize ≤ 0 — ошибка спецификации', validateSpec({ title: 'T', elements: [{ ...el, maxSize: 0 }] }).length === 1);

check('тип есть в конструкторе', ELEMENT_TYPES.some((t) => t.type === 'file'));
check('createElement(file) создаёт элемент', createElement('file', []).type === 'file');
check('смена типа убирает accept/maxSize', !('accept' in changeType(el, 'text')) && !('maxSize' in changeType(el, 'text')));
check('значение по умолчанию для файла не поддерживается', supportsProp('file', 'default') === false);

// файл как столбец matrix и поле записи list
const matrix = { name: 'params', label: 'Параметры', type: 'matrix', columns: [{ name: 'title', label: 'Название', type: 'text' }, { name: 'file', label: 'Файл', type: 'file', accept: '.txt', maxSize: 1024 }] };
check('matrix со столбцом-файлом — валидная спецификация', validateSpec({ title: 'T', elements: [matrix] }).length === 0);
check('list с полем-файлом — валидная спецификация', validateSpec({ title: 'T', elements: [{ name: 'l', label: 'L', type: 'list', template: matrix.columns }] }).length === 0);
check('неверный accept у столбца — ошибка', validateSpec({ title: 'T', elements: [{ ...matrix, columns: [{ name: 'f', label: 'F', type: 'file', accept: 1 }] }] }).length === 1);
const rowsErr = validateMatrixRows(matrix, [{ title: 'a', file: f('ok.txt', 10) }, { title: 'b', file: f('bad.exe', 10) }, { title: 'c', file: '' }], 'ru');
check('matrix: ошибка только у строки с плохим файлом', !rowsErr[0].file && !!rowsErr[1].file && !rowsErr[2].file);
const listErr = validateListRows({ template: matrix.columns }, [{ file: f('big.txt', 5000) }], 'ru');
check('list: слишком большой файл — ошибка в записи', !!listErr[0].file);

// select как столбец/поле и целые числа
const sel = { name: 'kind', label: 'Структура данных', type: 'select', options: [{ value: 'file', label: 'Файл' }, { value: 'int', label: 'Целое число' }, { value: 'real', label: 'Вещественное число' }] };
const m2 = { name: 'params', label: 'П', type: 'matrix', columns: [{ name: 'title', label: 'Название', type: 'text' }, sel, { name: 'dims', label: 'Число измерений', type: 'number', integer: true }] };
check('matrix со столбцом select и integer — валидная спецификация', validateSpec({ title: 'T', elements: [m2] }).length === 0);
check('select в столбце без options — ошибка', validateSpec({ title: 'T', elements: [{ ...m2, columns: [{ name: 'k', label: 'K', type: 'select' }] }] }).length === 1);
check('повтор value среди вариантов столбца — ошибка', validateSpec({ title: 'T', elements: [{ ...m2, columns: [{ ...sel, options: [{ value: 'a', label: 'A' }, { value: 'a', label: 'B' }] }] }] }).length === 1);
check('integer не boolean — ошибка', validateSpec({ title: 'T', elements: [{ name: 'n', label: 'N', type: 'number', integer: 'да' }] }).length === 1);
const numInt = { name: 'n', label: 'N', type: 'number', integer: true };
check('integer: 3 проходит, 3.5 — ошибка', validateValue(numInt, 3) === null && /целое/.test(validateValue(numInt, 3.5) ?? ''));
check('без integer 3.5 проходит', validateValue({ name: 'n', label: 'N', type: 'number' }, 3.5) === null);
check('integer: сообщение на английском', /whole/.test(validateValue(numInt, 3.5, 'en') ?? ''));
const r2 = validateMatrixRows(m2, [{ title: 'a', kind: 'file', dims: 2 }, { title: 'b', kind: '', dims: 1.5 }], 'ru');
check('matrix: ошибка только у нецелого в столбце integer', !r2[0].dims && !!r2[1].dims);
check('matrix: обязательный select без выбора — ошибка', !!validateMatrixRows({ ...m2, columns: [{ ...sel, required: true }] }, [{ kind: '' }], 'ru')[0].kind);

// готовые типы данных в вариантах списка
const filePreset = DATA_TYPE_PRESETS.find((p) => p.value === 'file');
const fresh = [{ value: 'option_1', label: 'Вариант 1' }];
check('нетронутая заготовка заменяется готовым типом', JSON.stringify(addPresetOption(fresh, filePreset)) === JSON.stringify([{ value: 'file', label: 'Файл' }]));
const two = addPresetOption(addPresetOption(fresh, filePreset), DATA_TYPE_PRESETS.find((p) => p.value === 'integer'));
check('следующий тип добавляется в конец', two.length === 2 && two[1].value === 'integer');
check('повторный тип не дублируется', addPresetOption(two, filePreset).length === 2);
check('изменённая заготовка не затирается', addPresetOption([{ value: 'option_1', label: 'Моё' }], filePreset).length === 2);
check('в наборе есть файл, целое и вещественное', ['file', 'integer', 'real'].every((v) => DATA_TYPE_PRESETS.some((p) => p.value === v)));

process.exit(failed ? 1 : 0);
