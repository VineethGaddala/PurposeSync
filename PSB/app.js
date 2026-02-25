const express = require("express");
const cors = require("cors");
require('dotenv').config();

console.log(process.env.PORT) //debugging line

// Load environment variables from .env file only in development
if (process.env.NODE_ENV !== 'production') {
  require("dotenv").config();
}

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
const port = process.env.PORT;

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

const startServer = async () => {
  try {
    // --- 2. Test DB connection ---
    const client = await db.getClient();
    client.release();

    // Middleware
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

    // --- [NEW] 6. Start the SERVER (not just app) ---
    // We change 'app.listen' to 'server.listen'
    server.listen(port,'0.0.0.0', () => {
      console.log(`Server listening at http://localhost:${port}`);
    });

    // --- ADD THIS TO FIX 502 ERRORS ---
    // Render's load balancer needs connections to stay open for at least 60s.
    // We set it to 120s to be safe. 
    //remove it when cron-job is not required.
    server.keepAliveTimeout = 120 * 1000;
    server.headersTimeout = 120 * 1000;
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
};

startServer();

module.exports = app;
