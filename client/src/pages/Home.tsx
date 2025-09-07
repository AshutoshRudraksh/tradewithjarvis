import { useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { LogOut, User } from "lucide-react";
import { User as UserType } from "@shared/schema";
import AgentsSidebar from '@/components/dashboard/AgentsSidebar';
import MainDashboard from '@/components/dashboard/MainDashboard';
import { useWebSocket } from '@/hooks/useWebSocket';

export default function Home() {
  const { user } = useAuth() as { user: UserType | undefined };
  const { connect, disconnect } = useWebSocket();

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  return (
    <div className="flex h-screen bg-background text-foreground">
      {/* Top Navigation Bar */}
      <div className="absolute top-0 left-0 right-0 z-50 bg-slate-800/95 backdrop-blur border-b border-gray-700">
        <div className="flex justify-between items-center px-4 py-2">
          <h1 className="text-lg font-bold text-white">AI Trading Dashboard</h1>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-gray-300 text-sm">
              <User className="w-4 h-4" />
              <span data-testid="text-username">
                {user?.firstName || user?.email || 'User'}
              </span>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleLogout}
              className="border-gray-600 text-gray-300 hover:bg-gray-700 h-8"
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4 mr-1" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content with top margin for nav */}
      <div className="flex w-full pt-14">
        <AgentsSidebar />
        <MainDashboard />
      </div>
    </div>
  );
}