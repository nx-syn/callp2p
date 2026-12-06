const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

const rooms = new Map();

io.on('connection', (socket) => {
  socket.on('join', (roomId) => {
    if (!rooms.has(roomId)) rooms.set(roomId, new Set());
    const room = rooms.get(roomId);
    if (room.size >= 2) return socket.emit('full');
    room.add(socket.id);
    socket.join(roomId);
    socket.roomId = roomId;
    if (room.size === 2) io.to(roomId).emit('ready');
    else socket.emit('waiting');
  });

  socket.on('signal', ({ roomId, data }) => {
    socket.to(roomId).emit('signal', { data });
  });

  socket.on('disconnect', () => {
    const room = rooms.get(socket.roomId);
    if (!room) return;
    room.delete(socket.id);
    socket.to(socket.roomId).emit('peer-left');
    if (room.size === 0) rooms.delete(socket.roomId);
  });
});

const port = process.env.PORT || 3000;
server.listen(port, () => console.log('up on ' + port));
