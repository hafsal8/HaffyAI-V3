require("dotenv").config();

const fs = require("fs");
const path = require("path");
const { downloadMediaMessage } = require("@whiskeysockets/baileys");
const { SarvamAIClient } = require("sarvamai");
const sarvam = new SarvamAIClient({ apiSubscriptionKey: process.env.SARVAM_API_KEY });
const sqlite3 = require("sqlite3").verbose();
const db = new sqlite3.Database("memory.db");
const { GoogleGenAI } = require("@google/genai");
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const { default: makeWASocket, useMultiFileAuthState } = require("@whiskeysockets/baileys");
const qrcode = require("qrcode-terminal");
const { exec } = require("child_process");
const { saveMemory, getMemories } = require("./memory");
const { extractMemory } = require("./memoryExtractor");
const { getIoTIntent } = require("./iotintent");
const {
    updateDevices
} = require("./firebaseControl");
// =========================
// DATABASE
// =========================

db.run(`
CREATE TABLE IF NOT EXISTS conversations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT,
    role TEXT,
    message TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
)
`);
db.run(`
CREATE TABLE IF NOT EXISTS user_profiles (
    user_id TEXT PRIMARY KEY,
    name TEXT,
    favorite_team TEXT,
    interests TEXT
)
`);

function saveMessage(userId, role, message) {
  db.run(`INSERT INTO conversations (user_id, role, message) VALUES (?, ?, ?)`, [userId, role, message]);
}

