require("dotenv").config();

const { ElevenLabsClient } = require("elevenlabs");
const fs = require("fs");

const client = new ElevenLabsClient({
  apiKey: process.env.ELEVENLABS_API_KEY,
});

async function testVoice() {
  const audio = await client.textToSpeech.convert(
    "JBFqnCBsd6RMkjVDRZzb", // default voice
    {
      text: "Hello Hafsal. I am Haffy AI version 2.",
      model_id: "eleven_multilingual_v2",
    }
  );

  const chunks = [];

  for await (const chunk of audio) {
    chunks.push(chunk);
  }

  fs.writeFileSync(
    "haffy.mp3",
    Buffer.concat(chunks)
  );

  console.log("Voice generated!");
}

testVoice();