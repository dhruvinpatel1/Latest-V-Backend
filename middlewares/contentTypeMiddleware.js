const { httpStatusCodes } = require("../controllers/errorController");

const contentType = (req, res, next) => {
    if (req.get("Content-Type") !== "application/json") {
        return res.status(400).json({
            status: httpStatusCodes.BAD_REQUEST,
            success: false,
            message: "Invalid content type. Expected application/json.",
        });
    }
    next();
};
module.exports = { contentType };