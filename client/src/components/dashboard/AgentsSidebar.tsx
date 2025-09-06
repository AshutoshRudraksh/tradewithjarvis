import { Card } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { Bot, Circle, Brain, Cog, Activity, Moon, ChevronDown } from 'lucide-react';
import { AiAgent } from '@/types/market';

export default function AgentsSidebar() {
  const { data: agents = [] } = useQuery<AiAgent[]>({
    queryKey: ['/api/agents'],
  });

  const getAgentIcon = (type: string) => {
    switch (type) {
      case 'Active':
        return <Circle className="h-3 w-3 text-green-400 animate-pulse" />;
      case 'Learning':
        return <Brain className="h-3 w-3 text-yellow-400" />;
      case 'Executing':
        return <Cog className="h-3 w-3 text-blue-400 animate-spin" />;
      case 'Streaming':
        return <Activity className="h-3 w-3 text-purple-400" />;
      case 'Dormant':
        return <Moon className="h-3 w-3 text-gray-400" />;
      default:
        return <Circle className="h-3 w-3" />;
    }
  };

  const getAgentCount = (type: string) => {
    return agents.filter(agent => agent.type === type).length;
  };

  const mainAgent = agents.find(agent => agent.name === 'Markes');

  return (
    <div className="w-80 glass-panel p-6 border-r border-border">
      {/* Header */}
      <div className="flex items-center mb-8">
        <div className="w-12 h-12 rounded-lg bg-primary flex items-center justify-center mr-3">
          <Bot className="text-primary-foreground text-xl" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-glow font-orbitron" data-testid="ai-agents-title">
            AI Agents
          </h1>
          <p className="text-muted-foreground text-sm" data-testid="mcp-version">
            MCP Server v2.1
          </p>
        </div>
      </div>
      
      {/* Main Agent Profile */}
      {mainAgent && (
        <div className="glass-panel p-4 rounded-lg mb-6 text-center" data-testid="main-agent-profile">
          <div className="agent-avatar w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center">
            <Bot className="text-white text-xl" />
          </div>
          <h3 className="font-semibold text-primary text-glow" data-testid="main-agent-name">
            {mainAgent.name}
          </h3>
          <p className="text-muted-foreground text-xs" data-testid="main-agent-role">
            Chief Agent
          </p>
        </div>
      )}
      
      {/* Agent Categories */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-muted-foreground mb-4" data-testid="agent-categories-title">
          AI Agents
        </h3>
        
        {/* Active Agents */}
        <Card className="metric-card rounded-lg p-3" data-testid="agent-category-active">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center mr-3">
                {getAgentIcon('Active')}
              </div>
              <div>
                <p className="font-medium" data-testid="agent-type-active">Active</p>
                <p className="text-xs text-muted-foreground" data-testid="agent-count-active">
                  {getAgentCount('Active')} agents
                </p>
              </div>
            </div>
            <ChevronDown className="text-muted-foreground h-4 w-4" />
          </div>
        </Card>
        
        {/* Learning Agents */}
        <Card className="metric-card rounded-lg p-3" data-testid="agent-category-learning">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center mr-3">
                {getAgentIcon('Learning')}
              </div>
              <div>
                <p className="font-medium" data-testid="agent-type-learning">Learning</p>
                <p className="text-xs text-muted-foreground" data-testid="agent-status-learning">
                  AI training
                </p>
              </div>
            </div>
            <ChevronDown className="text-muted-foreground h-4 w-4" />
          </div>
        </Card>
        
        {/* Executing Agents */}
        <Card className="metric-card rounded-lg p-3" data-testid="agent-category-executing">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center mr-3">
                {getAgentIcon('Executing')}
              </div>
              <div>
                <p className="font-medium" data-testid="agent-type-executing">Executing</p>
                <p className="text-xs text-muted-foreground" data-testid="agent-orders-executing">
                  {agents.filter(a => a.type === 'Executing').reduce((sum, a) => sum + (a.orders || 0), 0)} orders
                </p>
              </div>
            </div>
            <ChevronDown className="text-muted-foreground h-4 w-4" />
          </div>
        </Card>
        
        {/* Streaming Agents */}
        <Card className="metric-card rounded-lg p-3" data-testid="agent-category-streaming">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center mr-3">
                {getAgentIcon('Streaming')}
              </div>
              <div>
                <p className="font-medium" data-testid="agent-type-streaming">Streaming</p>
                <p className="text-xs text-muted-foreground" data-testid="agent-status-streaming">
                  WebSocket
                </p>
              </div>
            </div>
            <ChevronDown className="text-muted-foreground h-4 w-4" />
          </div>
        </Card>
        
        {/* Dormant Agents */}
        <Card className="metric-card rounded-lg p-3" data-testid="agent-category-dormant">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-8 h-8 rounded-full bg-gray-500/20 flex items-center justify-center mr-3">
                {getAgentIcon('Dormant')}
              </div>
              <div>
                <p className="font-medium" data-testid="agent-type-dormant">Dormant</p>
                <p className="text-xs text-muted-foreground" data-testid="agent-status-dormant">
                  Standby
                </p>
              </div>
            </div>
            <ChevronDown className="text-muted-foreground h-4 w-4" />
          </div>
        </Card>
      </div>
    </div>
  );
}
