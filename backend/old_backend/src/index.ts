// Legacy Express entry point. The active REST API is backend/public/index.php;
// this file is retained for reference and is not used by the PHP backend.
import express from 'express';
import http from 'http';
import cors from 'cors';
import dotenv from 'dotenv';
import { Server as SocketIOServer } from 'socket.io';
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import studentRoutes from './routes/student.routes.js';
import meetingRoutes from './routes/meeting.routes.js';
import documentRoutes from './routes/document.routes.js';
import messageRoutes from './routes/message.routes.js';
import { initWebRTCSignaling } from './utils/webrtc.js';
import { initializeDatabase } from './config/initSchema.js';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/meetings', meetingRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/messages', messageRoutes);

initWebRTCSignaling(io);

const port = Number(process.env.PORT ?? 4000);

initializeDatabase()
  .then(() => {
    server.listen(port, () => {
      console.log(`Backend running on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error('Database initialization failed:', error);
    process.exit(1);
  });
