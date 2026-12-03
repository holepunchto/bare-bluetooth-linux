const test = require('brittle')
const { Adapter, Advertisement } = require('..')
const { isCI } = require('./helpers')

test('Advertisement is exported', (t) => {
  t.is(typeof Advertisement, 'function')
  t.is(Advertisement.name, 'Advertisement')
})

test('advertisement has default properties', (t) => {
  const ad = new Advertisement()
  t.is(ad.type, 'peripheral')
  t.is(ad.localName, undefined)
  t.alike(ad.serviceUUIDs, [])
})

test('advertisement accepts options', (t) => {
  const ad = new Advertisement({
    type: 'broadcast',
    localName: 'TestDevice',
    serviceUUIDs: ['180a', '180d'],
    serviceData: { '180a': new Uint8Array([1, 2, 3]) }
  })
  t.is(ad.type, 'broadcast')
  t.is(ad.localName, 'TestDevice')
  t.alike(ad.serviceUUIDs, ['180a', '180d'])
  t.alike(ad.serviceData, { '180a': new Uint8Array([1, 2, 3]) })
})

test('advertisement validates its options', (t) => {
  t.exception.all(() => new Advertisement(null), /opts must be an object/)
  t.exception.all(() => new Advertisement({ type: 'invalid' }), /type must be one of/)
  t.exception.all(() => new Advertisement({ localName: 42 }), /localName must be a string/)
  t.exception.all(
    () => new Advertisement({ serviceUUIDs: '180d' }),
    /serviceUUIDs must be an array/
  )
  t.exception.all(() => new Advertisement({ serviceUUIDs: ['nope'] }), /uuid must be a/)
  t.exception.all(() => new Advertisement({ serviceData: [] }), /serviceData must be an object/)
  t.exception.all(
    () => new Advertisement({ serviceData: { nope: new Uint8Array() } }),
    /uuid must be a/
  )
  t.exception.all(
    () => new Advertisement({ serviceData: { '180d': 'data' } }),
    /data must be a Uint8Array/
  )
})

test('register and unregister advertisement', { skip: isCI, timeout: 10000 }, async (t) => {
  using adapter = new Adapter()

  const ad = new Advertisement({
    type: 'peripheral',
    localName: 'BareTest',
    serviceUUIDs: ['180a'],
    serviceData: { '0000180a-0000-1000-8000-00805f9b34fb': new Uint8Array([0xba, 0xde]) }
  })

  await adapter.registerAdvertisement(ad)
  t.pass('advertisement registered')

  await adapter.unregisterAdvertisement(ad)
  t.pass('advertisement unregistered')
})
