'use client';

import { X, Phone, Mail, Globe, MapPin, Star, ExternalLink, MessageSquare } from 'lucide-react';

interface Business {
  id: string;
  name: string;
  address: string;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  rating?: number | null;
  lat?: number | null;
  lng?: number | null;
}

interface BusinessDetailModalProps {
  business: Business | null;
  isOpen: boolean;
  onClose: () => void;
  isStarred?: boolean;
  onStar?: () => void;
  onUnstar?: () => void;
  onSendAIChatBot?: (business: Business) => void;
}

export default function BusinessDetailModal({
  business,
  isOpen,
  onClose,
  isStarred = false,
  onStar,
  onUnstar,
  onSendAIChatBot,
}: BusinessDetailModalProps) {
  if (!isOpen || !business) return null;

  const hasWebsite = business.website && business.website.trim() !== '';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-blue-100">
          <div className="flex-1">
            <div className="flex items-center justify-between gap-4 mb-3">
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-gray-800">{business.name}</h2>
                {business.rating && (
                  <div className="flex items-center gap-1 text-gray-600 mt-1">
                    <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    <span className="font-semibold text-lg">{business.rating.toFixed(1)}</span>
                  </div>
                )}
              </div>
              {onStar && onUnstar && (
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    if (isStarred && onUnstar) {
                      onUnstar();
                    } else if (!isStarred && onStar) {
                      onStar();
                    }
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all whitespace-nowrap flex-shrink-0 ${
                    isStarred
                      ? 'bg-yellow-50 border-2 border-yellow-400 text-yellow-700 hover:bg-yellow-100'
                      : 'bg-white border-2 border-gray-300 text-gray-700 hover:border-yellow-400 hover:bg-yellow-50'
                  } shadow-md hover:shadow-lg`}
                >
                  <Star
                    className={`w-6 h-6 ${
                      isStarred
                        ? 'text-yellow-500 fill-yellow-500'
                        : 'text-gray-400'
                    } transition-colors`}
                  />
                  <span className="text-base">
                    {isStarred ? 'Saved Place' : 'Save this Place'}
                  </span>
                </button>
              )}
            </div>
            
            {/* Send AI Chat Bot Button - Below Save this Place */}
            {onSendAIChatBot && hasWebsite && (
              <div className="flex justify-end mt-2">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    onSendAIChatBot(business);
                  }}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 text-white py-2.5 px-4 rounded-lg text-sm font-bold hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Send AI Chat Bot</span>
                </button>
              </div>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/50 rounded-lg transition-colors ml-4"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Address */}
          <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
            <MapPin className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <div className="text-sm text-gray-500 mb-1">Address</div>
              <div className="font-medium text-gray-800">{business.address}</div>
            </div>
          </div>

          {/* Phone */}
          {business.phone && (
            <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
              <Phone className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <div className="text-sm text-gray-500 mb-1">Phone</div>
                <a
                  href={`tel:${business.phone}`}
                  className="font-medium text-blue-600 hover:underline"
                >
                  {business.phone}
                </a>
              </div>
            </div>
          )}

          {/* Email */}
          {business.email && (
            <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
              <Mail className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <div className="text-sm text-gray-500 mb-1">Email</div>
                <a
                  href={`mailto:${business.email}`}
                  className="font-medium text-blue-600 hover:underline break-all"
                >
                  {business.email}
                </a>
              </div>
            </div>
          )}

          {/* Website */}
          {hasWebsite ? (
            <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
              <Globe className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <div className="text-sm text-gray-500 mb-1">Website</div>
                <a
                  href={business.website || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-green-600 hover:underline flex items-center gap-2"
                >
                  {business.website}
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3 p-4 bg-red-50 rounded-lg border border-red-200">
              <Globe className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <div className="text-sm text-gray-500 mb-1">Website</div>
                <div className="font-medium text-red-600">No website available</div>
              </div>
            </div>
          )}

          {/* No contact info message */}
          {!business.phone && !business.email && !hasWebsite && (
            <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg">
              <p className="font-medium mb-2">Contact information not available</p>
              <p className="text-sm">
                You may need to reach out via phone directory or visit in person.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
