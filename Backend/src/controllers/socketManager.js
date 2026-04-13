import { Server } from 'socket.io';

// Active connections per room: { roomId: [socketId, ...] }
let connections = {}
// Stored chat messages per room: { roomId: [{ sender, data, "socket-id-sender" }, ...] }
let messages = {}
// Track when a socket connected: { socketId: Date }
let timeOnline = {}

export const connectToSocket = (server) => {
  // Initialize Socket.IO server with permissive CORS for dev.
  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
      allowedHeaders: ["*"],
      credentials: true
    }
  });

  io.on("connection", (socket) => {
    
    console.log("SOMETHING CONNECTED");
    // --- join-call ---
    // Purpose: add this socket to a room (`path`), track join time,
    // and notify existing members. Also send chat history to the joiner.
    socket.on("join-call", (path) => {
      if (connections[path] === undefined) {
        connections[path] = []
      }
      connections[path].push(socket.id)

      timeOnline[socket.id] = new Date();

      // Notify all members of the room about the new user.
      for (let a = 0; a < connections[path].length; a++) {
        io.to(connections[path][a]).emit("user-joined", socket.id, connections[path])
      }

      // Send existing chat history (if any) to the joining socket.
      if (messages[path] !== undefined) {
        for (let a = 0; a < messages[path].length; ++a) {
          io.to(socket.id).emit("chat-message", messages[path][a]['data'],
            messages[path][a]['sender'], messages[path][a]['socket-id-sender'], messages[path][a]['id'])
        }
      }
    })

    // --- signal ---
    // Purpose: relay WebRTC signaling data from this socket to `toId`.
    socket.on("signal", (toId, message) => {
      io.to(toId).emit("signal", socket.id, message);
    })

    // --- chat-message ---
    // Purpose: store and broadcast chat messages to everyone in the sender's room.
    socket.on("chat-message", (data, sender) => {
      const [matchingRoom, found] = Object.entries(connections)
        .reduce(([room, isFound], [roomKey, roomValue]) => {
          if (!isFound && roomValue.includes(socket.id)) {
            return [roomKey, true];
          }
          return [room, isFound];
        }, ['', false]);

      if (found === true) {
        if (messages[matchingRoom] === undefined) {
          messages[matchingRoom] = []
        }

        const messageId = `${socket.id}-${Date.now()}-${Math.floor(Math.random() * 1000)}`
        messages[matchingRoom].push({ id: messageId, 'sender': sender, "data": data, "socket-id-sender": socket.id })
        console.log("message", matchingRoom, ":", sender, data)

        connections[matchingRoom].forEach((elem) => {
          io.to(elem).emit("chat-message", data, sender, socket.id, messageId)
        })
      }
    })

    socket.on('chat-message-edit', (messageId, newData) => {
      const [matchingRoom, found] = Object.entries(connections)
        .reduce(([room, isFound], [roomKey, roomValue]) => {
          if (!isFound && roomValue.includes(socket.id)) {
            return [roomKey, true];
          }
          return [room, isFound];
        }, ['', false]);

      if (found === true && messages[matchingRoom]) {
        const messageIndex = messages[matchingRoom].findIndex((msg) => msg.id === messageId && msg['socket-id-sender'] === socket.id)
        if (messageIndex !== -1) {
          messages[matchingRoom][messageIndex].data = newData
          connections[matchingRoom].forEach((elem) => {
            io.to(elem).emit('chat-message-updated', messageId, newData)
          })
        }
      }
    })

    socket.on('chat-message-delete', (messageId) => {
      const [matchingRoom, found] = Object.entries(connections)
        .reduce(([room, isFound], [roomKey, roomValue]) => {
          if (!isFound && roomValue.includes(socket.id)) {
            return [roomKey, true];
          }
          return [room, isFound];
        }, ['', false]);

      if (found === true && messages[matchingRoom]) {
        const messageIndex = messages[matchingRoom].findIndex((msg) => msg.id === messageId && msg['socket-id-sender'] === socket.id)
        if (messageIndex !== -1) {
          messages[matchingRoom].splice(messageIndex, 1)
          connections[matchingRoom].forEach((elem) => {
            io.to(elem).emit('chat-message-deleted', messageId)
          })
        }
      }
    })

    // --- disconnect ---
    // Purpose: remove socket from any rooms it belonged to and notify others.
    socket.on("disconnect", () => {
      var diffTime = Math.abs(timeOnline[socket.id] - new Date())

      for (const [key, v] of Object.entries(connections)) {
        const idx = connections[key].indexOf(socket.id)
        if (idx !== -1) { 
          // Notify other members in the same room that this user left.
          for (let a = 0; a < connections[key].length; ++a) {
            if (connections[key][a] !== socket.id) {
              io.to(connections[key][a]).emit('user-left', socket.id)
            }
          }

          // Remove socket from the room
          connections[key].splice(idx, 1)

          if (connections[key].length === 0) {
            delete connections[key]
          }
        }
      }

      // Cleanup tracking
      if (timeOnline[socket.id]) {
        delete timeOnline[socket.id]
      }
    })
  })
}

export default connectToSocket;
