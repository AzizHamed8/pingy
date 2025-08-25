const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");
const { Server } = require("socket.io");

const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = createServer((req, res) => {
    const parsedUrl = parse(req.url, true);

    // Bypass authentication for Socket.IO endpoints
    if (parsedUrl.pathname?.startsWith("/socket.io/")) {
      handle(req, res, parsedUrl);
      return;
    }

    handle(req, res, parsedUrl);
  });

  // Initialize Socket.IO server
  const io = new Server(server, {
    path: "/socket.io",
    addTrailingSlash: false,
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
    transports: ["websocket", "polling"],
    allowEIO3: true,
  });

  // Store both the HTTP server and Socket.IO instances globally
  global.httpServer = server;
  global.io = io;

  // Handle Socket.IO connections
  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    // Handle status updates
    socket.on("status_update", (data) => {
      console.log("Broadcasting status update:", data);
      // Broadcast to all clients except sender
      socket.broadcast.emit("status_update", data);
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });

  server.listen(3000, (err) => {
    if (err) throw err;
    console.log("> Ready on http://localhost:3000");
    console.log("> Socket.IO server initialized");
  });
});
