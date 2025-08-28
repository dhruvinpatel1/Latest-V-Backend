//env import
require('dotenv').config();
const mongoose = require('mongoose');

const app = require('./app');

mongoose.connect(process.env.MONGO_URL).then((conn) => {
    console.log('DB Connection Successful');
}).catch((err) => {
    // Connection error
    console.error('Error connecting to the database:', err.message);
});

console.log("process.env.PORT", process.env.PORT);


const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
    console.log(`Server Running on mode on port ${PORT}`);
})

process.on('unhandledRejection', (err) => {
    console.log(err.name, err.message);
    console.log('Unhandled rejection occured! Shutting down...');

    // server.close(() => {
    //     process.exit(1);
    // })
})