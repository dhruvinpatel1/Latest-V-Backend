const express = require('express');
var cors = require('cors');
const getDataRoutes = require("./routes/getDataRoutes");
const getFilterRoutes = require("./routes/getFilterRoutes");
const compareRoutes = require("./routes/compareRoutes");
const { globalErrorHandler, httpStatusCodes } = require("./controllers/errorController")
const { contentType } = require('./middlewares/contentTypeMiddleware');
const compression = require('compression');

const app = express();

app.use(cors());

app.use(express.json());


// compress all responses
app.use(compression());

//rest api
app.get("/", (req, res) => {
    res.send("<h1>Welcome To Diamond Backend</h1>");
});

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));


//routes

// get data
app.use("/api/v1/data", getDataRoutes);

// get filter
app.use("/api/v1/filter", getFilterRoutes);

// compare diamonds
app.use("/api/v1/compare", compareRoutes);

// Recently diamonds
app.use("/api/v1/recently", compareRoutes);


app.all('/{*any}', (req, res) => {
    res.status(404).json({
        status: 404,
        success: false,
        message: `Can't find ${req.originalUrl} on the server!`
    });
});


app.use(globalErrorHandler);

module.exports = app;
