import React, { useEffect, useRef, useState } from 'react';
import { X, Video, Mic, MicOff, VideoOff, PhoneOff, UserCheck, Loader2, PhoneCall } from 'lucide-react';
import { getSocket } from '../services/socket';

interface VideoCallModalProps {
  roomId: string;
  onClose: () => void;
  /** If set, the modal is opened by a student and will notify their supervisor */
  studentContext?: {
    studentId: string;
    studentName: string;
    supervisorId: string;
  };
  remoteUserName?: string;
}

const ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun3.l.google.com:19302' },
  ],
};

export function VideoCallModal({ roomId, onClose, studentContext, remoteUserName }: VideoCallModalProps) {
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const peerRef = useRef<RTCPeerConnection | null>(null);
  const pendingCandidatesRef = useRef<RTCIceCandidateInit[]>([]);

  // Stable refs for callbacks/props to avoid useEffect re-runs
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  const studentContextRef = useRef(studentContext);
  useEffect(() => { studentContextRef.current = studentContext; }, [studentContext]);

  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'failed' | 'disconnected'>('connecting');
  const [hasRemoteVideo, setHasRemoteVideo] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [callEndMessage, setCallEndMessage] = useState<string | null>(null);
  const [waitingForPeer, setWaitingForPeer] = useState(true);
  const [cameraWarning, setCameraWarning] = useState<string | null>(null);

  // Dedicated effect for attaching local stream to video element
  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
      localVideoRef.current.muted = true;
      localVideoRef.current.play().catch(e => console.warn('Local play:', e));
    }
  }, [localStream, isVideoEnabled]);

  // Dedicated effect for attaching remote stream to video element
  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
      remoteVideoRef.current.play().catch(e => console.warn('Remote play:', e));
    }
  }, [remoteStream, hasRemoteVideo]);

  // Function to terminate call and notify all parties
  const handleEndCall = () => {
    try {
      const socket = getSocket();
      socket.emit('end-call', { roomId });
    } catch (e) {
      console.warn('Error emitting end-call:', e);
    }
    onCloseRef.current();
  };

  // Main WebRTC Lifecycle — strictly runs ONLY on roomId change
  useEffect(() => {
    let isCancelled = false;
    const socket = getSocket();

    const pc = new RTCPeerConnection(ICE_SERVERS);
    peerRef.current = pc;

    // ── Remote Track Listener ──────────────────────────────────────────────────
    pc.ontrack = (event) => {
      console.log('WebRTC ontrack received:', event.track.kind, event.streams);
      const stream = (event.streams && event.streams[0]) ? event.streams[0] : new MediaStream([event.track]);
      setRemoteStream(stream);
      setHasRemoteVideo(true);
      setWaitingForPeer(false);
      setConnectionStatus('connected');
    };

    // ── Local ICE Candidates ───────────────────────────────────────────────────
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit('signal', {
          roomId,
          data: { type: 'candidate', candidate: event.candidate.toJSON() },
        });
      }
    };

    pc.onconnectionstatechange = () => {
      console.log('Peer connection state:', pc.connectionState);
      if (pc.connectionState === 'connected') {
        setConnectionStatus('connected');
        setWaitingForPeer(false);
      } else if (pc.connectionState === 'failed') {
        setConnectionStatus('failed');
      } else if (pc.connectionState === 'disconnected') {
        setConnectionStatus('disconnected');
      }
    };

    pc.oniceconnectionstatechange = () => {
      console.log('ICE connection state:', pc.iceConnectionState);
      if (pc.iceConnectionState === 'connected' || pc.iceConnectionState === 'completed') {
        setConnectionStatus('connected');
        setWaitingForPeer(false);
      }
    };

    // Flush queued ICE candidates
    const flushPendingCandidates = async () => {
      while (pendingCandidatesRef.current.length > 0) {
        const candidate = pendingCandidatesRef.current.shift();
        if (candidate) {
          try {
            await pc.addIceCandidate(new RTCIceCandidate(candidate));
          } catch (e) {
            console.warn('Error adding queued ICE candidate:', e);
          }
        }
      }
    };

    // Rejoin room on reconnect
    const handleSocketReconnect = () => {
      console.log('Socket reconnected — rejoining room', roomId);
      socket.emit('join-room', { roomId, userId: socket.id });
    };

    // ── Acquire Local Media with Progressive Fallbacks ────────────────────────
    const startLocalMedia = async () => {
      let stream: MediaStream | null = null;

      // 1. Try ideal HD video + audio
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
          audio: true,
        });
      } catch (e1) {
        console.warn('HD video request failed, trying simple video+audio...', e1);
        // 2. Try simple video + audio
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        } catch (e2) {
          console.warn('Video+audio failed, trying video only...', e2);
          // 3. Try video only
          try {
            stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
            setCameraWarning('Microphone not accessible. Video only.');
          } catch (e3) {
            console.warn('Video only failed, trying audio only...', e3);
            // 4. Try audio only
            try {
              stream = await navigator.mediaDevices.getUserMedia({ video: false, audio: true });
              setIsVideoEnabled(false);
              setCameraWarning('Camera not accessible. Audio only.');
            } catch (e4) {
              console.warn('All media device requests failed:', e4);
              setCameraWarning('Camera/Microphone permission denied or device not found.');
            }
          }
        }
      }

      if (isCancelled) {
        stream?.getTracks().forEach(t => t.stop());
        return;
      }

      if (stream) {
        localStreamRef.current = stream;
        setLocalStream(stream);

        // Add tracks to PeerConnection
        stream.getTracks().forEach((track) => {
          try {
            pc.addTrack(track, stream);
          } catch (err) {
            console.warn('addTrack error:', err);
          }
        });
      }

      // Join signaling room
      socket.emit('join-room', { roomId, userId: socket.id });

      // If student started this call, send join request to supervisor
      const ctx = studentContextRef.current;
      if (ctx) {
        socket.emit('request-to-join', {
          roomId,
          studentId: ctx.studentId,
          studentName: ctx.studentName,
          supervisorId: ctx.supervisorId,
        });
      }
    };

    void startLocalMedia();

    // ── WebRTC Signaling Listeners ─────────────────────────────────────────────
    const handleUserJoined = async () => {
      console.log('Remote participant joined room — initiating WebRTC offer...');
      setWaitingForPeer(false);
      try {
        const offer = await pc.createOffer({ offerToReceiveAudio: true, offerToReceiveVideo: true });
        await pc.setLocalDescription(offer);
        socket.emit('signal', { roomId, data: { type: 'offer', sdp: offer } });
      } catch (err) {
        console.error('Error creating WebRTC offer:', err);
      }
    };

    const handleSignal = async ({ data }: { data: any }) => {
      if (!data || !peerRef.current) return;
      const peer = peerRef.current;

      try {
        if (data.type === 'offer') {
          console.log('Received WebRTC offer — answering...');
          setWaitingForPeer(false);
          await peer.setRemoteDescription(new RTCSessionDescription(data.sdp));
          await flushPendingCandidates();
          const answer = await peer.createAnswer();
          await peer.setLocalDescription(answer);
          socket.emit('signal', { roomId, data: { type: 'answer', sdp: answer } });
        } else if (data.type === 'answer') {
          console.log('Received WebRTC answer — connection establishing...');
          await peer.setRemoteDescription(new RTCSessionDescription(data.sdp));
          await flushPendingCandidates();
        } else if (data.type === 'candidate') {
          if (peer.remoteDescription?.type) {
            await peer.addIceCandidate(new RTCIceCandidate(data.candidate));
          } else {
            pendingCandidatesRef.current.push(data.candidate);
          }
        }
      } catch (err) {
        console.error('Signal handling error:', err);
      }
    };

    // When the room is ended on either side (reject, end-call, leave)
    const handleRoomEnded = ({ reason }: { roomId: string; reason: string }) => {
      console.log('Room ended event received:', reason);
      if (reason === 'rejected') {
        setErrorMessage('The call was declined.');
        setTimeout(() => onCloseRef.current(), 1500);
      } else if (reason === 'ended') {
        setCallEndMessage('The other user ended the call.');
        setTimeout(() => onCloseRef.current(), 1200);
      } else {
        onCloseRef.current();
      }
    };

    const handleUserLeft = () => {
      setCallEndMessage('Participant left the call.');
      setHasRemoteVideo(false);
      setRemoteStream(null);
      if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
      setTimeout(() => onCloseRef.current(), 1500);
    };

    socket.on('user-joined', handleUserJoined);
    socket.on('signal', handleSignal);
    socket.on('room-ended', handleRoomEnded);
    socket.on('user-left', handleUserLeft);
    socket.on('connect', handleSocketReconnect);

    return () => {
      isCancelled = true;
      socket.off('user-joined', handleUserJoined);
      socket.off('signal', handleSignal);
      socket.off('room-ended', handleRoomEnded);
      socket.off('user-left', handleUserLeft);
      socket.off('connect', handleSocketReconnect);

      socket.emit('leave-room', { roomId, userId: socket.id });

      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((t) => t.stop());
        localStreamRef.current = null;
      }
      if (peerRef.current) {
        peerRef.current.close();
        peerRef.current = null;
      }
    };
  }, [roomId]);

  // ── Toggle Controls ──────────────────────────────────────────────────────────
  const toggleAudio = () => {
    if (localStreamRef.current) {
      const tracks = localStreamRef.current.getAudioTracks();
      tracks.forEach((t) => {
        t.enabled = !t.enabled;
        setIsMuted(!t.enabled);
      });
    }
  };

  const toggleVideo = () => {
    if (localStreamRef.current) {
      const tracks = localStreamRef.current.getVideoTracks();
      tracks.forEach((t) => {
        t.enabled = !t.enabled;
        setIsVideoEnabled(t.enabled);
      });
    } else {
      setIsVideoEnabled(!isVideoEnabled);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="relative w-full max-w-4xl rounded-3xl overflow-hidden bg-slate-900 shadow-2xl border border-slate-800 flex flex-col max-h-[95vh]">

        {/* Header */}
        <div className="px-5 py-4 flex items-center justify-between bg-slate-950/90 border-b border-slate-800 text-white">
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${waitingForPeer ? 'bg-amber-400 animate-ping' : 'bg-green-500 animate-pulse'}`} />
            <div>
              <div className="font-semibold text-base flex items-center gap-2">
                {waitingForPeer ? 'Calling...' : 'Live Video Session'}
                {remoteUserName && (
                  <span className="text-xs bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full font-normal">
                    with {remoteUserName}
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-400 font-mono">Room ID: {roomId.slice(0, 16)}...</div>
            </div>
          </div>
          <button
            onClick={handleEndCall}
            className="rounded-full p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
            title="End call"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Warning / Camera Alert Banner */}
        {cameraWarning && (
          <div className="px-5 py-2 bg-amber-500/20 border-b border-amber-500/30 text-amber-300 text-xs font-medium flex items-center gap-2">
            <span>⚠️ {cameraWarning}</span>
          </div>
        )}

        {/* Waiting for other user to accept banner */}
        {waitingForPeer && !errorMessage && !callEndMessage && (
          <div className="flex items-center justify-between px-5 py-3 bg-amber-500/15 border-b border-amber-500/25 text-amber-300 text-xs sm:text-sm font-medium animate-pulse">
            <div className="flex items-center gap-2.5">
              <PhoneCall className="w-4 h-4 text-amber-400 animate-bounce" />
              <span>Waiting for {remoteUserName ? remoteUserName : 'the other user'} to accept...</span>
            </div>
            <span className="text-[11px] text-amber-400/90 hidden sm:inline font-normal">
              Ringing recipient
            </span>
          </div>
        )}

        {/* Call Ended Banner */}
        {callEndMessage && (
          <div className="px-5 py-3 bg-red-500/25 border-b border-red-500/40 text-red-200 text-xs sm:text-sm font-medium flex items-center gap-2">
            <PhoneOff className="w-4 h-4 text-red-400" />
            <span>{callEndMessage} Ending call...</span>
          </div>
        )}

        {/* Error Banner */}
        {errorMessage && (
          <div className="px-5 py-2.5 bg-red-500/20 border-b border-red-500/30 text-red-300 text-xs sm:text-sm font-medium flex items-center gap-2">
            <X className="w-4 h-4 text-red-400 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Video Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 sm:p-5 flex-1 bg-slate-900 overflow-y-auto">

          {/* Remote Video Container */}
          <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 aspect-video md:aspect-auto md:min-h-[300px] flex items-center justify-center">
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className={`w-full h-full object-cover ${hasRemoteVideo ? 'block' : 'hidden'}`}
            />
            {!hasRemoteVideo && (
              <div className="text-center p-6 space-y-4">
                {/* Animated Ringing Radar Icon */}
                <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full bg-blue-500/20 animate-ping" />
                  <div className="absolute -inset-2 rounded-full bg-blue-500/10 animate-pulse" />
                  <div className="relative w-16 h-16 rounded-full bg-slate-800 border-2 border-blue-500/50 flex items-center justify-center text-blue-400 shadow-lg shadow-blue-500/20">
                    <UserCheck className="w-8 h-8" />
                  </div>
                </div>
                <div>
                  <div className="text-base font-semibold text-slate-200">
                    {remoteUserName || 'Remote Participant'}
                  </div>
                  <div className="text-xs text-blue-400 font-medium mt-1">
                    {waitingForPeer ? 'Waiting for the other user to accept...' : 'Connecting live stream...'}
                  </div>
                </div>
              </div>
            )}
            <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-xs text-slate-300 font-medium flex items-center gap-1.5">
              <div className={`w-2 h-2 rounded-full ${hasRemoteVideo ? 'bg-green-500' : 'bg-amber-500'}`} />
              {remoteUserName || 'Remote Participant'}
            </div>
          </div>

          {/* Local Video Container */}
          <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 aspect-video md:aspect-auto md:min-h-[300px] flex items-center justify-center">
            <video
              ref={localVideoRef}
              autoPlay
              muted
              playsInline
              className={`w-full h-full object-cover ${isVideoEnabled && localStream ? 'block' : 'hidden'}`}
            />
            {(!isVideoEnabled || !localStream) && (
              <div className="text-center p-6 space-y-2">
                <div className="w-16 h-16 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center mx-auto text-slate-400">
                  <VideoOff className="w-8 h-8 text-slate-400" />
                </div>
                <div className="text-sm font-medium text-slate-300">
                  {localStream ? 'Camera is off' : 'Camera preview unavailable'}
                </div>
                <div className="text-xs text-slate-500">
                  {localStream ? 'Tap Start Video below to enable' : 'Microphone & room are connected'}
                </div>
              </div>
            )}
            <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-xs text-slate-300 font-medium flex items-center gap-1.5">
              <div className={`w-2 h-2 rounded-full ${isVideoEnabled && localStream ? 'bg-green-500' : 'bg-amber-500'}`} />
              You {isMuted && '(Muted)'}
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="px-5 py-4 bg-slate-950/95 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-400 flex items-center gap-2">
            <span>Status:</span>
            <span className={`font-medium ${
              connectionStatus === 'connected' ? 'text-green-400'
              : connectionStatus === 'failed' ? 'text-red-400'
              : waitingForPeer ? 'text-amber-400'
              : 'text-blue-400'
            }`}>
              {connectionStatus === 'connected' ? 'Connected'
               : connectionStatus === 'failed' ? 'Connection Error'
               : waitingForPeer ? 'Waiting for answer…'
               : 'Connecting…'}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={toggleAudio}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-medium transition-all ${
                isMuted
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              {isMuted ? <MicOff className="w-4 h-4 text-amber-400" /> : <Mic className="w-4 h-4" />}
              {isMuted ? 'Unmute' : 'Mute'}
            </button>

            <button
              onClick={toggleVideo}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-medium transition-all ${
                !isVideoEnabled || !localStream
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              {isVideoEnabled && localStream ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4 text-amber-400" />}
              {isVideoEnabled && localStream ? 'Stop Video' : 'Start Video'}
            </button>

            <button
              onClick={handleEndCall}
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 text-xs sm:text-sm font-medium shadow-lg shadow-red-600/30 transition-all active:scale-[0.98]"
            >
              <PhoneOff className="w-4 h-4" />
              End Call
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
