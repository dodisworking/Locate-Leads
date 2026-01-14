'use client';

import { Mail, ArrowLeft, ExternalLink } from 'lucide-react';
import Link from 'next/link';

interface EmailThreadProps {
  email: {
    id: string;
    subject: string;
    body: string;
    sentAt: string;
    status: string;
    gmailThreadId?: string | null;
    business: {
      id: string;
      name: string;
      address: string;
      phone?: string | null;
      email?: string | null;
    };
    replies: Array<{
      id: string;
      body: string;
      isPositive: boolean;
      receivedAt: string;
    }>;
  };
}

export default function EmailThread({ email }: EmailThreadProps) {
  const gmailUrl = email.gmailThreadId
    ? `https://mail.google.com/mail/u/0/#inbox/${email.gmailThreadId}`
    : null;

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Link>

      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">{email.subject}</h1>
            <div className="text-sm text-gray-600">
              <div className="font-medium">{email.business.name}</div>
              <div>{email.business.address}</div>
              {email.business.email && (
                <div className="mt-1">To: {email.business.email}</div>
              )}
            </div>
          </div>
          {gmailUrl && (
            <a
              href={gmailUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              Open in Gmail
            </a>
          )}
        </div>

        <div className="border-t border-gray-200 pt-6">
          <div className="space-y-6">
            {/* Sent Email */}
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <div className="flex items-center gap-2 mb-2">
                <Mail className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-900">Your Email</span>
                <span className="text-xs text-blue-700 ml-auto">
                  {new Date(email.sentAt).toLocaleString()}
                </span>
              </div>
              <div className="text-gray-800 whitespace-pre-wrap">{email.body}</div>
            </div>

            {/* Replies */}
            {email.replies.map((reply) => (
              <div
                key={reply.id}
                className={`rounded-lg p-4 border ${
                  reply.isPositive
                    ? 'bg-green-50 border-green-200'
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm font-medium text-gray-900">
                    {email.business.name}
                  </span>
                  {reply.isPositive && (
                    <span className="px-2 py-0.5 bg-green-600 text-white text-xs rounded-full">
                      Positive
                    </span>
                  )}
                  <span className="text-xs text-gray-500 ml-auto">
                    {new Date(reply.receivedAt).toLocaleString()}
                  </span>
                </div>
                <div className="text-gray-800 whitespace-pre-wrap">{reply.body}</div>
              </div>
            ))}

            {email.replies.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <p>No replies yet.</p>
                <p className="text-sm mt-2">
                  Check back later or click "Open in Gmail" to continue the conversation.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
