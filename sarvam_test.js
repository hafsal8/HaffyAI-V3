require("dotenv").config();

const { SarvamAIClient } = require("sarvamai");
const fs = require("fs");

console.log("Starting...");

const client = new SarvamAIClient({
  apiSubscriptionKey: process.env.SARVAM_API_KEY
});

async function test() {
  try {
    console.log("Loading audio...");

    const audioFile =
      fs.createReadStream("test.ogg");

    console.log("Sending to Sarvam...");

    const response =
      await client.speechToText.transcribe({
        file: audioFile,
        model: "saaras:v3",
        mode: "transcribe"
      });

    console.log("SUCCESS");
    console.log(JSON.stringify(response, null, 2));

  } catch (error) {

    console.error("ERROR:");
    console.error(error);

  }
}

test();