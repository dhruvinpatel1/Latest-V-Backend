const mongoose = require('mongoose');

const filterSchema = new mongoose.Schema({});

const filterModel = mongoose.model('filter', filterSchema);

module.exports =  filterModel ;