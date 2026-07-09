import React from 'react';
import { Mail } from 'lucide-react';

interface VerifyPageProps {
  verificationCode: string;
  enteredCode: string;
  setEnteredCode: (code: string) => void;
  verifyError: string;
  setVerifyError: (error: string) => void;
  pendingUserEmail: string;
  verifyResendCooldown: number;
  onVerify: () => void;
  onResend: () => void;
  onBackToRegister: () => void;
  verifyType?: 'registration' | 'login';
}

export function VerifyPage({
  verificationCode,
  enteredCode,
  setEnteredCode,
  verifyError,
  setVerifyError,
  pendingUserEmail,
  verifyResendCooldown,
  onVerify,
  onResend,
  onBackToRegister,
  verifyType = 'registration'
}: VerifyPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-500 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Icon */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Mail className="w-10 h-10 text-blue-600" />
          </div>
          <h1 className="text-2xl text-white mb-2">
            {verifyType === 'login' ? 'Verify Login' : 'Verify Your Email'}
          </h1>
          <p className="text-blue-100 text-sm">
            {verifyType === 'login' 
              ? 'We sent a login verification code to' 
              : 'We sent a 6-digit code to'}
          </p>
          <p className="text-white font-medium text-sm mt-1">{pendingUserEmail}</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-6">
          {/* Mock "email" preview */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
            <p className="text-xs text-blue-700 font-medium mb-1">Verification Code (simulated)</p>
            <p className="text-3xl font-bold text-blue-600 tracking-widest text-center">{verificationCode}</p>
            <p className="text-xs text-blue-500 text-center mt-1">This is shown here since email sending is not configured</p>
          </div>

          {/* Console reminder */}
          <div className="bg-green-50 border border-green-200 rounded-xl p-3 mb-4 flex items-start gap-2">
            <div className="text-green-600 text-lg mt-0.5">📧</div>
            <div className="flex-1">
              <p className="text-xs text-green-800 font-medium mb-0.5">Email Sent to Console</p>
              <p className="text-xs text-green-600">
                Open browser DevTools (F12) → Console tab to see the simulated email content
              </p>
            </div>
          </div>

          <label className="text-sm text-gray-600 mb-2 block">Enter the 6-digit code</label>
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={enteredCode}
            onChange={e => { setEnteredCode(e.target.value.replace(/\D/g, '')); setVerifyError(''); }}
            placeholder="000000"
            className="w-full px-4 py-4 border border-gray-300 rounded-xl text-center text-2xl tracking-widest font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 mb-2"
          />
          {verifyError && <p className="text-xs text-red-500 text-center mb-3">{verifyError}</p>}

          <button
            onClick={onVerify}
            disabled={enteredCode.length < 6}
            className="w-full bg-blue-600 text-white py-3 rounded-xl font-medium mb-4 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-700 transition-colors"
          >
            Verify & Continue
          </button>

          <div className="text-center">
            <p className="text-sm text-gray-500">
              Didn't receive it?{' '}
              <button
                onClick={onResend}
                disabled={verifyResendCooldown > 0}
                className={`font-medium ${verifyResendCooldown > 0 ? 'text-gray-400 cursor-not-allowed' : 'text-blue-600 hover:underline'}`}
              >
                {verifyResendCooldown > 0 ? `Resend in ${verifyResendCooldown}s` : 'Resend Code'}
              </button>
            </p>
          </div>

          <button
            onClick={onBackToRegister}
            className="w-full mt-4 text-sm text-gray-500 hover:text-gray-700 text-center"
          >
            {verifyType === 'login' ? '← Back to login' : '← Back to registration'}
          </button>
        </div>
      </div>
    </div>
  );
}
