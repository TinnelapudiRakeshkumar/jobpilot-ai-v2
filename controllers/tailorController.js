const fs = require("fs");
const pdf = require("pdf-parse");
const { chatWithAI } = require("../services/openaiService");

// Analyze resume against job description
const analyzeTailor = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF resume.",
      });
    }

    const { jobDescription } = req.body;

    if (!jobDescription) {
      return res.status(400).json({
        success: false,
        message: "Job description is required.",
      });
    }

    const dataBuffer = fs.readFileSync(req.file.path);
    const pdfData = await pdf(dataBuffer);

    const prompt = `
You are an expert ATS resume tailoring assistant.

Compare the resume with the job description.

Return ONLY valid JSON. Do not include markdown or explanation.

Rules:
- Do not invent fake experience.
- Only suggest skills that are reasonable based on the resume.
- Identify missing skills and missing keywords from the job description.
- Explain where each missing skill should be added.
- The user will choose which skills and keywords to add later.

Use this exact JSON format:

{
  "atsMatchScore": 78,
  "existingSkills": ["Skill 1", "Skill 2"],
  "missingSkills": [
    {
      "skill": "Docker",
      "importance": "High",
      "addTo": ["Skills", "Experience"]
    }
  ],
  "missingKeywords": ["Keyword 1", "Keyword 2"],
  "recommendations": ["Recommendation 1", "Recommendation 2"]
}

Resume:
${pdfData.text}

Job Description:
${jobDescription}
`;

    const reply = await chatWithAI(prompt);
    const cleanReply = reply.replace(/```json|```/g, "").trim();
    const analysis = JSON.parse(cleanReply);

    res.json({
      success: true,
      analysis,
    });
  } catch (error) {
    console.error("Tailor Analyze Error:", error);

    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// Generate tailored resume using selected skills/keywords
const generateTailoredResume = async (req, res) => {
  try {
    const { analysis, selectedSkills, selectedKeywords } = req.body;

    if (!analysis) {
      return res.status(400).json({
        success: false,
        message: "Analysis is required.",
      });
    }

    const prompt = `
You are an expert resume writer.

Create a tailored resume improvement draft using only the selected skills and selected keywords.

Rules:
- Do not invent fake job experience.
- Do not claim certifications or tools the user never used.
- Only add selected skills and keywords naturally.
- Rewrite professionally for ATS.
- Keep the resume truthful.
- Make the language strong, clear, and job-specific.

Include these sections:

1. Updated Professional Summary
2. Updated Skills Section
3. Updated Experience Bullet Points
4. Final Resume Tailoring Recommendations

Selected Skills:
${JSON.stringify(selectedSkills || [])}

Selected Keywords:
${JSON.stringify(selectedKeywords || [])}

Original Analysis:
${JSON.stringify(analysis)}
`;

    const tailoredResume = await chatWithAI(prompt);

    res.json({
      success: true,
      tailoredResume,
    });
  } catch (error) {
    console.error("Tailor Generate Error:", error);

    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

module.exports = {
  analyzeTailor,
  generateTailoredResume,
};