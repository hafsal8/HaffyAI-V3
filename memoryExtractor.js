const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

async function extractMemory(text) {

    const prompt = `
Determine whether this message contains important long-term information about the user.

Examples of important memories:
- Name
- Goals
- Preferences
- Relationships
- Hobbies
- Ongoing projects
- Education
- Career aspirations

Examples of unimportant memories:
- Greetings
- Small talk
- Temporary moods
- Generic questions

if (
    parsed.save &&
    parsed.importance === "high"
) {
    await saveMemory(...);
}

Message:
"${text}"
`;

    const response =
        await ai.models.generateContent({
            model: "gemini-2.5-flash-lite",
            contents: prompt,
        });

    return response.text;
}

module.exports = {
    extractMemory
};