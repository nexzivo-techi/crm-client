import React from 'react';
import { Outlet } from 'react-router-dom';

export default function PortalLayout() {
  return (
    <div className="min-h-screen bg-background">
      <header className="h-16 bg-surface border-b border-border flex items-center justify-between px-4 sm:px-6">
        <div className="flex items-center space-x-2.5">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-sm">
            N
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-navy">NEXZIVO Portal</h1>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-xs sm:text-sm font-medium text-text-muted">Welcome back</span>
        </div>
      </header>
      <main className="p-4 sm:p-6 max-w-7xl mx-auto">
        <Outlet />
      </main>
    </div>
  );
}
