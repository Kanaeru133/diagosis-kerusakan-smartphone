const createBaseModel = require('./baseModel');

module.exports = createBaseModel('damages', ['code', 'name', 'description', 'cause', 'solution']);
