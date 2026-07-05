const fs = require("fs");
const pdf = require("pdf-parse");
const { chatWithAI } = require("../services/openaiService");
const Resume = require("../models/Resume");

const analyzeResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF resume.",
      });
    }

    const dataBuffer = fs.readFileSync(req.file.path);
    const pdfData = await pdf(dataBuffer);

    const prompt = `
You are an expert ATS resume analyzer.

Analyze this resume and return ONLY valid JSON.

Use this exact JSON format:

{
  "atsScore": 85,
  "summary": "Short overall resume summary",
  "strengths": ["Strength 1", "Strength 2", "Strength 3"],
  "weaknesses": ["Weakness 1", "Weakness 2", "Weakness 3"],
  "missingSkills": ["Skill 1", "Skill 2", "Skill 3"],
  "suggestions": ["Suggestion 1", "Suggestion 2", "Suggestion 3"]
}

Resume:
${pdfData.text}
`;

    const reply = await chatWithAI(prompt);
    const parsedAnalysis = JSON.parse(reply);

    if (req.user) {
      await Resume.create({
        user: req.user._id,
        fileName: req.file.originalname,
        atsScore: parsedAnalysis.atsScore,
        missingSkills: parsedAnalysis.missingSkills,
        suggestions: parsedAnalysis.suggestions.join(", "),
        analysisText: reply,
      });
    }

    res.json({
      success: true,
      analysis: parsedAnalysis,
    });
  } catch (error) {
    console.error("Resume Analysis Error:", error);

    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

module.exports = {
  analyzeResume,
};