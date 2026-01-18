import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle2, Activity, Users, TrendingUp, Clock } from 'lucide-react';

interface MetricsData {
  activeUsers: number;
  totalBookings: number;
  avgResponseTime: number;
  errorRate: number;
  uptime: number;
  lastUpdated: Date;
}

interface HealthStatus {
  status: 'healthy' | 'degraded' | 'critical';
  message: string;
  timestamp: Date;
}

export default function MonitoringDashboard() {
  const [metrics, setMetrics] = useState<MetricsData | null>(null);
  const [health, setHealth] = useState<HealthStatus>({ status: 'healthy', message: 'All systems operational', timestamp: new Date() });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate fetching metrics from backend
    const fetchMetrics = async () => {
      try {
        // In production, fetch from your monitoring API
        // const response = await fetch('/api/admin/metrics');
        // const data = await response.json();

        // Mock data for demonstration
        const mockMetrics: MetricsData = {
          activeUsers: Math.floor(Math.random() * 500) + 50,
          totalBookings: Math.floor(Math.random() * 2000) + 100,
          avgResponseTime: Math.floor(Math.random() * 300) + 50,
          errorRate: parseFloat((Math.random() * 2).toFixed(2)),
          uptime: 99.9,
          lastUpdated: new Date(),
        };

        setMetrics(mockMetrics);

        // Determine health status
        if (mockMetrics.errorRate > 5) {
          setHealth({
            status: 'critical',
            message: 'High error rate detected. Check logs for details.',
            timestamp: new Date(),
          });
        } else if (mockMetrics.errorRate > 2 || mockMetrics.avgResponseTime > 500) {
          setHealth({
            status: 'degraded',
            message: 'Performance degradation detected. Monitor closely.',
            timestamp: new Date(),
          });
        } else {
          setHealth({
            status: 'healthy',
            message: 'All systems operational',
            timestamp: new Date(),
          });
        }

        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch metrics:', error);
        setHealth({
          status: 'critical',
          message: 'Unable to fetch metrics. Check backend connection.',
          timestamp: new Date(),
        });
        setLoading(false);
      }
    };

    fetchMetrics();

    // Refresh metrics every 30 seconds
    const interval = setInterval(fetchMetrics, 30000);
    return () => clearInterval(interval);
  }, []);

  const getStatusBadgeVariant = (status: HealthStatus['status']) => {
    switch (status) {
      case 'healthy':
        return 'default';
      case 'degraded':
        return 'secondary';
      case 'critical':
        return 'destructive';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status: HealthStatus['status']) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle2 className="h-5 w-5 text-green-600" />;
      case 'degraded':
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
      case 'critical':
        return <AlertTriangle className="h-5 w-5 text-red-600" />;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-32 animate-pulse bg-gray-200 rounded" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* System Health Status */}
      <Alert className={health.status === 'critical' ? 'border-red-500 bg-red-50' : health.status === 'degraded' ? 'border-yellow-500 bg-yellow-50' : 'border-green-500 bg-green-50'}>
        <div className="flex items-center gap-2">
          {getStatusIcon(health.status)}
          <AlertTitle>
            {health.status === 'critical' ? 'Critical' : health.status === 'degraded' ? 'Degraded' : 'Healthy'}
          </AlertTitle>
        </div>
        <AlertDescription className="mt-2">{health.message}</AlertDescription>
        <div className="mt-2 text-xs text-gray-500">
          Last updated: {health.timestamp.toLocaleTimeString()}
        </div>
      </Alert>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Active Users */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4" />
              Active Users
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.activeUsers || 0}</div>
            <p className="text-xs text-gray-500 mt-1">Last 24 hours</p>
          </CardContent>
        </Card>

        {/* Total Bookings */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Total Bookings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.totalBookings || 0}</div>
            <p className="text-xs text-gray-500 mt-1">All time</p>
          </CardContent>
        </Card>

        {/* Avg Response Time */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Avg Response Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.avgResponseTime || 0}ms</div>
            <p className="text-xs text-gray-500 mt-1">
              {(metrics?.avgResponseTime || 0) < 200 ? '✓ Excellent' : (metrics?.avgResponseTime || 0) < 500 ? '⚠ Good' : '✗ Slow'}
            </p>
          </CardContent>
        </Card>

        {/* Error Rate */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Error Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.errorRate || 0}%</div>
            <p className="text-xs text-gray-500 mt-1">
              {(metrics?.errorRate || 0) < 1 ? '✓ Excellent' : (metrics?.errorRate || 0) < 5 ? '⚠ Good' : '✗ High'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Uptime & Detailed Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>System Uptime</CardTitle>
            <CardDescription>Last 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Overall Uptime</span>
                <Badge>{(metrics?.uptime || 0).toFixed(2)}%</Badge>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-600 h-2 rounded-full"
                  style={{ width: `${metrics?.uptime || 0}%` }}
                />
              </div>
              <div className="text-xs text-gray-500">
                Downtime: {((100 - (metrics?.uptime || 0)) * 43200 / 100).toFixed(1)} seconds in 30 days
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Links</CardTitle>
            <CardDescription>Admin resources</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <a href="https://sentry.io" target="_blank" rel="noopener noreferrer" className="block text-sm text-blue-600 hover:underline">
              → View on Sentry
            </a>
            <a href="https://analytics.google.com" target="_blank" rel="noopener noreferrer" className="block text-sm text-blue-600 hover:underline">
              → Google Analytics
            </a>
            <a href="/admin/logs" className="block text-sm text-blue-600 hover:underline">
              → View Logs
            </a>
            <a href="/admin/alerts" className="block text-sm text-blue-600 hover:underline">
              → Manage Alerts
            </a>
          </CardContent>
        </Card>
      </div>

      {/* Real-time Events */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Events</CardTitle>
          <CardDescription>Last 10 activities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between py-2 border-b">
              <span>User signup</span>
              <span className="text-gray-500">2 min ago</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span>Service booking completed</span>
              <span className="text-gray-500">5 min ago</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span>Provider dashboard accessed</span>
              <span className="text-gray-500">8 min ago</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span>API rate limit triggered</span>
              <span className="text-gray-500">15 min ago</span>
            </div>
            <div className="flex justify-between py-2">
              <span>System health check passed</span>
              <span className="text-gray-500">30 min ago</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
