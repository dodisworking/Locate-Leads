'use client';

import BusinessCard from './BusinessCard';
import { Loader2, Filter, Search, XCircle } from 'lucide-react';
import { useState, useMemo } from 'react';

type FilterType = 'all' | 'with-website' | 'without-website';

interface BusinessListProps {
  businesses: Array<{
    id: string;
    name: string;
    address: string;
    phone?: string | null;
    rating?: number | null;
    website?: string | null;
    email?: string | null;
    lat?: number | null;
    lng?: number | null;
  }>;
  selectedBusinessId?: string;
  onBusinessSelect: (businessId: string) => void;
  onGetContact: (businessId: string) => void;
  loading?: boolean;
  showAll?: boolean;
  isBusinessStarred?: (businessId: string) => boolean;
  onStarBusiness?: (businessId: string) => void;
  onUnstarBusiness?: (businessId: string) => void;
}

export default function BusinessList({
  businesses,
  selectedBusinessId,
  onBusinessSelect,
  onGetContact,
  loading = false,
  showAll = false,
  isBusinessStarred,
  onStarBusiness,
  onUnstarBusiness,
  onSendChatBot,
}: BusinessListProps) {
  const [filter, setFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const withWebsiteCount = useMemo(() => businesses.filter(b => b.website && b.website.trim() !== '').length, [businesses]);
  const withoutWebsiteCount = useMemo(() => businesses.length - withWebsiteCount, [businesses, withWebsiteCount]);

  const filteredBusinesses = useMemo(() => {
    return businesses.filter((business) => {
      const hasWebsite = business.website && business.website.trim() !== '';
      let matchesFilter = true;

      if (filter === 'with-website') {
        matchesFilter = hasWebsite;
      } else if (filter === 'without-website') {
        matchesFilter = !hasWebsite;
      }
      
      const matchesSearch = searchQuery.trim() === '' || 
        business.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        business.address.toLowerCase().includes(searchQuery.toLowerCase());
      
      return matchesFilter && matchesSearch;
    });
  }, [businesses, filter, searchQuery]);

  if (loading) {
    return (
      <div className="text-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
        <p className="text-gray-600 font-medium">🔍 Comprehensive search in progress...</p>
        <p className="text-sm text-gray-500 mt-2">Scanning many business types to find businesses without websites</p>
      </div>
    );
  }

  if (businesses.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p className="font-medium mb-2">No businesses found</p>
        <p className="text-sm">Try adjusting your search criteria or radius.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-xl border border-blue-100 h-full flex flex-col overflow-hidden">
      {/* Header Section - Fixed */}
      <div className="p-4 border-b border-gray-200 space-y-3 flex-shrink-0">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name or address..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              <XCircle className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap ${
              filter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All ({businesses.length})
          </button>
          <button
            onClick={() => setFilter('with-website')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap ${
              filter === 'with-website'
                ? 'bg-green-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            With Website ({withWebsiteCount})
          </button>
          <button
            onClick={() => setFilter('without-website')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap ${
              filter === 'without-website'
                ? 'bg-red-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            No Website ({withoutWebsiteCount})
          </button>
        </div>

        {/* Results Header */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-200">
          <h2 className="text-sm font-semibold text-gray-800">
            {filteredBusinesses.length} {filteredBusinesses.length === 1 ? 'Business' : 'Businesses'}
          </h2>
          <div className="flex items-center gap-2 text-xs text-gray-500 whitespace-nowrap">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
              {withWebsiteCount}
            </span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
              {withoutWebsiteCount}
            </span>
          </div>
        </div>
      </div>
      
      {/* Scrollable Business Cards */}
      <div className="flex-1 overflow-y-auto border-t border-gray-200">
        {filteredBusinesses.length === 0 && businesses.length > 0 ? (
          <div className="text-center py-12 text-gray-500 px-4">
            <p className="text-sm font-medium mb-2">
              {searchQuery 
                ? `No businesses found matching "${searchQuery}"`
                : 'No businesses match this filter'
              }
            </p>
            <p className="text-xs">
              {searchQuery 
                ? 'Try a different search term or clear the search.'
                : 'Try selecting a different filter option.'
              }
            </p>
          </div>
        ) : (
          <div className="p-4 space-y-3">
            {filteredBusinesses.map((business) => (
              <BusinessCard
                key={business.id}
                business={business}
                selected={selectedBusinessId === business.id}
                onClick={() => onBusinessSelect(business.id)}
                onGetContact={() => onGetContact(business.id)}
                isStarred={isBusinessStarred ? isBusinessStarred(business.id) : false}
                onStar={onStarBusiness ? () => onStarBusiness(business.id) : undefined}
                onUnstar={onUnstarBusiness ? () => onUnstarBusiness(business.id) : undefined}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
