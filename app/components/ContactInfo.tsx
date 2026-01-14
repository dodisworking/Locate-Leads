'use client';

import { Phone, Mail, Globe, Loader2 } from 'lucide-react';

interface ContactInfoProps {
  business: {
    id: string;
    name: string;
    phone?: string | null;
    email?: string | null;
    website?: string | null;
  };
  loading?: boolean;
}

export default function ContactInfo({ business, loading }: ContactInfoProps) {
  if (loading) {
    return (
      <div className="p-6 bg-white rounded-lg shadow-lg">
        <div className="flex items-center gap-2 text-gray-600">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Fetching contact information...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg space-y-4">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">
        Contact Information for {business.name}
      </h3>

      <div className="space-y-3">
        {business.phone && (
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <Phone className="w-5 h-5 text-blue-600" />
            <div>
              <div className="text-sm text-gray-500">Phone</div>
              <div className="font-medium text-gray-800">{business.phone}</div>
            </div>
          </div>
        )}

        {business.email && (
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <Mail className="w-5 h-5 text-blue-600" />
            <div>
              <div className="text-sm text-gray-500">Email</div>
              <div className="font-medium text-gray-800">{business.email}</div>
            </div>
          </div>
        )}

        {business.website && (
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <Globe className="w-5 h-5 text-blue-600" />
            <div>
              <div className="text-sm text-gray-500">Website</div>
              <a
                href={business.website}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-blue-600 hover:underline"
              >
                {business.website}
              </a>
            </div>
          </div>
        )}

        {!business.phone && !business.email && (
          <div className="text-center py-4 text-gray-500">
            <p>Contact information not available for this business.</p>
            <p className="text-sm mt-2">
              You may need to reach out via phone directory or visit in person.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
