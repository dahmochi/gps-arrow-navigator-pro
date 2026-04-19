import React from 'react';
export function DestinationsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-8 md:py-10 lg:py-12">
        <h2 className="text-2xl font-bold mb-6">Saved Destinations</h2>
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center text-muted-foreground">
          <p>Your saved spots will appear here.</p>
          <p className="text-sm mt-2">Manage and select your targets for navigation in Phase 3.</p>
        </div>
      </div>
    </div>
  );
}