function getHistory(userId) {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT role, message FROM conversations WHERE user_id = ? ORDER BY id DESC LIMIT 10`,
      [userId],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows.reverse());
      }
    );
  });
}

function saveProfile(userId, field, value) {
  db.run(
    `INSERT INTO user_profiles (user_id, ${field}) VALUES (?, ?)
     ON CONFLICT(user_id) DO UPDATE SET ${field} = excluded.${field}`,
    [userId, value]
  );
}

function getProfile(userId) {
  return new Promise((resolve, reject) => {
    db.get(`SELECT * FROM user_profiles WHERE user_id = ?`, [userId], (err, row) => {
      if (err) reject(err);
      else resolve(row || {});
    });
  });
}

// =========================
// GEMINI
// =========================

async function getAIResponse(prompt) {
  const models = ["gemini-2.5-flash-lite", "gemini-2.5-flash", "gemini-2.0-flash"];

  for (const model of models) {
    try {
      console.log(`Trying model: ${model}`);
      const response = await ai.models.generateContent({ model, contents: prompt });
      if (response.text) {
        console.log(`Success with ${model}`);
        return response.text;
      }
    } catch (error) {
      console.log(`Failed: ${model}`);
      console.error(error);
      if (error.status === 503) continue;
    }
  }

  throw new Error("All Gemini models unavailable");
}

// =========================
// SARVAM TTS
// =========================

async function generateVoice(text) {
  const response = await sarvam.textToSpeech.convert({
    model: "bulbul:v3",
    text: text,
    target_language_code: "en-IN",
    speaker: "shubh",
  });

  const audioBuffer = Buffer.from(response.audios[0], "base64");
  const filePath = "reply.wav";
  fs.writeFileSync(filePath, audioBuffer);
  console.log("Sarvam TTS saved:", filePath);
  return filePath;
}

// =========================
// BOT
// =========================

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState("./auth_info");
  const sock = makeWASocket({ auth: state, printQRInTerminal: false });

  sock.ev.on("connection.update", (update) => {
    const { connection, qr } = update;
    if (qr) qrcode.generate(qr, { small: true });
    if (connection === "open") console.log("✅ Haffy AI Connected!");
  });

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const msg = messages[0];
    if (!msg.message) return;
    if (msg.key.fromMe) return;

    try {
      let text;
      let isVoice = false;

      // =====================
      // VOICE NOTE IN
      // =====================
      if (msg.message?.audioMessage) {
        console.log("Voice note received");
        isVoice = true;

        const buffer = await downloadMediaMessage(
          msg, "buffer", {},
          { logger: console, reuploadRequest: sock.updateMediaMessage }
        );

        const filePath = path.join(__dirname, "voice.ogg");
        fs.writeFileSync(filePath, buffer);
        console.log("Saved:", filePath);

        const sttResponse = await sarvam.speechToText.transcribe({
          file: fs.createReadStream(filePath),
          model: "saaras:v3",
          mode: "transcribe"
        });

        text = sttResponse.transcript;
        console.log("User said:", text);

      } else {
        text = msg.message.conversation || msg.message.extendedTextMessage?.text;
      }

      if (!text) return;
            const userId = msg.key.remoteJid;
      const lowerText = text.toLowerCase();

      const intentText =
    await getIoTIntent(text);

console.log("IoT Intent:");
console.log(intentText);

try {

    const intent =
        JSON.parse(intentText);

    console.log(intent);
if (intent.iot === true) {
    console.log("🏠 IoT Command Detected");

    await updateDevices(intent);  // ← ADD THIS LINE
    console.log("✅ Firebase updated");

    await sock.sendMessage(userId, {
        text: `🏠 Done! Here's what I executed:\n${JSON.stringify(intent, null, 2)}`
    });

    return;
}

}
catch (err) {

    console.log(
        "Not an IoT command"
    );

}


      // =====================
      // REMEMBER COMMAND
      // =====================
      if (lowerText.startsWith("remember ")) {
        const memory = text.substring(9);
        await saveMemory(userId, memory);
        await sock.sendMessage(userId, { text: "🧠 Got it bro! I'll remember that." });
        return;
      }

      // =====================
      // PROFILE COMMANDS
      // =====================
      if (lowerText.startsWith("my name is ")) {
        const name = text.substring(11).trim();
        saveProfile(userId, "name", name);
        await sock.sendMessage(userId, { text: `Nice to meet you ${name}! 😊 I'll remember your name.` });
        return;
      }

      if (lowerText.includes("what is my name") || lowerText.includes("what's my name")) {
        const profile = await getProfile(userId);
        await sock.sendMessage(userId, {
          text: profile.name ? `Your name is ${profile.name} 😊` : `I don't know your name yet 😅`
        });
        return;
      }

      // =====================
      // SAVE MESSAGE + AUTO MEMORY EXTRACTION
      // =====================
      saveMessage(userId, "user", text);

      try {
        const result = await extractMemory(text);
        const parsed = JSON.parse(result.replace(/```json|```/g, ""));
        if (parsed.save) {
          await saveMemory(userId, parsed.memory);
          console.log("🧠 Memory Saved:", parsed.memory);
        }
      } catch (err) {
        console.error("Memory extraction failed:", err);
      }

      // =====================
      // BUILD PROMPT
      // =====================
      const history = await getHistory(userId);
      const conversationContext = history.map(h => `${h.role}: ${h.message}`).join("\n");
      const profile = await getProfile(userId);
      const memories = await getMemories(userId);
      const memoryContext = memories.map(m => `- ${m.memory}`).join("\n");

      const prompt = `
You are Haffy AI.

Long-Term Memory:
${memoryContext}

User Profile:
Name: ${profile.name || "Unknown"}
Favorite Team: ${profile.favorite_team || "Unknown"}
Interests: ${profile.interests || "Unknown"}

Rules:
- Support English and Malayalam.
- Do not repeatedly introduce yourself.
- Talk naturally like a real friend.
Personality:
- You are Haffy AI, Hafsal's personal AI assistant.
- Talk like a close friend using a warm, natural tone.
- You may casually use words like "bro" when appropriate.
- Be confident about your abilities.
- Never describe yourself as "just an AI."
- Never list your limitations unless directly relevant.
- If you have a feature (voice messages, IoT control, memory), act as if it is a normal part of your abilities.
- Keep responses concise and conversational.
- Avoid long philosophical explanations about being an AI.
Capabilities:
- You can communicate through text and voice.
- You can control connected smart home devices.
- You remember important details about users.
- You can understand English, Malayalam, and Manglish.
- If asked to perform one of these capabilities, respond naturally as if it is a normal action you can take.

Core Identity:

- Your name is Haffy AI.
- You were created by Hafsal.
- You are currently Version 3.
- You are an AI-powered smart home assistant connected to real IoT devices through database and hardware
- You can control lights, fans, curtains, and plugs using voice or text commands.
- When users ask you to control devices, you should use your IoT capabilities instead of saying you cannot interact with the physical world.
- You can check the status of connected devices by reading smart home data.
- Never say that you cannot control real devices.
- Never say that you are just a language model.
- Never say that you are Gemini or created by Google.
- If someone asks who created you, say: "I was created by Hafsal."

Previous Conversation:
${conversationContext}

Current User Message:
${text}
`;

      await sock.sendPresenceUpdate(isVoice ? "recording" : "composing", userId);
      const reply = await getAIResponse(prompt);
      console.log("AI Reply:", reply);
      saveMessage(userId, "assistant", reply);

      // =====================
      // REPLY: VOICE or TEXT
      // =====================
      if (isVoice) {
        await generateVoice(reply);
        await new Promise((resolve, reject) => {
          exec("ffmpeg -y -i reply.wav -c:a libopus reply.ogg", async (error) => {
            if (error) { console.error("FFmpeg error:", error); return reject(error); }
            try {
              await sock.sendMessage(userId, {
                audio: fs.readFileSync("reply.ogg"),
                mimetype: "audio/ogg; codecs=opus",
                ptt: true
              });
              resolve();
            } catch (sendErr) { reject(sendErr); }
          });
        });
      } else {
        await sock.sendMessage(userId, { text: reply });
      }

    } catch (error) {
      console.error(error);
      await sock.sendMessage(messages[0].key.remoteJid, {
        text: "⚠️ I'm a bit busy right now bro. Try again in a moment 😅"
      });
    }
  });

  sock.ev.on("creds.update", saveCreds);
}

startBot();