import { createServer } from 'node:http';
import { Server } from 'socket.io';

const port = Number(process.env.SIGNALING_PORT ?? 4001);
const server = createServer();
const io = new Server(server, { cors: { origin: process.env.CORS_ORIGIN ?? '*', methods: ['GET', 'POST'] } });

io.on('connection', (socket) => {
  socket.on('join-room', ({ roomId, userId } = {}) => {
    if (!roomId) return;
    socket.join(roomId);
    socket.to(roomId).emit('user-joined', { userId, socketId: socket.id });
  });
  socket.on('signal', ({ roomId, data } = {}) => {
    if (roomId) socket.to(roomId).emit('signal', { data, from: socket.id });
  });
  socket.on('leave-room', ({ roomId, userId } = {}) => {
    if (!roomId) return;
    socket.leave(roomId);
    socket.to(roomId).emit('user-left', { userId, socketId: socket.id });
  });
  socket.on('end-call', ({ roomId } = {}) => {
    if (roomId) io.to(roomId).emit('room-ended', { roomId, reason: 'ended' });
  });
  socket.on('request-to-join', ({ roomId, studentId, studentName, supervisorId } = {}) => {
    if (supervisorId) io.to(`user-${supervisorId}`).emit('incoming-join-request', { roomId, studentId, studentName });
  });
  socket.on('join-accepted', ({ roomId, studentId } = {}) => {
    if (studentId) io.to(`user-${studentId}`).emit('join-accepted', { roomId });
  });
  socket.on('join-rejected', ({ roomId, studentId } = {}) => {
    if (studentId) io.to(`user-${studentId}`).emit('room-ended', { roomId, reason: 'rejected' });
  });
  socket.on('supervisor-start-meeting', ({ roomId, supervisorId, supervisorName, studentIds } = {}) => {
    for (const studentId of studentIds ?? []) {
      io.to(`user-${studentId}`).emit('incoming-supervisor-call', { roomId, supervisorId, supervisorName });
    }
  });
  socket.on('student-accept-call', ({ roomId, supervisorId, studentId } = {}) => {
    if (supervisorId) io.to(`user-${supervisorId}`).emit('supervisor-call-accepted', { roomId, studentId });
  });
  socket.on('student-reject-call', ({ roomId, supervisorId, studentId, studentName } = {}) => {
    if (supervisorId) io.to(`user-${supervisorId}`).emit('supervisor-call-rejected', { roomId, studentId, studentName });
    if (roomId) io.to(roomId).emit('room-ended', { roomId, reason: 'rejected' });
  });
  socket.on('join-user-room', ({ userId } = {}) => {
    if (userId) socket.join(`user-${userId}`);
  });
  socket.on('send-message', (payload = {}) => {
    if (payload.recipientId) io.to(`user-${payload.recipientId}`).emit('new-message', payload);
  });
  socket.on('meeting-scheduled', ({ studentId, ...payload } = {}) => {
    if (studentId) io.to(`user-${studentId}`).emit('meeting-notification', { ...payload, studentId });
  });
});

server.listen(port, () => console.log(`Socket.IO signaling listening on http://localhost:${port}`));
