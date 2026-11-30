import React, { useState } from 'react';
import { ArrowLeft, Mail } from 'lucide-react';

interface ForgotPasswordPageProps {
  onBack: () => void;
  onSubmit: (email: string) => Promise<string>;
}

export function ForgotPasswordPage({ onBack, onSubmit }: ForgotPasswordPageProps) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    setError('');
    try {
      setMessage(await onSubmit(email.trim()));
    } catch (requestError: any) {
      setError(requestError?.message ?? 'Unable to send reset link. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-700 via-blue-600 to-blue-500 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Mail className="w-10 h-10 text-blue-600" />
          </div>
          <h1 className="text-3xl text-white mb-2">Forgot Password?</h1>
          <p className="text-blue-100 text-sm">We will send a secure reset link to your email.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-2xl p-6">
          <label className="text-sm text-gray-600 mb-2 block">Email Address</label>
          <div className="relative mb-4">
            <Mail className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="email"
              value={email}
              onChange={event => setEmail(event.target.value)}
              placeholder="you@uniben.edu"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600"
              required
            />
          </div>
          {message && <p className="text-sm text-green-600 mb-4">{message}</p>}
          {error && <p className="text-sm text-red-500 mb-4">{error}</p>}
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg transition-colors">
            Send Reset Link
          </button>
          <button type="button" onClick={onBack} className="w-full mt-4 text-sm text-gray-500 hover:text-gray-700 flex items-center justify-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to login
          </button>
        </form>
      </div>
    </div>
  );
}