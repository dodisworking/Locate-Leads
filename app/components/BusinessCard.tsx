'use client';

import { MapPin, Phone, Star, Globe, ExternalLink, Mail } from 'lucide-react';

interface BusinessCardProps {
  business: {
    id: string;
    name: string;
    address: string;
    phone?: string | null;
    rating?: number | null;
    website?: string | null;
    email?: string | null;
  };
  selected?: boolean;
  onClick?: () => void;
  onGetContact?: () => void;
  isStarred?: boolean;
  onStar?: () => void;
  onUnstar?: () => void;
}

export default function BusinessCard({
  business,
  selected = false,
  onClick,
  onGetContact,
  isStarred = false,
  onStar,
  onUnstar,
}: BusinessCardProps) {
  const hasWebsite = business.website && business.website.trim() !== '';

  return (
    <div
      onClick={onClick}
      className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
        selected
          ? 'border-blue-600 bg-blue-50'
          : 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-md'
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex-1">
          <h3 className="font-semibold text-lg text-gray-800">{business.name}</h3>
        </div>
        
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Website Status Button */}
          {hasWebsite ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (business.website) {
                  window.open(business.website, '_blank', 'noopener,noreferrer');
                }
              }}
              className="flex items-center gap-1 px-3 py-1.5 bg-green-500 text-white rounded-lg text-xs font-semibold hover:bg-green-600 transition-colors animate-pulse shadow-lg"
              title="Has Website - Click to visit"
            >
              <Globe className="w-3 h-3" />
              <span>Website</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          ) : (
            <div className="flex items-center gap-1 px-3 py-1.5 bg-red-500 text-white rounded-lg text-xs font-semibold shadow-md">
              <Globe className="w-3 h-3" />
              <span>No Website</span>
            </div>
          )}
          
          {/* Save this Place Button - On the right */}
          {onStar && onUnstar && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (isStarred && onUnstar) {
                  onUnstar();
                } else if (!isStarred && onStar) {
                  onStar();
                }
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                isStarred
                  ? 'bg-yellow-50 border-2 border-yellow-400 text-yellow-700 hover:bg-yellow-100'
                  : 'bg-white border-2 border-gray-300 text-gray-700 hover:border-yellow-400 hover:bg-yellow-50'
              } shadow-md hover:shadow-lg`}
              title={isStarred ? 'Unstar this business' : 'Star this business'}
            >
              <Star
                className={`w-4 h-4 ${
                  isStarred
                    ? 'text-yellow-500 fill-yellow-500'
                    : 'text-gray-400'
                } transition-colors`}
              />
              <span>{isStarred ? 'Saved' : 'Save'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="space-y-2 text-sm text-gray-600">
        <div className="flex items-start gap-2">
          <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span className="flex-1">{business.address}</span>
        </div>

        {business.rating && (
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span>{business.rating.toFixed(1)}</span>
          </div>
        )}

        {business.phone && (
          <div className="flex items-center gap-2">
            <Phone className="w-4 h-4" />
            <span>{business.phone}</span>
          </div>
        )}

        {business.email && (
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4" />
            <a
              href={`mailto:${business.email}`}
              onClick={(e) => e.stopPropagation()}
              className="text-blue-600 hover:underline break-all"
            >
              {business.email}
            </a>
          </div>
        )}
      </div>

      {selected && onGetContact && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onGetContact();
          }}
          className="mt-3 w-full bg-blue-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          Get Contact Info
        </button>
      )}
    </div>
  );
}
