const mongoose = require('mongoose');

//Natural
const diamondNSchema = new mongoose.Schema({
    stockNumber: { type: String, required: true },
    shape: { type: String, required: true },
    carat: { type: Number, required: true },
    clarity: { type: String, default: "" },
    color: { type: String, default: "" },
    cut: { type: String, default: "" },
    polish: { type: String, default: "" },
    symmetry: { type: String, default: "" },
    fluorescence: { type: String, default: "" },
    deptPerc: { type: Number, default: 0 },
    tablePerc: { type: Number, default: 0 },
    length: { type: Number, default: 0 },
    width: { type: Number, default: 0 },
    depth: { type: Number, default: 0 },
    l_w_ratio: { type: Number, default: 0 },
    girdle: { type: String, default: "" },
    culet: { type: String, default: "" },
    certificateNumber: { type: String, default: "" },
    lab: { type: String, required: true },
    diamondImage: { type: String, default: "" },
    diamondVideo: { type: String, default: "" },
    price: { type: Number, required: true },
    stone_type: { type: String, default: "" },
});

const diamondNModel = mongoose.model('diamondn', diamondNSchema);

module.exports = { diamondNModel };


