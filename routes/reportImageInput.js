const express = require('express');
const router = express.Router();
const multer = require('multer');
const Tesseract = require('tesseract.js');
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });
const groqReport = require('../functions/groqReport.js').processMedicalReports;

router.post('/', upload.single('reportImage'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ status: "error", reason: "No image file uploaded." });
    }

    try {
        const { data: { text } } = await Tesseract.recognize(
            req.file.buffer,
            'eng'
        );

        const documents = [{ text: text }];
        const result = await groqReport(documents);
        const finalOutput = {
            ...result,
            status: "ok"
        };
        res.status(200).json(finalOutput);

    } catch (error) {
        res.status(500).json({ status: "error", reason: "Failed to process the image with Tesseract." });
    }
});

module.exports = router;