# PurposeSync Backend (PSB) — Improvement Recommendations

After a deep-dive audit of every controller, model, utility, prompt, and config file, here are prioritized recommendations grouped by category.

---

## 🔴 1. Security & Reliability (Critical)

### 1.1 Missing `bcrypt` Import in [resetPassword](file:///c:/Users/vinit/Downloads/coding%20practice/PurposeSync/PSB/controllers/authController.js#155-190)
[authController.js](file:///c:/Users/vinit/Downloads/coding%20practice/PurposeSync/PSB/controllers/authController.js#L155-L189) calls `bcrypt.hash()` on line 176 but **never imports `bcrypt`**. This will crash at runtime.

```diff
 const jwt = require('jsonwebtoken');
 const crypto = require('crypto');
+const bcrypt = require('bcryptjs');
```

### 1.2 Input Validation is Missing Everywhere
No request body validation exists — any malformed payload hits the database directly.

- **Add a validation middleware** using a library like `express-validator` or `joi`
- Critical routes needing validation: signup (`email`, `password` strength), login, [askDeepDive](file:///c:/Users/vinit/Downloads/coding%20practice/PurposeSync/PSB/controllers/deepDiveController.js#48-180) (question length), chat messages (content length/sanitization)

### 1.3 Rate Limiting
Only signup has a rate limit (5/day via DB count). There is **no API-level rate limiting**.

- Add `express-rate-limit` middleware globally (e.g., 100 req/min per IP)
- Add stricter limits on expensive endpoints: `/auth/login` (brute-force protection), Deep Dive AI calls, Story Mode generation

### 1.4 JWT Token Expiry is 90 Days
All tokens expire in `90d` — if a token is compromised, the attacker has 3 months of access.

- Reduce to `7d` or `14d` and implement **refresh tokens**
- Consider token revocation (store a `token_version` in DB, increment on password change)

### 1.5 Hardcoded Reset URL
[authController.js line 127](file:///c:/Users/vinit/Downloads/coding%20practice/PurposeSync/PSB/controllers/authController.js#L127) has `http://localhost:3000/reset-password/` hardcoded.

```diff
-const resetURL = `http://localhost:3000/reset-password/${resetToken}`;
+const resetURL = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
```

### 1.6 Credit Deduction is Not Atomic
In [deepDiveController.js](file:///c:/Users/vinit/Downloads/coding%20practice/PurposeSync/PSB/controllers/deepDiveController.js#L60-L136), the credit check and deduction are two separate queries without a transaction. Under concurrent requests, a user could spend credits they don't have.

```sql
-- Use a single atomic query instead:
UPDATE users SET credits = credits - 1 
WHERE userid = $1 AND credits > 0 
RETURNING credits;
```

---

## 🟡 2. Architecture & Code Quality

### 2.1 Inconsistent DB Access Pattern
Some files use `pool.query(...)` directly (e.g., [deepDiveController.js](file:///c:/Users/vinit/Downloads/coding%20practice/PurposeSync/PSB/controllers/deepDiveController.js#L35), [creditController.js](file:///c:/Users/vinit/Downloads/coding%20practice/PurposeSync/PSB/controllers/creditController.js#L18)), while others go through models. **All DB queries should live in models**, keeping controllers focused on request/response logic.

### 2.2 Duplicate Route Registration
[app.js line 113-114](file:///c:/Users/vinit/Downloads/coding%20practice/PurposeSync/PSB/app.js#L113-L114) mounts `storyModeRoute` **twice**:

```js
app.use("/user", storyModeRoute);  // line 108
app.use("/user", storyModeRoute);  // line 113 (duplicate!)
```

### 2.3 [tansitController.js](file:///c:/Users/vinit/Downloads/coding%20practice/PurposeSync/PSB/controllers/tansitController.js) is Incomplete
The [transit controller](file:///c:/Users/vinit/Downloads/coding%20practice/PurposeSync/PSB/controllers/tansitController.js) has a placeholder comment `// Call your Gemini Logic here...` at line 60 and just returns raw context data. Also the filename has a typo: `tansit` → `transit`.

### 2.4 Missing Global Error Handler
There's no centralized error-handling middleware. If any async handler throws without a try/catch, it crashes the whole server.

```js
// Add to app.js after all routes:
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({
    status: 'error',
    message: process.env.NODE_ENV === 'production' 
      ? 'Something went wrong' 
      : err.message
  });
});
```

### 2.5 `console.log` Debug Statements in Production Code
Files like [tagsController.js line 23](file:///c:/Users/vinit/Downloads/coding%20practice/PurposeSync/PSB/controllers/tagsController.js#L23) and [SyncScoreCalculator.js line 107](file:///c:/Users/vinit/Downloads/coding%20practice/PurposeSync/PSB/utilities/SyncScore/SyncScoreCalculator.js#L107) have debug `console.log` statements. Use a proper logger like `winston` or `pino` with log levels.

### 2.6 No Test Suite
There are zero tests. Consider adding:
- **Unit tests** for deterministic logic: [tagsCalculator2.js](file:///c:/Users/vinit/Downloads/coding%20practice/PurposeSync/PSB/utilities/tagsCalculator2.js), [SyncScoreCalculator.js](file:///c:/Users/vinit/Downloads/coding%20practice/PurposeSync/PSB/utilities/SyncScore/SyncScoreCalculator.js), [interpretation.js](file:///c:/Users/vinit/Downloads/coding%20practice/PurposeSync/PSB/utilities/astro-engine/interpretation.js), [yogas.js](file:///c:/Users/vinit/Downloads/coding%20practice/PurposeSync/PSB/utilities/astro-engine/yogas.js)
- **Integration tests** for auth flow, credit deduction

---

## 🟢 3. Self-Discovery Feature Enhancements

These are the most impactful improvements for your core product mission.

### 3.1 🧘 Daily/Weekly Insight Engine (Transit-Based)
The transit controller is already half-built. Complete it as a **"Daily Cosmic Weather"** feature:
- Use current transit data + user's natal chart to generate short, personalized daily insights
- Cache the AI response per user per day (avoid redundant API calls)
- Trigger via a cron job (e.g., `node-cron`) or on first daily login
- Push notify: *"Your cosmic weather for today is ready ☀️"*

### 3.2 🎯 Goal Tracking Aligned with Planetary Periods
Add a **Goals/Intentions** module where users can set life goals and the system maps them to favorable Dasha periods:
- *"Your Jupiter sub-period starts in 3 months — ideal for education goals"*
- Track progress, send reminders during favorable transit windows

### 3.3 📊 Compatibility Deep Dive (Beyond Score)
The `SyncScoreCalculator` produces a number, but users would benefit from a **narrative explanation**:
- "Why you click" — shared resonance traits
- "Where you'll grow together" — complementary strengths/weaknesses
- "Potential friction points" — areas needing awareness
- Use Gemini to generate this explanation from the raw score data

### 3.4 🔄 Regeneration Triggers for Story Mode
Story Mode currently generates once and caches forever. Consider:
- **Annual re-generation** as Dasha periods change (the "current chapter" becomes stale)
- A "Refresh My Story" button (costs credits) for users who've gone through life changes
- Track story versions so users can compare past vs. present self

### 3.5 🧠 Journaling with AI Reflection
Add a **self-reflection journal** feature:
- Users write daily/weekly journal entries
- AI analyzes entries against their natal chart themes: *"You've been writing a lot about feeling restricted — this aligns with your current Saturn period, which is teaching you patience"*
- Over time, surface patterns: *"Your most productive weeks align with your Moon transit through your 10th house"*

### 3.6 📈 Growth Dashboard
Create a `/user/dashboard` endpoint that aggregates:
- Current Dasha period + how much time remains
- Active transits and their themes
- SWOT strengths to leverage this month
- Upcoming favorable periods for career, relationships, learning
- Credit balance and Deep Dive usage stats

### 3.7 🤝 Mentorship Matching via SyncScore
Extend the compatibility system for professional/mentorship contexts:
- Match users where one's strengths directly remedy the other's weaknesses (high `harmony` score)
- Filter by domain interest from `work_tags` and `learning_tags`

---

## 🔵 4. Performance & Scalability

### 4.1 AI Response Caching
Both Deep Dive and Story Mode make expensive Gemini API calls. Consider:
- **Story Mode**: Already cached. ✅
- **Deep Dive**: Cache common questions (e.g., "Tell me about my career") per user for 24 hours using Redis or a `deep_dive_cache` table

### 4.2 Chat History Sliding Window is Fetching Everything
In [deepDiveController.js line 79](file:///c:/Users/vinit/Downloads/coding%20practice/PurposeSync/PSB/controllers/deepDiveController.js#L79), the entire chat history is fetched and then sliced to the last 10. Instead, query only the last 10 from the database:

```sql
SELECT * FROM deep_dive_history WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10
```

### 4.3 Database Connection Pool Tuning
The pool in [db.js](file:///c:/Users/vinit/Downloads/coding%20practice/PurposeSync/PSB/utilities/db.js) has no `max`, `min`, `idleTimeoutMillis` settings — these should be tuned for your Render deployment.

### 4.4 Gemini API Key Rotation
You're using two separate keys (`GEMINI_API_KEY2` for Deep Dive, `GEMINI_API_SKEY` for Story Mode). Consider a round-robin approach with `bottleneck` (already installed) to stay within rate limits.

---

## 🟣 5. Developer Experience

### 5.1 Environment Variables Documentation
The [.env](file:///c:/Users/vinit/Downloads/coding%20practice/PurposeSync/PSB/.env) file has 15+ variables but no `.env.example` file. Create one with placeholder values and comments.

### 5.2 API Documentation
No API docs exist. Consider adding:
- `swagger-jsdoc` + `swagger-ui-express` for auto-generated docs
- Or a simple `API.md` documenting all endpoints, methods, auth requirements, and response shapes

### 5.3 Project Structure Cleanup
| Issue | Fix |
|---|---|
| [tansitController.js](file:///c:/Users/vinit/Downloads/coding%20practice/PurposeSync/PSB/controllers/tansitController.js) | Rename to `transitController.js` |
| `api packages.txt` | Move to a `docs/` folder or remove |
| [changesNeeded.txt](file:///c:/Users/vinit/Downloads/coding%20practice/PurposeSync/PSB/utilities/prompts/changesNeeded.txt) in prompts | Move to a `docs/todo.md` or remove |
| Comment `// controllers/chatController.js` at top of transit controller | Fix the misleading comment |

---

## 📋 Suggested Implementation Priority

| Priority | Item | Effort | Impact |
|---|---|---|---|
| **P0** | Fix `bcrypt` import bug | 1 min | 🔴 Crash fix |
| **P0** | Fix hardcoded reset URL | 1 min | 🔴 Security |
| **P0** | Remove duplicate route | 1 min | 🔴 Bug fix |
| **P1** | Atomic credit deduction | 30 min | 🟡 Data integrity |
| **P1** | Add input validation (express-validator) | 2-3 hrs | 🟡 Security |
| **P1** | Global error handler | 30 min | 🟡 Reliability |
| **P1** | API rate limiting | 1 hr | 🟡 Security |
| **P2** | Daily Cosmic Weather feature | 1-2 days | 🟢 Core feature |
| **P2** | Compatibility narrative (AI explanation) | 1 day | 🟢 Product value |
| **P2** | Growth Dashboard endpoint | 1 day | 🟢 Product value |
| **P3** | Journaling feature | 2-3 days | 🟢 Differentiation |
| **P3** | Goal tracking | 2-3 days | 🟢 Engagement |
| **P3** | Test suite | 2-3 days | 🔵 Quality |
