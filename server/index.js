const { Server } = require("socket.io");

const io = new Server(3000, {
  cors: { origin: "*" },
});

// Maps for storing socket <-> email
const emailToSocketIdMap = new Map();
const socketIdToEmailMap = new Map();

io.on("connection", (socket) => {
  console.log("Socket Connected:", socket.id);

  socket.on("room:join", ({ email, room }) => {
    emailToSocketIdMap.set(email, socket.id);
    socketIdToEmailMap.set(socket.id, email);

    const clients = io.sockets.adapter.rooms.get(room);
    const numClients = clients ? clients.size : 0;

    if (numClients >= 2) {
      // Room full
      socket.emit("room:full", { message: "Room is full." });
      return;
    }

    socket.join(room);
    console.log(`${email} joined room ${room}`);

    if (numClients === 0) {
      // First user waiting
      socket.emit("room:waiting", { message: "Waiting for another user to join..." });
    } else if (numClients === 1) {
      // Second user joined, notify both users
      io.to(room).emit("room:ready", { message: "Both users joined. Starting call..." });
    }
  });

  socket.on("disconnect", () => {
    const email = socketIdToEmailMap.get(socket.id);
    if (email) {
      emailToSocketIdMap.delete(email);
      socketIdToEmailMap.delete(socket.id);
    }
    console.log("Socket Disconnected:", socket.id);
  });
});

console.log("Socket.io server running on port 3000");
