# ReportGen — Backend Assignment Submitted By Kritarth Shrivastava

This repository contains a small Express-based backend that accepts medical report inputs as either raw text or image files. Image inputs are processed with OCR (Tesseract) to extract text. Extracted or provided text is then passed to a report processing function that chains AI-assisted validation and structured extraction.

This README covers setup, architecture, API usage, JSON schemas, curl/Postman examples, guardrails and error handling, testing locally and with ngrok, and submission checklist.

## Quick links
- Server entry: `server.js`
- Routes: `routes/reportTextInput.js`, `routes/reportImageInput.js`
- Report processor: `functions/groqReport.js` (AI chaining & validation)

## Requirements covered

- Accepts both text and image inputs (image OCR via `tesseract.js`).
- Exposes two endpoints: `/report/textinput` and `/report/imageinput`.
- Returns JSON responses adhering to documented schemas.
- Implements error handling and guardrails for bad inputs and OCR failures.
- Organized code for clarity and reusability.

## Environment & prerequisites

- Node.js 18+ (or compatible LTS). Verify with `node -v`.
- npm (bundled with Node.js).
- On Windows, PowerShell is used for example commands in this README.

Install dependencies:

```powershell
cd f:\ReportGen
npm install
```

Optional: expose the server to the internet using ngrok for a live demo:

1. Install ngrok (https://ngrok.com/) and sign in to get an auth token.
2. Start the server: `node server.js`
3. In a separate shell run: `ngrok http 3000` and copy the HTTPS URL shown.

## Running the server locally

```powershell
# from repository root
node server.js

# Server listens on PORT env or 3000 by default
```

Visit `http://localhost:3000` (no UI, only API endpoints).

## API Overview

Base paths (POST):

- `/report/textinput` — accepts raw report text in the request body as text/plain.
- `/report/imageinput` — accepts an image file upload (form field `reportImage`) and runs OCR.

Both endpoints return a JSON object containing the processed report data and a `status` field.

### Response contract (happy path)

Inputs: documents array (internal)

Outputs (JSON):

- `status`: "ok"
- `reportSummary`: string — short AI-generated summary (if implemented by `groqReport`).
- `extractedFields`: object — keyed fields extracted from the report (diagnoses, dates, patient id, etc.).
- `rawText`: string — the text used for processing.

Error responses:

- `status`: "error"
- `reason`: string — short machine-readable reason.

### JSON Schemas

Text input request (Content-Type: text/plain)

Request body (plain text):

{
  "<raw report text>"
}

Image input request (multipart/form-data)

Form field: `reportImage` — image file (PNG/JPEG/TIFF)

Successful response schema (application/json):

{
  "status": "ok",
  "reportSummary": "string",
  "extractedFields": { "fieldName": "value", ... },
  "rawText": "string"
}

Error response schema:

{
  "status": "error",
  "reason": "string"
}

Note: `groqReport.js` may return different field keys depending on implementation. The router wraps its output and ensures `status` is present.

## Example requests

Below are example curl commands and Postman usage for both endpoints. Replace `http://localhost:3000` with your ngrok forwarding URL if using ngrok.

1) Text input (curl)

```powershell
curl -X POST "http://localhost:3000/report/textinput" -H "Content-Type: text/plain" -d @sample_report.txt
```

Or inline:

```powershell
curl -X POST "http://localhost:3000/report/textinput" -H "Content-Type: text/plain" -d "Patient: John Doe\nDOB: 1970-01-01\nFindings: ..."
```

2) Image input (curl multipart/form-data)

```powershell
curl -X POST "http://localhost:3000/report/imageinput" -F "reportImage=@C:\path\to\report.jpg"
```

Postman: create a POST request with URL `http://localhost:3000/report/imageinput`, choose `form-data` body, add a key `reportImage` of type "File" and pick an image.

## Guardrails and error handling

The code includes several guardrails:

- Missing file on `/report/imageinput` returns HTTP 400 with { status: "error", reason: "No image file uploaded." }.
- OCR failures or internal exceptions return HTTP 500 with a clear error reason.
- Text input endpoint properly reads `text/plain` body via `express.text()`.
- The routers wrap results from the report processor with `status: "ok"` on success.

## Architecture notes

- `server.js` — boots Express and mounts two routers.
- `routes/reportTextInput.js` — accepts plain text, builds `documents`, calls `groqReport.processMedicalReports`, returns JSON.
- `routes/reportImageInput.js` — accepts file upload, runs `tesseract.js` OCR on the file buffer, forwards extracted text to `groqReport.processMedicalReports` and returns JSON.
- `functions/groqReport.js` — intended place for AI chaining, validation, and structured extraction. Keep AI calls inside this module so routes remain thin.

## Sample Postman tests
