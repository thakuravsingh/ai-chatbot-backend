# 🤖 AI Chatbot Backend

A modular, production-structured **Node.js + Express + MongoDB** backend for a ChatGPT-style AI assistant powered by the **OpenRouter SDK**. Built with JWT cookie authentication, Zod input validation, rolling conversation summarisation, and per-user token quota management.

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-3E67B1?style=for-the-badge&logo=zod&logoColor=white)

---

## ✨ Key Features

- **Authentication & Security:** Password hashing with `bcrypt` (12 salt rounds), `httpOnly` JWT cookies (2-hour expiry), and strict `Zod` request validation for signup and login.
- **OpenRouter AI Integration:** Connects to LLMs via `@openrouter/sdk` with a structured system prompt and automatic chat topic generation from the first message.
- **Rolling Context Summarisation:** Automatically summarises every **20 messages** (`SUMMARY_CHUNK_SIZE = 20`) asynchronously *after* responding to the client, keeping prompt context compact without adding latency.
- **Token Usage & Rate Limiting:** Tracks prompt, completion, and total tokens per message, per chat, and per user. Enforces a rolling **5-hour token quota** (`429 Too Many Requests` when exceeded).
- **Optimised MongoDB Queries:** Compound indexes on `Chat ({ userId: 1, updatedAt: -1 })` and `Message ({ chatId: 1, createdAt: 1 }, { userId: 1, createdAt: -1 })` for fast history retrieval.
- **Cascading Deletes:** Deleting a chat removes all its messages; deleting an account cleanly removes all associated chats and messages.

---

## 📂 Project Structure

```text
Chatgpt/
├── config/
│   ├── DB.js                  # MongoDB connection
│   └── openRouter.js          # OpenRouter SDK client
├── controllers/
│   ├── chatController.js      # Chat CRUD handlers
│   ├── msgController.js       # Message fetch & AI response flow
│   └── userController.js      # Auth, profile & account deletion
├── middleWare/
│   └── authUser.js            # JWT cookie verification middleware
├── model/
│   ├── chatSchema.js          # Chat model + compound index
│   ├── msgSchema.js           # Message model + compound indexes
│   └── userSchema.js          # User model + token usage tracking
├── routes/
│   ├── chatRouter.js          # /chat endpoints
│   ├── msgRouter.js           # /msg endpoints
│   └── userRouter.js          # /user endpoints
├── services/
│   ├── openRouterService.js   # LLM completion & token extraction
│   └── summaryService.js      # Background conversation summariser
├── utils/
│   ├── chatContext.js         # System prompt & context builder
│   ├── tokenUsage.js          # Chat token accounting
│   └── userUsage.js           # User quota reset & limit checks
├── validators/
│   └── userValidate.js        # Zod schemas for signup & login
├── index.js                   # Express app entry point
└── package.json