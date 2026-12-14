const express = require("express");
const app = express();
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

let roomList = ['Green Room'];

// Client input is untrusted, and a throw inside a handler would crash the server.
const MAX_ROOMS = 100;
const MAX_TEXT = 200;
const isText = (value) => typeof value === "string" && value.trim().length > 0 && value.length <= MAX_TEXT;

io.on("connection", (socket) => {
  console.log(`User Connected: ${socket.id}`);

  socket.on("get_room_list", () => {
    console.log('get room list');
    socket.emit('room_list', roomList);
  });

  socket.on("create_room", (data) => {
    if (!isText(data)) return;
    if (roomList.includes(data)) return socket.join(data);
    if (roomList.length >= MAX_ROOMS) return;
    console.log('create room:', data)
    socket.join(data);
    roomList = [...roomList, data];
    console.log('updated room list:', roomList)
    io.emit('room_list', roomList);
  });

  socket.on("join_room", (data) => {
    if (!isText(data) || !roomList.includes(data)) return;
    console.log('join room', data)
    socket.join(data);
  });

  socket.on("send_message", (data) => {
    // Only to a room this socket has joined.
    if (!data || !isText(data.room) || !socket.rooms.has(data.room)) return;
    console.log('send message', data)
    socket.to(data.room).emit("receive_message", data);
  });
});

server.listen(3001, () => {
  console.log("SERVER IS RUNNING");
});
