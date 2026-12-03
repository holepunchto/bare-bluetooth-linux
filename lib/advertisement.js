const { checkArray, checkBytes, checkRecord, checkString, checkUuid } = require('./check')

const TYPES = ['peripheral', 'broadcast']

module.exports = exports = class Advertisement {
  constructor(opts = {}) {
    checkRecord(opts, 'opts')

    const { type = 'peripheral', localName, serviceUUIDs = [], serviceData = {} } = opts

    checkString(type, 'type', TYPES)
    if (localName !== undefined) checkString(localName, 'localName')
    checkArray(serviceUUIDs, 'serviceUUIDs')
    for (const uuid of serviceUUIDs) checkUuid(uuid, 'uuid')
    checkRecord(serviceData, 'serviceData')
    for (const [uuid, data] of Object.entries(serviceData)) {
      checkUuid(uuid, 'uuid')
      checkBytes(data, 'data')
    }

    this._type = type
    this._localName = localName
    this._serviceUUIDs = serviceUUIDs
    this._serviceData = serviceData
  }

  get type() {
    return this._type
  }

  get localName() {
    return this._localName
  }

  get serviceUUIDs() {
    return this._serviceUUIDs
  }

  get serviceData() {
    return this._serviceData
  }

  [Symbol.for('bare.inspect')]() {
    return {
      __proto__: { constructor: Advertisement },
      type: this.type,
      localName: this.localName,
      serviceUUIDs: this.serviceUUIDs,
      serviceData: this.serviceData
    }
  }
}
