import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, Shield, Zap, BarChart3 } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold text-white mb-6">
            AI Trading Dashboard
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Experience the future of trading with our AI-powered platform. 
            Real-time market data, intelligent analysis, and seamless execution.
          </p>
          <Button 
            onClick={handleLogin}
            size="lg"
            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-8 py-4 text-lg"
            data-testid="button-login"
          >
            Get Started
          </Button>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gray-800/50 border-gray-700">
            <CardHeader>
              <TrendingUp className="w-8 h-8 text-purple-400 mb-2" />
              <CardTitle className="text-white">Real-time Data</CardTitle>
              <CardDescription className="text-gray-400">
                Live market updates from multiple data providers
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-gray-800/50 border-gray-700">
            <CardHeader>
              <Shield className="w-8 h-8 text-blue-400 mb-2" />
              <CardTitle className="text-white">AI Agents</CardTitle>
              <CardDescription className="text-gray-400">
                Intelligent trading agents with advanced algorithms
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-gray-800/50 border-gray-700">
            <CardHeader>
              <Zap className="w-8 h-8 text-green-400 mb-2" />
              <CardTitle className="text-white">Fast Execution</CardTitle>
              <CardDescription className="text-gray-400">
                Sub-100ms trading operations with database persistence
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-gray-800/50 border-gray-700">
            <CardHeader>
              <BarChart3 className="w-8 h-8 text-yellow-400 mb-2" />
              <CardTitle className="text-white">Analytics</CardTitle>
              <CardDescription className="text-gray-400">
                Comprehensive portfolio tracking and performance metrics
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Demo Stats */}
        <div className="mt-16 text-center">
          <h2 className="text-3xl font-bold text-white mb-8">Live Platform Stats</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-purple-400 mb-2">$2.4M</div>
              <div className="text-gray-300">Portfolio Value</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-green-400 mb-2">847</div>
              <div className="text-gray-300">Active Trades</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-400 mb-2">98.2%</div>
              <div className="text-gray-300">Success Rate</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}