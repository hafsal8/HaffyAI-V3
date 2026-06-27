# 🤖 Haffy AI

**Hear. Think. Remember. Control. Speak.**

Haffy AI is a WhatsApp-based AI assistant built using **Node.js**, **Google Gemini**, **Sarvam AI**, and **SQLite**. It understands voice notes, remembers users, responds intelligently, and controls IoT devices through natural language.

---

# ✨ Features

* 💬 Intelligent WhatsApp chatbot
* 🎤 Speech-to-Text using Sarvam AI (Saaras v3)
* 🗣️ Text-to-Speech using Sarvam AI (Bulbul v3)
* 🧠 Long-Term Memory
* ⚡ Automatic Memory Extraction
* 👤 Personalized User Profiles
* 🤖 Google Gemini AI Integration
* 📱 WhatsApp Integration using Baileys
* 🏠 IoT Device Control (ESP32)
* 💾 SQLite Memory Database
* 🔊 Voice Note Replies
* 🌐 English & Malayalam Support

---

# 🏗️ Architecture

```text
WhatsApp
      │
      ▼
Receive Text / Voice
      │
      ▼
Sarvam Speech-to-Text
      │
      ▼
Gemini AI
      │
      ▼
Memory Engine
      │
      ├── Short-Term Memory
      ├── Long-Term Memory
      └── Automatic Memory Extraction
      │
      ▼
IoT Decision Engine
      │
      ▼
ESP32 Smart Devices
      │
      ▼
Sarvam Text-to-Speech
      │
      ▼
WhatsApp Voice Reply
```

---

# 🛠 Tech Stack

## Backend

* Node.js

## AI

* Google Gemini 2.5 Flash

## Speech AI

* Sarvam Saaras v3 (Speech-to-Text)
* Sarvam Bulbul v3 (Text-to-Speech)

## Database

* SQLite

## WhatsApp

* Baileys

## Audio Processing

* FFmpeg

## IoT

* ESP32
* Relay Modules
* Sensors

---

# 📂 Project Structure

```text
HaffyAI/
│
├── auth_info/
├── services/
│   ├── gemini.js
│   ├── memory.js
│   ├── memoryExtractor.js
│   ├── stt.js
│   └── tts.js
│
├── memory.db
├── .env
├── index.js
├── package.json
└── README.md
```

---

# 🚀 Installation

Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/HaffyAI.git
```

Go to the project

```bash
cd HaffyAI
```

Install dependencies

```bash
npm install
```

Create a `.env` file

```env
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
SARVAM_API_KEY=YOUR_SARVAM_API_KEY
```

Run the project

```bash
node index.js
```

---

# 📱 Example Conversation

### User

Voice Note:

> "Turn on my room light."

### Haffy AI

1. Converts speech into text
2. Understands the request
3. Sends command to ESP32
4. Turns on the light
5. Replies with voice:

> "Done! Your room light has been turned on."

---

# 🧠 Memory System

### Short-Term Memory

Maintains recent conversations for contextual responses.

### Long-Term Memory

Stores important user information such as:

* Name
* Interests
* Preferences
* Goals
* Projects

### Automatic Memory Extraction

Haffy AI automatically identifies and stores meaningful information while ignoring casual conversation.

---

# 🏠 IoT Integration

Supported actions include:

* Turn lights ON/OFF
* Control fans
* Read sensor data
* Home automation
* ESP32 communication

Future support includes:

* Smart Home Dashboard
* Security Monitoring
* Appliance Automation

---

# 🌍 Vision

Haffy AI aims to become a complete AI-powered personal assistant capable of understanding users, remembering conversations, speaking naturally, and controlling real-world devices through Artificial Intelligence and IoT.

---

# 👨‍💻 Creator

**Muhammed Hafsal**

AI | Embedded Systems | IoT Developer

Focused on building intelligent systems that combine Artificial Intelligence with Embedded Technologies.

---

# 📌 Future Roadmap

* Voice Cloning
* Multi-user Memory
* AI Vision
* Smart Home Dashboard
* Cloud Synchronization
* Edge AI Support
* Mobile Application

---

# 📜 License

This project is intended for educational, research, and portfolio purposes.

---

# ⭐ Support

If you like this project, consider giving it a ⭐ on GitHub.

---

**Haffy AI**

*"Hear. Think. Remember. Control. Speak."*

Created with ❤️ by **Muhammed Hafsal**
