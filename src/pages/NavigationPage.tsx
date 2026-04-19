import React from 'react';
export function NavigationPage() {
  return (
    <div className="h-full flex items-center justify-center p-8 text-center bg-black">
      <div className="space-y-4 max-w-md">
        <div className="w-32 h-32 mx-auto rounded-full border-4 border-dashed border-[#FF8C00]/30 animate-spin-slow flex items-center justify-center">
          <div className="w-4 h-4 bg-[#FF8C00] rounded-full" />
        </div>
        <h2 className="text-2xl font-bold text-[#FF8C00]">Navigation Ready</h2>
        <p className="text-muted-foreground">
          The arrow interface will be implemented in Phase 2. Select a destination first to begin navigation.
        </p>
      </div>
    </div>
  );
}