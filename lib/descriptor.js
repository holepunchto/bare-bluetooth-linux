const EventEmitter = require('bare-events')
const binding = require('../binding')
const errors = require('./errors')
const { checkBytes } = require('./check')

module.exports = exports = class Descriptor extends EventEmitter {
  constructor(adapter, path, uuid) {
    super()
    this._adapter = adapter
    this._path = path
    this._uuid = uuid
  }

  get path() {
    return this._path
  }

  get uuid() {
    return this._uuid
  }

  get flags() {
    if (this._adapter._destroyed) return []
    return binding.descGetFlags(this._adapter._handle, this._path)
  }

  read() {
    if (this._adapter._destroyed) return Promise.reject(new Error('Adapter is destroyed'))
    return new Promise((resolve, reject) => {
      binding.descRead(this._adapter._handle, this._path, (err, buffer) => {
        if (err) reject(errors.READ_FAILED(err.message))
        else resolve(new Uint8Array(buffer))
      })
    })
  }

  write(value) {
    checkBytes(value, 'value')

    if (this._adapter._destroyed) return Promise.reject(new Error('Adapter is destroyed'))

    return new Promise((resolve, reject) => {
      binding.descWrite(this._adapter._handle, this._path, value, (err) => {
        if (err) reject(errors.WRITE_FAILED(err.message))
        else resolve()
      })
    })
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: Descriptor },
      uuid: this.uuid,
      path: this.path
    }
  }
}
