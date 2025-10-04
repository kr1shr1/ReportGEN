const express = require('express');
const app = express();
const reportTextInputRouter = require('./routes/reportTextInput.js');
const  reportImageInputRouter = require('./routes/reportImageInput.js');

app.use(express.text());
app.use('/report/textinput', reportTextInputRouter);
app.use('/report/imageinput', reportImageInputRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`website is running on http://localhost:${PORT}`);
});