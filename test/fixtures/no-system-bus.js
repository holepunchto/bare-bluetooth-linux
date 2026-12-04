const { Adapter } = require('../..')

let error = null

try {
  new Adapter()
} catch (err) {
  error = err
}

if (error === null) throw new Error('Expected Adapter construction to fail')
