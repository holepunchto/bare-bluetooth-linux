const test = require('brittle')
const {
  checkArray,
  checkBoolean,
  checkBytes,
  checkInteger,
  checkRecord,
  checkString,
  checkUuid
} = require('../lib/check')

const UUID = '0000180d-0000-1000-8000-00805f9b34fb'

test('checkBoolean accepts booleans and rejects anything else', (t) => {
  t.execution(() => checkBoolean(true, 'primary'))
  t.execution(() => checkBoolean(false, 'primary'))

  for (const value of [undefined, null, 0, 1, 'true', [], {}]) {
    t.exception.all(() => checkBoolean(value, 'primary'), /primary must be a boolean/)
  }
})

test('checkRecord accepts plain objects and rejects anything else', (t) => {
  t.execution(() => checkRecord({}, 'opts'))

  for (const value of [undefined, null, [], 'opts', 42]) {
    t.exception.all(() => checkRecord(value, 'opts'), /opts must be an object/)
  }
})

test('checkArray accepts arrays and rejects anything else', (t) => {
  t.execution(() => checkArray([], 'uuids'))
  t.execution(() => checkArray([1, 2], 'uuids'))

  for (const value of [undefined, null, {}, 'uuids', 42]) {
    t.exception.all(() => checkArray(value, 'uuids'), /uuids must be an array/)
  }
})

test('checkInteger accepts in-range integers and rejects anything else', (t) => {
  t.execution(() => checkInteger(0, 0, 0xffff, 'psm'))
  t.execution(() => checkInteger(0xffff, 0, 0xffff, 'psm'))
  t.execution(() => checkInteger(-32768, -32768, 32767, 'rssi'))

  for (const value of [undefined, null, 1.5, '1', {}]) {
    t.exception.all(() => checkInteger(value, 0, 0xffff, 'psm'), /psm must be an integer/)
  }

  for (const value of [-1, 0x10000]) {
    t.exception.all(() => checkInteger(value, 0, 0xffff, 'psm'), /psm must be from 0 to 65535/)
  }

  t.exception.all(
    () => checkInteger(32768, -32768, 32767, 'rssi'),
    /rssi must be from -32768 to 32767/
  )
})

test('checkString accepts strings and rejects anything else', (t) => {
  t.execution(() => checkString('le', 'transport'))
  t.execution(() => checkString('any string', 'localName'))

  for (const value of [undefined, null, 42, [], {}]) {
    t.exception.all(() => checkString(value, 'localName'), /localName must be a string/)
  }

  t.execution(() => checkString('le', 'transport', ['auto', 'bredr', 'le']))

  t.exception.all(
    () => checkString('lex', 'transport', ['auto', 'bredr', 'le']),
    /transport must be one of auto, bredr, le/
  )
})

test('checkUuid accepts both BlueZ spellings and rejects anything else', (t) => {
  t.execution(() => checkUuid(UUID, 'uuid'))
  t.execution(() => checkUuid(UUID.toUpperCase(), 'uuid'))
  t.execution(() => checkUuid('180d', 'uuid'))
  t.execution(() => checkUuid('2A37', 'uuid'))

  for (const value of [
    undefined,
    null,
    180,
    '180',
    '0x180d',
    '12345678',
    '0000180d00001000800000805f9b34fb',
    'not-a-uuid',
    [],
    {}
  ]) {
    t.exception.all(
      () => checkUuid(value, 'uuid'),
      /uuid must be a 128-bit or short 16-bit UUID string/
    )
  }
})

test('checkBytes accepts Uint8Arrays and rejects anything else', (t) => {
  t.execution(() => checkBytes(new Uint8Array(0), 'value'))
  t.execution(() => checkBytes(new Uint8Array([1, 2, 3]), 'value'))

  for (const value of [undefined, null, 'value', [1], new ArrayBuffer(2), new Int8Array(2)]) {
    t.exception.all(() => checkBytes(value, 'value'), /value must be a Uint8Array/)
  }
})
