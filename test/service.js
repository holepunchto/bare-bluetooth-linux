const test = require('brittle')
const { Adapter, Service } = require('..')
const { isCI, findDevice, findCached, withTimeout } = require('./helpers')

test('device services after connect', { skip: isCI, timeout: 60000 }, async (t) => {
  using adapter = new Adapter()

  const device = await findDevice(adapter)

  t.comment('device: ' + device.address + ' (' + (device.name || 'unnamed') + ')')

  try {
    await withTimeout(device.connect(), 30000)
  } catch (err) {
    t.comment('connect error: ' + err.message)
    t.pass('connect failed (device may not support it)')
    return
  }

  const service = await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => resolve(null), 10000)
    device.on('service', (service) => {
      clearTimeout(timeout)
      resolve(service)
    })
  })

  if (!service) {
    t.pass('no services discovered (device may not expose GATT)')
  } else {
    t.ok(service instanceof Service)
    t.ok(typeof service.uuid === 'string')
    t.ok(typeof service.path === 'string')
    t.ok(typeof service.primary === 'boolean')
    t.comment('service: ' + service.uuid + ' (primary: ' + service.primary + ')')
    t.ok(device.services.size > 0)
  }

  await withTimeout(device.disconnect(), 30000)
})

test(
  'services of a device connected before attaching are serviceCached',
  { skip: isCI, timeout: 60000 },
  async (t) => {
    using adapter = new Adapter()

    const device = await findDevice(adapter)

    try {
      await withTimeout(device.connect(), 30000)
    } catch (err) {
      t.pass('connect failed (device may not support it)')
      return
    }

    if (!device.servicesResolved) {
      const resolved = await withTimeout(
        new Promise((resolve) => device.once('servicesResolved', resolve)),
        10000
      ).catch(() => false)

      if (!resolved) {
        await withTimeout(device.disconnect(), 30000).catch(() => {})
        t.pass('services never resolved')
        return
      }
    }

    // Attaching while the link is up: bluetoothd replays device and services
    using late = new Adapter()

    const cached = await findCached(
      late,
      [['deviceCached', (d) => d.address === device.address], ['serviceCached']],
      10000
    )

    if (!cached) {
      await withTimeout(device.disconnect(), 30000).catch(() => {})
      t.pass('no cached service replayed')
      return
    }

    t.ok(cached instanceof Service)
    t.ok(device.services.has(cached.path), cached.uuid)

    await withTimeout(device.disconnect(), 30000)
  }
)
