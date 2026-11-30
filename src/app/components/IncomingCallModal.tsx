import React from 'react';
import { PhoneCall, PhoneOff, Video, User } from 'lucide-react';

interface IncomingCallModalProps {
  callerName: string;
  callerRole?: string;
  roomId: string;
  onAccept: () => void;
  onDecline: () => void;
}

export const IncomingCallModal: React.FC<IncomingCallModalProps> = ({
  callerName,
  callerRole,
  roomId,
  onAccept,
  onDecline,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl border border-gray-100 text-center relative overflow-hidden">
        {/* Decorative pulsating background aura */}
        <div className="absolute -top-12 -right-12 w-36 h-36 bg-blue-500/10 rounded-full blur-2xl pointer-events-none animate-pulse" />
        <div className="absolute -bottom-12 -left-12 w-36 h-36 bg-purple-500/10 rounded-full blur-2xl pointer-events-none animate-pulse" />

        {/* Pulsing Avatar */}
        <div className="relative mx-auto mb-4 w-20 h-20">
          <div className="absolute inset-0 rounded-full bg-blue-500/20 animate-ping" />
          <div className="relative w-20 h-20 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-2xl shadow-lg shadow-blue-500/30">
            {callerName ? callerName.split(' ').map(n => n[0]).join('').slice(0, 2) : <User className="w-8 h-8" />}
          </div>
        </div>

        {/* Caller Info */}
        <h3 className="text-xl font-bold text-gray-900 mb-1">{callerName || 'Unknown Caller'}</h3>
        <p className="text-xs text-blue-600 font-medium mb-1">
          {callerRole || 'Supervisor Video Call'}
        </p>
        <p className="text-xs text-gray-500 mb-6 flex items-center justify-center gap-1.5">
          <Video className="w-3.5 h-3.5 text-blue-500 animate-bounce" />
          Incoming Live Video Session (Room: {roomId.slice(0, 12)}...)
        </p>

        {/* Actions */}
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={onDecline}
            className="flex-1 py-3 px-4 bg-red-50 hover:bg-red-100 text-red-600 font-medium rounded-2xl flex items-center justify-center gap-2 border border-red-200/60 transition-all active:scale-[0.98]"
          >
            <PhoneOff className="w-4 h-4" />
            Decline
          </button>
          <button
            onClick={onAccept}
            className="flex-1 py-3 px-4 bg-green-600 hover:bg-green-700 text-white font-medium rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-green-600/30 transition-all active:scale-[0.98]"
          >
            <PhoneCall className="w-4 h-4 animate-bounce" />
            Accept
          </button>
        </div>
      </div>
    </div>
  );
};
