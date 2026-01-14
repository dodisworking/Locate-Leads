'use client';

import { Mail, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import Link from 'next/link';

interface EmailListProps {
  emails: Array<{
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
  }>;
}

export default function EmailList({ emails }: EmailListProps) {
  const getStatusIcon = (status: string, hasReplies: boolean) => {
    if (hasReplies) {
      return <CheckCircle2 className="w-5 h-5 text-green-600" />;
    }
    if (status === 'replied') {
      return <CheckCircle2 className="w-5 h-5 text-green-600" />;
    }
    return <Clock className="w-5 h-5 text-gray-400" />;
  };

  const getStatusText = (status: string, hasReplies: boolean) => {
    if (hasReplies) {
      return 'Replied';
    }
    return status === 'replied' ? 'Replied' : 'Sent';
  };

  if (emails.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <Mail className="w-12 h-12 mx-auto mb-4 text-gray-300" />
        <p>No emails sent yet.</p>
        <p className="text-sm mt-2">Start by searching for businesses and sending outreach emails.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-800">
          Sent Emails ({emails.length})
        </h2>
      </div>

      <div className="space-y-3">
        {emails.map((email) => {
          const hasReplies = email.replies.length > 0;
          const latestReply = email.replies[0];
          const isPositive = latestReply?.isPositive || false;

          return (
            <Link
              key={email.id}
              href={`/dashboard/${email.id}`}
              className="block p-4 bg-white rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {getStatusIcon(email.status, hasReplies)}
                    <h3 className="font-semibold text-gray-800">{email.subject}</h3>
                  </div>

                  <div className="text-sm text-gray-600 mb-2">
                    <div className="font-medium">{email.business.name}</div>
                    <div className="text-gray-500">{email.business.address}</div>
                  </div>

                  {hasReplies && (
                    <div className={`mt-2 p-2 rounded text-sm ${
                      isPositive
                        ? 'bg-green-50 text-green-800 border border-green-200'
                        : 'bg-gray-50 text-gray-800'
                    }`}>
                      <div className="font-medium mb-1">Latest Reply:</div>
                      <div className="line-clamp-2">{latestReply.body}</div>
                    </div>
                  )}

                  <div className="mt-2 text-xs text-gray-500">
                    Sent {new Date(email.sentAt).toLocaleDateString()} at{' '}
                    {new Date(email.sentAt).toLocaleTimeString()}
                  </div>
                </div>

                <div className="text-right">
                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                    hasReplies
                      ? isPositive
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {getStatusText(email.status, hasReplies)}
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
