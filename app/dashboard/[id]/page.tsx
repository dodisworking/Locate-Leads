'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import EmailThread from '../../components/Dashboard/EmailThread';

interface Email {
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
}

export default function EmailThreadPage() {
  const params = useParams();
  const emailId = params.id as string;
  const [email, setEmail] = useState<Email | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEmail = async () => {
      try {
        const response = await fetch('/api/emails');
        if (!response.ok) throw new Error('Failed to fetch emails');
        const data = await response.json();
        const foundEmail = data.emails?.find((e: Email) => e.id === emailId);
        if (foundEmail) {
          setEmail(foundEmail);
        }
      } catch (error) {
        console.error('Error fetching email:', error);
      } finally {
        setLoading(false);
      }
    };

    if (emailId) {
      fetchEmail();
    }
  }, [emailId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading email thread...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!email) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-12 text-gray-500">
            <p>Email not found.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <EmailThread email={email} />
      </div>
    </div>
  );
}
