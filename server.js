const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

let waiting = null;

io.on('connection', socket => {
  console.log('Connected:', socket.id);

  socket.on('find', () => {
    if (waiting && waiting !== socket.id) {
      const peer = io.sockets.sockets.get(waiting);
      if (peer) {
        const room = socket.id + '#' + waiting;
        socket.join(room);
        peer.join(room);
        io.to(room).emit('matched', { room, a: waiting, b: socket.id });
        waiting = null;
      }
    } else {
      waiting = socket.id;
    }
  });

  socket.on('signal', ({ to, data }) => {
    io.to(to).emit('signal', { from: socket.id, data });
  });

  socket.on('disconnect', () => {
    if (waiting === socket.id) waiting = null;
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
