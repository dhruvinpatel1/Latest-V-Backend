var express = require('express');
const { getFilter, setFilter } = require('../controllers/getFilterController');

//router object
const router = express.Router();

//routing
router.get("/getfilter", getFilter);

//routing
router.get("/setfilter", setFilter);

module.exports = router