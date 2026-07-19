import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, Video, Mic, MicOff, Volume2, VolumeX, WifiOff } from 'lucide-react';
import { io, Socket } from 'socket.io-client';

const SIGNALING_SERVER = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000';

interface VideoCallModalProps {
  roomId: string;
  onClose: () => void;
}

export function VideoCallModal({ roomId, onClose }: VideoCallModalProps) {
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const peerRef = useRef<RTCPeerConnection | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const socket = useMemo(() => io(SIGNALING_SERVER, { transports: ['websocket'] }), []);

  useEffect(() => {
    socketRef.current = socket;
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    });
    peerRef.current = pc;

    const initMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (localVideoRef.current) localVideoRef.current.srcObject = stream;

        stream.getTracks().forEach((track) => pc.addTrack(track, stream));
      } catch (error) {
        console.error('Could not access camera/microphone', error);
        setConnectionError('Unable to access your camera or microphone. Please allow permissions and reload.');
      }
    };

    initMedia();

    pc.ontrack = (event) => {
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = event.streams[0];
      }
    };

    pc.onicecandidate = (event) => {
      if (event.candidate && socketRef.current) {
        socketRef.current.emit('signal', {
          roomId,
          data: { type: 'candidate', candidate: event.candidate },
        });
      }
    };

    socket.on('connect', () => {
      socket.emit('join-room', { roomId, userId: socket.id });
      setIsConnected(true);
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    socket.on('user-joined', async () => {
      if (!pc.connectionState || pc.connectionState === 'closed') return;
      try {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit('signal', { roomId, data: { type: 'offer', sdp: offer } });
      } catch (error) {
        console.error('Error creating offer', error);
      }
    });

    socket.on('signal', async ({ data }: { data: any }) => {
      if (!pc) return;
      try {
        if (data.type === 'offer') {
          await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          socket.emit('signal', { roomId, data: { type: 'answer', sdp: answer } });
        } else if (data.type === 'answer') {
          await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
        } else if (data.type === 'candidate') {
          await pc.addIceCandidate(new RTCIceCandidate(data.candidate));
        }
      } catch (error) {
        console.error('Error handling signal', error);
      }
    });

    return () => {
      socket.emit('leave-room', { roomId, userId: socket.id });
      socket.disconnect();
      pc.getSenders().forEach((sender) => sender.track?.stop());
      pc.close();
      peerRef.current = null;
    };
  }, [roomId, socket]);

  const toggleAudio = () => {
    const tracks = localVideoRef.current?.srcObject instanceof MediaStream ? localVideoRef.current.srcObject.getAudioTracks() : [];
    tracks.forEach((track) => {
      track.enabled = !track.enabled;
      setIsMuted(!track.enabled);
    });
  };

  const toggleVideo = () => {
    const tracks = localVideoRef.current?.srcObject instanceof MediaStream ? localVideoRef.current.srcObject.getVideoTracks() : [];
    tracks.forEach((track) => {
      track.enabled = !track.enabled;
      setIsVideoEnabled(track.enabled);
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="relative w-full max-w-3xl rounded-3xl overflow-hidden bg-slate-900 shadow-2xl">
        <div className="p-4 flex items-center justify-between bg-slate-950 text-white">
          <div>
            <div className="font-semibold">Live Video Call</div>
            <div className="text-xs text-slate-400">Room: {roomId}</div>
          </div>
          <button onClick={onClose} className="rounded-full p-2 bg-slate-800 hover:bg-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 p-4 bg-slate-900">
          <div className="rounded-3xl overflow-hidden bg-black border border-slate-800">
            <video ref={localVideoRef} autoPlay muted playsInline className="w-full h-[320px] object-cover" />
            <div className="p-3 text-sm text-slate-300">Your video</div>
          </div>

          <div className="rounded-3xl overflow-hidden bg-black border border-slate-800">
            <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-[320px] object-cover bg-slate-950" />
            <div className="p-3 text-sm text-slate-300">Remote video</div>
          </div>
        </div>

        <div className="p-4 bg-slate-950 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1 text-slate-300 text-sm">
            <div>Status: {isConnected ? 'Connected' : 'Connecting...'}</div>
            {connectionError && <div className="text-rose-400">{connectionError}</div>}
          </div>
          <div className="flex items-center gap-3">
            <button onClick={toggleAudio} className="inline-flex items-center gap-2 rounded-2xl bg-slate-800 px-4 py-2 text-slate-200 hover:bg-slate-700">
              {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />} {isMuted ? 'Unmute' : 'Mute'}
            </button>
            <button onClick={toggleVideo} className="inline-flex items-center gap-2 rounded-2xl bg-slate-800 px-4 py-2 text-slate-200 hover:bg-slate-700">
              <Video className="w-4 h-4" /> {isVideoEnabled ? 'Hide' : 'Show'} Camera
            </button>
            <button onClick={onClose} className="inline-flex items-center gap-2 rounded-2xl bg-red-600 px-4 py-2 text-white hover:bg-red-700">
              <VolumeX className="w-4 h-4" /> Leave call
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
