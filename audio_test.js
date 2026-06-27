require("dotenv").config();

const fs = require("fs");
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

async function testAudio() {
  const audioBytes = fs.readFileSync("test3.ogg");

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [
      {
        text: "Transcribe this audio exactly."
      },
      {
        inlineData: {
          mimeType: "audio/ogg",
          data: audioBytes.toString("base64"),
        },
      },
    ],
  });

  console.log(response.text);
}

testAudio().catch(console.error);