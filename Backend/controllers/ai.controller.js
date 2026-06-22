import { GoogleGenAI } from '@google/genai';

export const generateResume = async (req, res) => {
    try {
        const { formData } = req.body;
        
        // Ensure you have GEMINI_API_KEY set in .env
        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ message: "GEMINI_API_KEY is not configured in .env" });
        }

        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        
        const prompt = `
        You are an expert resume writer. Generate a professional and ATS-friendly resume based on the following details. 
        Format the resume nicely in Markdown.
        
        Name: ${formData.name}
        Email: ${formData.email}
        Phone: ${formData.phone}
        LinkedIn: ${formData.linkedin}
        GitHub: ${formData.github}
        Summary: ${formData.summary}
        
        Education: ${formData.education} at ${formData.institution} (Pass: ${formData.year}, Grade: ${formData.grades})
        Tech Stack: ${formData.techStack || 'None provided'}
        Certifications: ${formData.certifications || 'None provided'}
        
        Project Title: ${formData.projectTitle}
        Tech Used: ${formData.techUsed}
        Project Description: ${formData.description}
        
        Experience/Work: ${formData.experience}
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        const generatedText = response.text;
        
        res.status(200).json({ resumeText: generatedText });
    } catch (error) {
        console.error("AI Generation Error:", error);
        res.status(500).json({ message: error.message || "Failed to generate resume" });
    }
};

export const generateQuiz = async (req, res) => {
    try {
        const { topic, context, numQuestions = 3 } = req.body;
        
        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ message: "GEMINI_API_KEY is not configured in .env" });
        }

        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        
        const prompt = `
        You are an expert tutor. Generate a ${numQuestions}-question multiple-choice quiz based on the following specific video topic: "${topic}".
        Ensure the questions are highly relevant to this course context: "${context || 'No specific course context provided'}".
        Return the result EXACTLY as a valid JSON array of objects. Do not include markdown code blocks like \`\`\`json. 
        Each object must have the following keys:
        - "question": the question string
        - "options": an array of 4 string options
        - "correctAnswer": the numeric index (0-3) of the correct option

        Output only the JSON array.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        let generatedText = response.text;
        generatedText = generatedText.replace(/```json/gi, '').replace(/```/g, '').trim();
        const quizList = JSON.parse(generatedText);
        
        res.status(200).json({ quiz: quizList });
    } catch (error) {
        console.error("Quiz Generation Error:", error);
        res.status(500).json({ message: error.message || "Failed to generate quiz" });
    }
};
