var express = require('express');
const { getFilter, getLabFilter, getNaturalFancyFilter, getGemstoneFilter, getLabFancyFilter, getOEFilter, getOELabFilter, getRingFilter, getLabRingFilter } = require('../controllers/getFilterController');

//router object
const router = express.Router();

//routing
router.get("/getfilter", getFilter);

module.exports = router