import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, canBook, isDate, nightsBetween } from '../lib/dates';
test('tres noches cruzan mes y año correctamente', () => { assert.equal(addDays('2026-12-30', 3), '2027-01-02'); assert.equal(addDays('2028-02-28', 3), '2028-03-02'); });
test('la salida no ocupa una noche y permite reservas consecutivas', () => { assert.deepEqual(nightsBetween('2026-10-01', '2026-10-04'), ['2026-10-01', '2026-10-02', '2026-10-03']); assert.equal(canBook('2026-10-01', ['2026-10-04'], '2026-09-20'), true); });
test('cualquier noche ocupada impide reservar la estancia completa', () => { for (const day of ['2026-10-01', '2026-10-02', '2026-10-03']) assert.equal(canBook('2026-10-01', [day], '2026-09-20'), false); });
test('rechaza fechas inválidas, pasadas y fuera de horizonte', () => { assert.equal(isDate('2026-02-30'), false); assert.equal(isDate('x'), false); assert.equal(canBook('2026-09-19', [], '2026-09-20'), false); assert.equal(canBook('2027-09-21', [], '2026-09-20'), false); });
test('el cambio horario no altera las tres noches', () => { assert.deepEqual(nightsBetween('2026-10-24', '2026-10-27'), ['2026-10-24', '2026-10-25', '2026-10-26']); });
