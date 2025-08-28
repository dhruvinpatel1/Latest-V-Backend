const { diamondTypes } = require("../helpers/commonConstHelper");
const { diamondNModel} = require("../models/diamondModel");
const filterModel = require("../models/filterModel");
const trackAppStatus = require("../models/trackAppStatusModel");
const { tryCatchFn, httpStatusCodes } = require("./errorController");

// const getdiamonds = tryCatchFn(async (req, res, next) => {
const getFilter = tryCatchFn(async (req, res, next) => {
    const priceRange = await filterModel.findOne({ filterName: diamondTypes.NATURAL_DIAMOND }).select({ _id: 0, filterName: 0, __v: 0 });

    res.status(200).json({ success: true, status: httpStatusCodes.OK, message: "Filter fetched successfully.", result: priceRange });
})

const setFilter = async () => {
    const [priceRange] = await diamondNModel.aggregate([
        {
            $group: {
                _id: null,
                f_price_min: { $min: '$price' },
                f_price_max: { $max: '$price' },
                f_carat_min: { $min: '$carat' },
                f_carat_max: { $max: '$carat' },
                f_l_w_ratio_min: { $min: '$l_w_ratio' },
                f_l_w_ratio_max: { $max: '$l_w_ratio' },
                f_table_min: { $min: '$tablePerc' },
                f_table_max: { $max: '$tablePerc' },
                f_depth_min: { $min: '$deptPerc' },
                f_depth_max: { $max: '$deptPerc' },
            },
        },
    ]);

    if (!priceRange) {
        console.error("No price range data found.");
        await trackAppStatus.create({ last_modified: new Date().toLocaleString(), status: 500, success: false, message: "No price range data found." })
        return;
    }

    const adjustedPriceRange = {
        ...priceRange
    };

    await filterModel.updateOne(
        { filterName: diamondTypes.NATURAL_DIAMOND },
        { $set: { filterName: diamondTypes.NATURAL_DIAMOND, ...adjustedPriceRange, _id: undefined } },
        { upsert: true, strict: false }
    );
};



module.exports = { getFilter, setFilter }
