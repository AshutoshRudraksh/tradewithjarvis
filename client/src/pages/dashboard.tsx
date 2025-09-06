import { useEffect } from 'react';
import AgentsSidebar from '@/components/dashboard/AgentsSidebar';
import MainDashboard from '@/components/dashboard/MainDashboard';
import { useWebSocket } from '@/hooks/useWebSocket';

export default function Dashboard() {
  const { connect, disconnect } = useWebSocket();

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  return (
    <div className="flex h-screen bg-background text-foreground">
      <AgentsSidebar />
      <MainDashboard />
    </div>
  );
}
