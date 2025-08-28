const { diamondNModel } = require("../models/diamondModel");
const { tryCatchFn, httpStatusCodes } = require("./errorController");
const Joi = require('joi');

//compare diamond
const compareDiamondsData = tryCatchFn(async (req, res, next) => {
    const { ids } = req.query;

    // Split the ids string into an array
    const diamondIds = ids.split(',');
    
    const diamondsData = await diamondNModel.find({ stockNumber: { $in: diamondIds } });

    res.status(200).json({ success: true, status: httpStatusCodes.OK, message: "Diamonds successfully retrieved.", result: diamondsData });
})

module.exports = { compareDiamondsData }
