const express = require("express");
const cors = require("cors");
require("dotenv").config();
console.log("PORT:", process.env.PORT);
console.log("DB_HOST:", process.env.DB_HOST);
console.log("NODE_ENV:", process.env.NODE_ENV);
// console.log(process.env);

const db = require("./utilities/db");
const authRoutes = require("./routes/authRoute");
const astr_inputRoutes = require("./routes/astr_inputRoute");
const astroAPI_Routes = require("./routes/astroAPI_Route");
const storyModeRoute = require("./routes/storyModeRoute");
const deepDiveRoute = require("./routes/deepDiveRoute");
const profilesRoute = require("./routes/profilesRoute");
const tagsRoute = require("./routes/tagsRoute");
const exploreProfiles = require("./routes/exploreProfilesRoute");
const connectionsRoute = require("./routes/connectionsRoute");
const chatRoutes = require("./routes/chatRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");



// --- [NEW] 1. Import HTTP and Socket.io ---
const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken"); // For socket authentication
const initializeSocket = require("./socket"); // Import the new socket logic

// --- 1. Validate Environment Variables ---
const requiredEnv = [
  "DB_NAME",
  "DB_USER",
  "DB_PASSWORD",
  "DB_HOST",
  "DB_PORT",
  "PORT",
  "JWT_SECRET",
];
for (const env of requiredEnv) {
  if (!process.env[env]) {
    console.error(`FATAL ERROR: Missing required environment variable: ${env}`);
    process.exit(1);
  }
}

const app = express();
const port = process.env.PORT || 10000;

// --- [NEW] 2. Create HTTP Server explicitly ---
// (Express usually does this hidden inside app.listen, but we need access to it for Socket.io)
const server = http.createServer(app);

// --- [NEW] 3. Initialize Socket.io ---
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:3000",
  "http://localhost:5173",
  process.env.CLIENT_URL], // Add your Frontend URL here
    methods: ["GET", "POST"],
  },
});

// --- [NEW] Add Socket.io Authentication Middleware ---
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error("Authentication error: No token provided."));
  }
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      console.error("Socket authentication error:", err.message);
      return next(new Error("Authentication error: Invalid token."));
    }
    // Attach user payload to the socket object for use in event handlers
    socket.user = decoded.user;
    next();
  });
});

// --- [NEW] 4. Make 'io' global so Controllers can use it ---
global.io = io;

// --- [NEW] 5. Initialize Socket Logic from external file ---
initializeSocket(io);

// --- Helper: retry DB connection ---
const connectWithRetry = async (retries = 3, delay = 5000) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      console.log(`DB connection attempt ${attempt}/${retries}...`);
      const client = await db.getClient();
      client.release();
      console.log("DB connected successfully.");
      return;
    } catch (err) {
      console.error(`DB connection attempt ${attempt} failed:`, err.message);
      if (attempt === retries) {
        throw err; // All retries exhausted
      }
      console.log(`Retrying in ${delay / 1000}s...`);
      await new Promise((res) => setTimeout(res, delay));
    }
  }
};

const startServer = async () => {
  // Middleware (register BEFORE listening so the port opens fast)
  app.use(cors());
  app.use(express.json({ extended: false }));

  app.get("/", (req, res, next) => {
    res.status(200).json({
      status: "success",
      message: `server connected succesfully`,
    });
  });

  // Routes
  app.get('/ping', (req, res) => {
    res.status(200).send('Pong! 🏓');
  });
  app.use("/auth", authRoutes);
  app.use("/user", astr_inputRoutes);
  app.use("/user", astroAPI_Routes);
  app.use("/user", storyModeRoute);
  app.use("/user", tagsRoute); // Add the new tags route
  app.use("/user", storyModeRoute);
  app.use("/user", profilesRoute);
  app.use("/user", deepDiveRoute);
  app.use("/user", exploreProfiles);
  app.use("/user", connectionsRoute);
  app.use("/chat", chatRoutes);
  app.use("/notifications", notificationRoutes);
  app.use("/feedback", feedbackRoutes);

  // --- Start the SERVER first so Render sees the open port ---
  server.listen(port, '0.0.0.0', () => {
    console.log(`Server listening at http://localhost:${port}`);
  });

  // --- FIX 502 ERRORS ---
  server.keepAliveTimeout = 120 * 1000;
  server.headersTimeout = 120 * 1000;

  // --- THEN test DB connection with retries ---
  try {
    await connectWithRetry(3, 5000);
  } catch (err) {
    console.error("Failed to connect to DB after retries:", err);
    process.exit(1);
  }
};

startServer();

module.exports = app;