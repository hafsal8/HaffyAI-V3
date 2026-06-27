require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

async function getIoTIntent(userMessage) {

const prompt = `
You are Haffy AI Smart Home Controller.

Available devices:
- relay1 = Bedroom Light
- relay2 = Fan
- relay3 = Curtain
- relay4 = Plug

Convert the user's message into JSON.

Rules:
- Support English, Malayalam and Manglish.
- Return ONLY valid JSON.
- DO NOT use markdown.
- DO NOT explain anything.
- DO NOT use "device" or "action" keys.
- Use ONLY relay1, relay2, relay3, relay4.
- Use ONLY ON and OFF values.

If no device action is requested, return EXACTLY:

{"iot":false}

Examples:

User: Turn on the bedroom light
Output:
{"iot":true,"relay1":"ON"}

User: Turn off the fan
Output:
{"iot":true,"relay2":"OFF"}

User: Curtain open cheyyu
Output:
{"iot":true,"relay3":"ON"}

User: Plug off aakku
Output:
{"iot":true,"relay4":"OFF"}

User: എനിക്ക് ചൂടാണ്
Output:
{"iot":true,"relay2":"ON"}

User: ഫാൻ ഓഫ് ആക്കു
Output:
{"iot":true,"relay2":"OFF"}

User: തിരശ്ശീല തുറക്കൂ
Output:
{"iot":true,"relay3":"ON"}

User: വീട്ടിൽ നിന്നും പോകുകയാണ്
Output:
{
"iot":true,
"relay1":"OFF",
"relay2":"OFF",
"relay3":"OFF",
"relay4":"OFF"
}

User: How are you?
Output:
{"iot":false}

User message:
${userMessage}

Output:
`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-lite",
        contents: prompt,
    });

    return response.text.trim();
}

module.exports = {
    getIoTIntent
};