var express = require('express');
const { compareDiamondsData } = require('../controllers/compareController');

//router object
const router = express.Router();

//routing

//Compare diamond
router.get("/comparediamonds", compareDiamondsData);

// Recently Viewd Diamonds
router.get("/diamonds", compareDiamondsData);

module.exports = router