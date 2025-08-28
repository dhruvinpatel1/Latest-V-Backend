var express = require('express');
const { getdiamonds, getsinglediamonds, getBuilderdata, getCompletedata, addToCart } = require('../controllers/getDataController');
const { contentType } = require('../middlewares/contentTypeMiddleware');

//router object
const router = express.Router();

// single natural diamond
router.get("/getsinglediamonds", getsinglediamonds);

router.get("/ring-builder", getBuilderdata)
router.get("/complete-ring", getCompletedata)
router.post("/create-product", addToCart)


router.use(contentType);

router.post("/getdiamonds", getdiamonds);


module.exports = router
