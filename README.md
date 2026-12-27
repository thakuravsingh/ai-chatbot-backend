# 🤖 AI Chatbot Backend

A modular, production-structured **Node.js + Express + MongoDB + Redis** backend for a ChatGPT-style AI assistant powered by the **OpenRouter SDK**. Built with JWT cookie authentication, Redis-backed token blocklisting, IP & user rate limiting, rolling conversation summarisation, and Redis-enforced token quotas.

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-3E67B1?style=for-the-badge&logo=zod&logoColor=white)

---

## ✨ Key Features

- **Authentication & JWT Blocklisting:** Password hashing with `bcrypt` (12 salt rounds), `httpOnly` JWT cookies (2-hour expiry), `Zod` request validation, and **Redis JWT blocklisting** on logout/account deletion (stored with exact remaining token TTL).
- **Redis Rate Limiting:**
  - **Unauthenticated routes (`/login`, `/signup`):** 10 requests / 60 seconds per IP.
  - **Authenticated routes:** 20 requests / 60 seconds per user.
- **Redis Token Quota & Accounting:** Tracks prompt, completion, and total tokens per message, per chat, and lifetime per user in MongoDB, while enforcing a configurable rolling token window (`TOKEN_LIMIT` / `TOKEN_WINDOW_SECONDS`) in **Redis** (`429 Too Many Requests` with `retryAfter` when exceeded).
- **Optimised Request Pipeline:** Runs `Auth (JWT + Redis Blocklist)` → `Rate Limiter (Redis)` → `Token Quota Check (Redis)` → `Load User (MongoDB)` so rejected or rate-limited requests never hit the database.
- **OpenRouter AI Integration:** Connects to LLMs via `@openrouter/sdk` with a structured system prompt and automatic chat topic generation from the first message.
- **Rolling Context Summarisation:** Automatically summarises every **20 messages** (`SUMMARY_CHUNK_SIZE = 20`) asynchronously *after* responding to the client, keeping prompt context compact with zero added latency.
- **Optimised MongoDB Queries & Cascading Deletes:** Compound indexes on `Chat ({ userId: 1, updatedAt: -1 })` and `Message ({ chatId: 1, createdAt: 1 }, { userId: 1, createdAt: -1 })`, plus full cleanup of chats, messages, and Redis keys on account deletion.

---

## 📂 Project Structure

```text
Chatgpt/
├── config/
│   ├── DB.js                         # MongoDB connection
│   ├── openRouter.js                 # OpenRouter SDK client
│   └── redis.js                      # Redis client & connection
├── controllers/
│   ├── chatController.js             # Chat CRUD handlers
│   ├── msgController.js              # Message fetch, AI response & Redis token increment
│   └── userController.js             # Auth, JWT blocklist logout, profile & delete
├── middleWare/
│   ├── authUser.js                   # JWT verification + Redis blocklist check
│   ├── authenticatedRateLimiter.js   # Per-user Redis rate limiter (20 req/min)
│   ├── unauthenticatedRateLimiter.js # Per-IP Redis rate limiter (10 req/min)
│   ├── tokenUsageMiddleware.js       # Redis token quota enforcement
│   └── loadUserMiddleware.js         # Loads authenticated user from MongoDB
├── model/
│   ├── chatSchema.js                 # Chat model + compound index
│   ├── msgSchema.js                  # Message model + compound indexes
│   └── userSchema.js                 # User model + lifetime token usage
├── routes/
│   ├── chatRouter.js                 # /chat endpoints
│   ├── msgRouter.js                  # /msg endpoints
│   └── userRouter.js                 # /user endpoints
├── services/
│   ├── openRouterService.js          # LLM completion & token extraction
│   └── summaryService.js             # Async background conversation summariser
├── utils/
│   ├── chatContext.js                # System prompt & context builder
│   ├── tokenUsage.js                 # Chat token accounting
│   └── userUsage.js                  # Lifetime user token accounting
├── validators/
│   └── userValidate.js               # Zod schemas for signup & login
├── index.js                          # Express app entry point
└── package.json
