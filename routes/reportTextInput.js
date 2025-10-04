const express = require('express');
const router = express.Router()
const groqReport = require('../functions/groqReport.js').processMedicalReports;

router.post('/', async (req, res) => {
    try {
        const reportText = req.body;
        const documents = [{ text: reportText }];
        const result = await groqReport(documents);
        const finalOutput = {
            ...result,
            status: "ok"
        };
        res.status(200).json(finalOutput);
    } catch (error) {
        res.status(500).json({ status: "error", reason: "An internal server error occurred." });
    }
});

module.exports = router;
