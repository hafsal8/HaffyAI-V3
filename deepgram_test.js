const fs = require("fs");

const audioBase64 = response.audios[0];

const audioBuffer = Buffer.from(
  audioBase64,
  "base64"
);

fs.writeFileSync(
  "reply.wav",
  audioBuffer
);

console.log("Saved reply.wav");