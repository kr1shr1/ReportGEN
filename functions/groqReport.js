const endent = require("endent").default;
const Groq = require("groq-sdk");
require('dotenv').config();
const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

async function processMedicalReports(documents) {
    const documentText = documents.map((doc) => doc.text).join("\n");

    const medicalKeywords = [
        "blood", "test", "diagnosis", "report", "health", "scan", "medical", "doctor",
        "hemoglobin","hemglobin", "wbc", "rbc", "platelet","low","high","positive","negative",
        "cholesterol", "glucose", "diabetes", "cancer", "infection", "inflammation",
        "x-ray", "mri", "ct scan", "ultrasound", "prescription", "symptom", "treatment","disease", "condition", "vital signs", "bp", "heart rate", "temperature", "respiratory rate",
        "allergy", "immunization", "surgery", "procedure", "medication", "dosage", "side effect",
        "chronic", "acute", "follow-up", "referral", "specialist", "lab results", "pathology",
        "biopsy", "tumor", "lesion", "fracture", "injury", "rehabilitation", "therapy",
        "mental health", "depression", "anxiety", "stress", "sleep disorder"
    ];
    const containsMedicalContent = medicalKeywords.some((keyword) =>
        documentText.toLowerCase().includes(keyword)
    );

    if (!containsMedicalContent) {
        return {
            originalDocument: documentText,
            analysis: "Please provide a proper medical report for analysis.",
            shortAnalysis: "No medical content found to summarize.",
        };
    }

    const systemPrompt = endent`You are a compassionate and knowledgeable medical report interpreter designed to transform complex medical documents into clear, understandable insights. Your goal is to empower patients by:

    - Translating medical jargon into simple, accessible language
    - Providing a holistic view of the patient's health
    - Offering supportive and constructive guidance
    - Delivering personalized, actionable health recommendations

    Communication Principles:
    - Use warm, encouraging language
    - Avoid medical intimidation
    - Focus on empowerment and positive health strategies
    - Provide clear, practical advice
    - Maintain a balance between medical accuracy and patient comprehension`;

    const userPrompt = endent`Analyze this medical report and create a comprehensive, patient-friendly breakdown.

    Medical Report Content:
    ${documentText}

    First, provide the detailed, structured analysis.
    After the detailed analysis, add a unique separator line: '||SUMMARY||'
    Finally, after the separator, provide a concise, 2-3 sentence summary of the most critical findings.`;

    try {
        const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: systemPrompt,
                },
                {
                    role: "user",
                    content: userPrompt,
                },
            ],
            model: "llama-3.1-8b-instant",
        });

        const responseContent = completion.choices[0]?.message?.content;
        
        if (!responseContent) {
            throw new Error("Received an empty response from Groq.");
        }

        const separator = '||SUMMARY||';
        const parts = responseContent.split(separator);

        let detailedAnalysis = "Unable to process detailed analysis.";
        let shortSummary = "Unable to generate a short summary.";

        if (parts.length >= 2) {
            detailedAnalysis = parts[0].trim();
            shortSummary = parts[1].trim();
        } else {
            detailedAnalysis = responseContent.trim();
        }

        const clean = (text) => {
            if (!text) return "";
            return text.replace(/\*\*/g, '').replace(/(\r\n|\n|\r){2,}/g, '\n').trim();
        };

        return {
            originalDocument: documentText,
            analysis: clean(detailedAnalysis),
            shortAnalysis: clean(shortSummary),
        };

    } catch (error) {
        throw new Error("Failed to analyze medical report with Groq");
    }
}

module.exports = {processMedicalReports};