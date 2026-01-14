'use client';

import { useEffect, useState } from 'react';
import EmailList from '../components/Dashboard/EmailList';
import { Mail, RefreshCw } from 'lucide-react';

interface Email {
  id: string;
  subject: string;
  sentAt: string;
  status: string;
  business: {
    id: string;
    name: string;
    address: string;
  };
  replies: Array<{
    id: string;
    body: string;
    isPositive: boolean;
    receivedAt: string;
  }>;
}

export default function DashboardPage() {
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);

  const fetchEmails = async () => {
    try {
      const response = await fetch('/api/emails');
      if (!response.ok) throw new Error('Failed to fetch emails');
      const data = await response.json();
      setEmails(data.emails || []);
    } catch (error) {
      console.error('Error fetching emails:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkReplies = async () => {
    setChecking(true);
    try {
      const response = await fetch('/api/gmail/check', {
        method: 'POST',
      });
      if (!response.ok) throw new Error('Failed to check replies');
      await fetchEmails(); // Refresh the list
    } catch (error) {
      console.error('Error checking replies:', error);
      alert('Failed to check for replies. Please try again.');
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    fetchEmails();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading emails...</p>
          </div>
        </div>
      </div>
    );
  }

  const positiveReplies = emails.filter((email) =>
    email.replies.some((reply) => reply.isPositive)
  );

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">Email Dashboard</h1>
              <p className="text-gray-600">
                Track your outreach emails and responses
              </p>
            </div>
            <button
              onClick={checkReplies}
              disabled={checking}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
              Check Replies
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-2xl font-bold text-gray-800">{emails.length}</div>
              <div className="text-sm text-gray-600 mt-1">Total Emails Sent</div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-2xl font-bold text-blue-600">
                {emails.filter((e) => e.replies.length > 0).length}
              </div>
              <div className="text-sm text-gray-600 mt-1">Replied</div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-2xl font-bold text-green-600">{positiveReplies.length}</div>
              <div className="text-sm text-gray-600 mt-1">Positive Responses</div>
            </div>
          </div>
        </div>

        <EmailList emails={emails} />
      </div>
    </div>
  );
}
