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
  analysis: {
    ...analysis,
    resumeText: pdfData.text,
    jobDescription,
  },
});
  } catch (error) {
    console.error("Tailor Analyze Error:", error);

    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// Generate professional ATS-friendly resume JSON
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
You are an expert ATS resume writer.

Create a complete, submission-ready, ATS-friendly resume using the selected skills and selected keywords.

Return ONLY valid JSON. Do not include markdown. Do not include explanation.

Important rules:
- Do not invent fake job experience.
- Do not claim certifications the user does not have.
- Do not add tools as real experience unless they are reasonable from the original analysis.
- Keep the resume truthful and professional.
- Convert the output into a real resume structure, not plain advice.
- Use strong ATS-friendly bullet points.
- Include measurable impact where reasonable, but do not fabricate numbers.
- The final resume must look ready to submit to employers.

Use this exact JSON format:

{
  "atsBefore": 78,
  "atsAfter": 92,
  "skillsAdded": ["Skill 1", "Skill 2"],
  "keywordsAdded": ["Keyword 1", "Keyword 2"],
  "changesMade": [
    "Updated professional summary",
    "Added selected keywords to skills section",
    "Improved experience bullet points"
  ],
  "resume": {
    "name": "Candidate Name",
    "title": "Target Job Title",
    "location": "USA",
    "phone": "",
    "email": "",
    "linkedin": "",
    "summary": "Professional summary here",
    "skills": {
      "Operating Systems": [],
      "Networking": [],
      "Cloud & Infrastructure": [],
      "Data Center Hardware": [],
      "Monitoring & Incident Response": [],
      "Tools & Processes": [],
      "Safety & Compliance": []
    },
    "experience": [
      {
        "company": "Company Name",
        "role": "Job Title",
        "dates": "Dates",
        "bullets": [
          "Bullet 1",
          "Bullet 2"
        ]
      }
    ],
    "projects": [
      {
        "name": "Project Name",
        "dates": "Dates",
        "bullets": [
          "Bullet 1",
          "Bullet 2"
        ]
      }
    ],
    "education": [
      {
        "school": "School Name",
        "degree": "Degree",
        "dates": "Dates"
      }
    ],
    "certifications": []
  }
}

Selected Skills:
${JSON.stringify(selectedSkills || [])}

Selected Keywords:
${JSON.stringify(selectedKeywords || [])}

Original Analysis:
${JSON.stringify(analysis)}
Original Resume Text:
${analysis.resumeText || ""}

Job Description:
${analysis.jobDescription || ""}
`;

    const reply = await chatWithAI(prompt);
    const cleanReply = reply.replace(/```json|```/g, "").trim();
    const structuredResume = JSON.parse(cleanReply);

    res.json({
      success: true,
      tailoredResume: structuredResume,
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