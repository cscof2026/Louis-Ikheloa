import { Server as SocketIOServer } from 'socket.io';

export const initWebRTCSignaling = (io: SocketIOServer) => {
  io.on('connection', (socket) => {
    console.log('Socket connected:', socket.id);

    // ── WebRTC video-call signaling ─────────────────────────────────────────
    socket.on('join-room', ({ roomId, userId }) => {
      socket.join(roomId);
      socket.to(roomId).emit('user-joined', { userId, socketId: socket.id });
    });

    socket.on('signal', ({ roomId, data }) => {
      socket.to(roomId).emit('signal', { data, from: socket.id });
    });

    socket.on('leave-room', ({ roomId, userId }) => {
      socket.leave(roomId);
      socket.to(roomId).emit('user-left', { userId, socketId: socket.id });
    });

    socket.on('end-call', ({ roomId }: { roomId: string }) => {
      io.to(roomId).emit('room-ended', { roomId, reason: 'ended' });
      console.log(`Call ended in room ${roomId}`);
    });

    // ── Student → Supervisor join-request signaling ──────────────────────────
    // Student emits this when they open a room and want their supervisor to join.
    socket.on('request-to-join', ({ roomId, studentId, studentName, supervisorId }: {
      roomId: string;
      studentId: string;
      studentName: string;
      supervisorId: string;
    }) => {
      // Deliver the join request to the supervisor's personal room
      io.to(`user-${supervisorId}`).emit('incoming-join-request', {
        roomId,
        studentId,
        studentName,
      });
      console.log(`Join request from ${studentName} (${studentId}) to supervisor ${supervisorId} for room ${roomId}`);
    });

    // Supervisor accepts — notify the student's personal room to proceed
    socket.on('join-accepted', ({ roomId, studentId }: { roomId: string; studentId: string }) => {
      io.to(`user-${studentId}`).emit('join-accepted', { roomId });
      console.log(`Supervisor accepted join request for room ${roomId} (student: ${studentId})`);
    });

    // Supervisor rejects — send room-ended to student so they close the call
    socket.on('join-rejected', ({ roomId, studentId }: { roomId: string; studentId: string }) => {
      io.to(`user-${studentId}`).emit('room-ended', { roomId, reason: 'rejected' });
      console.log(`Supervisor rejected join request for room ${roomId} (student: ${studentId})`);
    });

    // ── Supervisor → Student call signaling ──────────────────────────
    socket.on('supervisor-start-meeting', ({ roomId, supervisorId, supervisorName, studentIds }: {
      roomId: string;
      supervisorId: string;
      supervisorName: string;
      studentIds: string[];
    }) => {
      studentIds.forEach(studentId => {
        io.to(`user-${studentId}`).emit('incoming-supervisor-call', {
          roomId,
          supervisorId,
          supervisorName,
        });
      });
      console.log(`Supervisor ${supervisorName} (${supervisorId}) initiated call for room ${roomId} to students:`, studentIds);
    });

    socket.on('student-accept-call', ({ roomId, supervisorId, studentId }: { roomId: string; supervisorId: string; studentId: string }) => {
      io.to(`user-${supervisorId}`).emit('supervisor-call-accepted', { roomId, studentId });
      console.log(`Student ${studentId} accepted call for room ${roomId}`);
    });

    socket.on('student-reject-call', ({ roomId, supervisorId, studentId, studentName }: { roomId: string; supervisorId: string; studentId: string; studentName?: string }) => {
      io.to(`user-${supervisorId}`).emit('supervisor-call-rejected', { roomId, studentId, studentName });
      io.to(roomId).emit('room-ended', { roomId, reason: 'rejected' });
      console.log(`Student ${studentId} rejected call for room ${roomId}`);
    });

    // ── Chat messaging ──────────────────────────────────────────────────────
    // Each authenticated user joins their own personal room so messages can
    // be delivered even if they are not actively viewing the chat screen.
    socket.on('join-user-room', ({ userId }: { userId: string }) => {
      if (userId) {
        socket.join(`user-${userId}`);
        console.log(`Socket ${socket.id} joined user room: user-${userId}`);
      }
    });

    // Relay a chat message to the recipient's personal room in real time.
    socket.on('send-message', (payload: {
      chatId: string;
      id: string;
      senderId: string;
      recipientId: string;
      senderName: string;
      recipientName: string;
      senderRole: string;
      text: string;
      createdAt: string;
    }) => {
      const { recipientId } = payload;
      if (recipientId) {
        io.to(`user-${recipientId}`).emit('new-message', payload);
      }
    });

    // ── Meeting scheduled notification ─────────────────────────────────────
    // Supervisor emits this after scheduling a meeting; the student receives
    // a 'meeting-notification' popup with title, date, time, and type.
    socket.on('meeting-scheduled', (payload: {
      studentId: string;
      supervisorName: string;
      title: string;
      date: string;
      time: string;
      type: string;
    }) => {
      const { studentId, ...rest } = payload;
      if (studentId) {
        io.to(`user-${studentId}`).emit('meeting-notification', { ...rest, studentId });
        console.log(`Meeting notification sent to student ${studentId}: "${payload.title}"`);
      }
    });

    // ── Disconnect ──────────────────────────────────────────────────────────
    socket.on('disconnect', () => {
      console.log('Socket disconnected:', socket.id);
    });
  });
};
