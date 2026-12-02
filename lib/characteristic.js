const EventEmitter = require('bare-events')
const binding = require('../binding')
const errors = require('./errors')
const { checkBytes, checkRecord, checkString } = require('./check')

const TYPES = ['request', 'command']

module.exports = exports = class Characteristic extends EventEmitter {
  constructor(adapter, path, uuid) {
    super()
    this._adapter = adapter
    this._path = path
    this._uuid = uuid
    this._descriptors = new Map()
  }

  get descriptors() {
    return this._descriptors
  }

  get path() {
    return this._path
  }

  get uuid() {
    return this._uuid
  }

  get flags() {
    if (this._adapter._destroyed) return []
    return binding.charGetFlags(this._adapter._handle, this._path)
  }

  get mtu() {
    if (this._adapter._destroyed) return undefined
    return binding.charGetMTU(this._adapter._handle, this._path)
  }

  read() {
    if (this._adapter._destroyed) return Promise.reject(new Error('Adapter is destroyed'))
    return new Promise((resolve, reject) => {
      binding.charRead(this._adapter._handle, this._path, (err, buffer) => {
        if (err) reject(errors.READ_FAILED(err.message))
        else resolve(new Uint8Array(buffer))
      })
    })
  }

  write(value, opts = {}) {
    checkBytes(value, 'value')
    checkRecord(opts, 'opts')

    const { type } = opts
    if (type !== undefined) checkString(type, 'type', TYPES)

    if (this._adapter._destroyed) return Promise.reject(new Error('Adapter is destroyed'))

    return new Promise((resolve, reject) => {
      binding.charWrite(this._adapter._handle, this._path, value, type, (err) => {
        if (err) reject(errors.WRITE_FAILED(err.message))
        else resolve()
      })
    })
  }

  startNotify() {
    if (this._adapter._destroyed) return Promise.reject(new Error('Adapter is destroyed'))
    return new Promise((resolve, reject) => {
      binding.charStartNotify(this._adapter._handle, this._path, (err) => {
        if (err) reject(errors.NOTIFY_STATE_FAILED(err.message))
        else resolve()
      })
    })
  }

  stopNotify() {
    if (this._adapter._destroyed) return Promise.reject(new Error('Adapter is destroyed'))
    return new Promise((resolve, reject) => {
      binding.charStopNotify(this._adapter._handle, this._path, (err) => {
        if (err) reject(errors.NOTIFY_STATE_FAILED(err.message))
        else resolve()
      })
    })
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: Characteristic },
      uuid: this.uuid,
      path: this.path
    }
  }
}
