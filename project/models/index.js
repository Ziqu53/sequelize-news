const path = require('path');
const createStore = require('./store');

module.exports = createStore(path.join(__dirname, '..', 'database.sqlite'));
