'use client';

import { useState } from 'react';
import { Mail, Send, Loader2, Edit3 } from 'lucide-react';

interface EmailComposerProps {
  business: {
    id: string;
    name: string;
    email?: string | null;
  };
  onSend: (subject: string, body: string) => void;
  loading?: boolean;
}

export default function EmailComposer({ business, onSend, loading }: EmailComposerProps) {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [generating, setGenerating] = useState(false);
  const [editing, setEditing] = useState(false);

  const generateEmail = async () => {
    setGenerating(true);
    try {
      const response = await fetch('/api/email/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ businessId: business.id }),
      });

      if (!response.ok) throw new Error('Failed to generate email');

      const data = await response.json();
      setSubject(data.subject);
      setBody(data.body);
      setEditing(false);
    } catch (error) {
      console.error('Error generating email:', error);
      alert('Failed to generate email. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSend = () => {
    if (!subject.trim() || !body.trim()) {
      alert('Please fill in both subject and body');
      return;
    }

    if (!business.email) {
      alert('No email address available for this business');
      return;
    }

    onSend(subject, body);
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg space-y-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Mail className="w-5 h-5 text-blue-600" />
          <h3 className="text-xl font-semibold text-gray-800">
            Email to {business.name}
          </h3>
        </div>
        <button
          onClick={generateEmail}
          disabled={generating}
          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {generating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Edit3 className="w-4 h-4" />
              Generate Email
            </>
          )}
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            To
          </label>
          <input
            type="email"
            value={business.email || ''}
            disabled
            className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Subject
          </label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Email subject"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Message
          </label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Email body"
            rows={10}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />
        </div>

        <button
          onClick={handleSend}
          disabled={loading || !subject.trim() || !body.trim() || !business.email}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <Send className="w-5 h-5" />
              Send Email
            </>
          )}
        </button>
      </div>
    </div>
  );
}
