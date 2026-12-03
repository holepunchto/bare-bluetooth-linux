const os = require('bare-os')
const { Adapter } = require('..')

exports.isCI = !!os.getEnv('CI')

// Set by test/vhci.sh: D-Bus paths of two virtual controllers wired together
exports.vhci =
  os.getEnv('BT_VHCI_A') && os.getEnv('BT_VHCI_B')
    ? { a: os.getEnv('BT_VHCI_A'), b: os.getEnv('BT_VHCI_B') }
    : null

// For tests that only need some device, whether bluetoothd already held it or
// just heard it
exports.onAnyDevice = function onAnyDevice(adapter, fn) {
  adapter.on('device', fn)
  adapter.on('deviceCached', fn)
}

// The first device heard, cached or not
exports.findDevice = async function findDevice(adapter) {
  const found = new Promise((resolve) => exports.onAnyDevice(adapter, resolve))
  await adapter.startDiscovery()
  const device = await found
  await adapter.stopDiscovery()
  return device
}

// BlueZ never answers Connect for a peer that vanished (rotating random
// address), so a bare await would hang until the test runner kills the test
exports.withTimeout = function withTimeout(promise, ms) {
  let timer
  const timeout = new Promise((resolve, reject) => {
    timer = setTimeout(reject, ms, new Error('gave up after ' + ms + ' ms'))
  })
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer))
}

exports.findCached = function findCached(adapter, steps, ms) {
  const found = new Promise((resolve) => {
    const walk = (emitter, i) => {
      const [event, match] = steps[i]
      emitter.on(event, (next) => {
        if (match && !match(next)) return
        if (i + 1 === steps.length) resolve(next)
        else walk(next, i + 1)
      })
    }
    walk(adapter, 0)
  })
  return exports.withTimeout(found, ms).catch(() => null)
}

exports.poweredAdapter = function poweredAdapter() {
  const adapter = new Adapter()
  let powered = false

  try {
    // Powers the controller on, unless Bluetooth is off on the device itself
    adapter.powered = true
    powered = adapter.powered
  } catch {
    // BlueZ refused outright, so it stays off
  }

  adapter.destroy()
  return powered
}
