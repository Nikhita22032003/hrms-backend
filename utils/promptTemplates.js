module.exports = {
resumeCompare: (resumeText, jobDescription) => `You are an HR assistant. Compare the resume to the job description and output JSON with keys: skills (array), experienceSummary (string), education (string), matchScore (number 0-100), suggestions (array).\nResume:\n${resumeText}\nJob Description:\n${jobDescription}`,


feedbackPrompt: (feedbackText) => `Perform sentiment analysis for the following employee feedback. Return JSON with sentiment: Positive|Neutral|Negative, score: 0-1, summary, actionItems (array). Feedback: ${feedbackText}`,


jobDescriptionPrompt: ({ role, skills, level, extra }) => `Generate a professional job description for role: ${role}. Required skills: ${skills}. Experience level: ${level}. Extra details: ${extra}. Provide: title, summary, responsibilities (bullet list), requirements (bullet list), niceToHave.`
};