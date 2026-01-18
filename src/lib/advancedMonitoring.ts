/**
 * Advanced Monitoring Utilities
 * 
 * Integrates with Grafana, DataDog, or other monitoring platforms
 * Provides custom metrics, dashboards, and alerting configuration
 */

/**
 * Monitoring metrics collector
 */
export interface MetricEvent {
  name: string;
  value: number;
  timestamp: Date;
  tags?: Record<string, string>;
  unit?: string;
}

export class MetricsCollector {
  private static metrics: MetricEvent[] = [];
  private static readonly MAX_METRICS = 1000;

  /**
   * Record a metric
   */
  static recordMetric(
    name: string,
    value: number,
    tags?: Record<string, string>,
    unit?: string,
  ): void {
    const metric: MetricEvent = {
      name,
      value,
      timestamp: new Date(),
      tags,
      unit: unit || 'count',
    };

    this.metrics.push(metric);

    // Keep only recent metrics
    if (this.metrics.length > this.MAX_METRICS) {
      this.metrics = this.metrics.slice(-this.MAX_METRICS);
    }

    // Send to external service if configured
    this.sendToMonitoringService(metric);
  }

  /**
   * Record page performance metrics
   */
  static recordPageMetrics(pageName: string): void {
    if (!window.performance) return;

    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    if (!navigation) return;

    // First Contentful Paint (FCP)
    const fcp = performance.getEntriesByName('first-contentful-paint')[0] as PerformanceEntry;
    if (fcp) {
      this.recordMetric('page.fcp', fcp.startTime, { page: pageName }, 'ms');
    }

    // Largest Contentful Paint (LCP)
    const lcp = performance.getEntriesByType('largest-contentful-paint').pop() as PerformanceEntry;
    if (lcp) {
      this.recordMetric('page.lcp', lcp.startTime, { page: pageName }, 'ms');
    }

    // Cumulative Layout Shift (CLS)
    let cls = 0;
    performance.getEntriesByType('layout-shift').forEach((entry: PerformanceEntry) => {
      if (!(entry as any).hadRecentInput) {
        cls += (entry as any).value;
      }
    });
    this.recordMetric('page.cls', cls, { page: pageName });

    // Total time to interactive
    const tti = navigation.domInteractive - navigation.fetchStart;
    this.recordMetric('page.tti', tti, { page: pageName }, 'ms');

    // Total page load time
    const pageLoadTime = navigation.loadEventEnd - navigation.fetchStart;
    this.recordMetric('page.load_time', pageLoadTime, { page: pageName }, 'ms');
  }

  /**
   * Record API call metrics
   */
  static recordApiMetric(
    endpoint: string,
    method: string,
    statusCode: number,
    duration: number,
  ): void {
    this.recordMetric('api.request', duration, {
      endpoint,
      method,
      status: statusCode.toString(),
    }, 'ms');

    // Record error rate
    if (statusCode >= 400) {
      this.recordMetric('api.error', 1, { endpoint, status: statusCode.toString() });
    }
  }

  /**
   * Record user action metrics
   */
  static recordUserAction(action: string, metadata?: Record<string, string>): void {
    this.recordMetric('user.action', 1, { action, ...metadata });
  }

  /**
   * Record conversion funnel
   */
  static recordConversion(funnelName: string, step: string): void {
    this.recordMetric('conversion.step', 1, {
      funnel: funnelName,
      step,
    });
  }

  /**
   * Get all collected metrics
   */
  static getMetrics(): MetricEvent[] {
    return [...this.metrics];
  }

  /**
   * Get metrics summary for dashboard
   */
  static getMetricsSummary(): Record<string, { count: number; avg: number; max: number }> {
    const summary: Record<string, { count: number; avg: number; max: number }> = {};

    this.metrics.forEach((metric) => {
      if (!summary[metric.name]) {
        summary[metric.name] = { count: 0, avg: 0, max: 0 };
      }

      summary[metric.name].count += 1;
      summary[metric.name].avg = (summary[metric.name].avg * (summary[metric.name].count - 1) + metric.value) / summary[metric.name].count;
      summary[metric.name].max = Math.max(summary[metric.name].max, metric.value);
    });

    return summary;
  }

  /**
   * Send metric to external monitoring service
   */
  private static sendToMonitoringService(metric: MetricEvent): void {
    // Implement based on your monitoring platform:
    //
    // For Grafana/Prometheus:
    // fetch('/metrics', {
    //   method: 'POST',
    //   body: JSON.stringify(metric),
    // });
    //
    // For DataDog:
    // window.DD_RUM?.addAction(metric.name, metric.value);
    //
    // For CloudWatch:
    // aws.cloudwatch.putMetricData({...});
    //
    // For Elastic:
    // elastic.apm.recordMetric(metric.name, metric.value);

    // For now, log in development
    if (import.meta.env.MODE === 'development') {
      console.debug('[Metrics]', metric);
    }
  }
}

/**
 * Performance monitoring hook
 */
export function usePerformanceMonitor(pageName: string) {
  if (typeof window !== 'undefined') {
    // Record page metrics when component mounts
    if (window.requestIdleCallback) {
      window.requestIdleCallback(() => {
        MetricsCollector.recordPageMetrics(pageName);
      });
    } else {
      setTimeout(() => {
        MetricsCollector.recordPageMetrics(pageName);
      }, 0);
    }
  }
}

/**
 * Grafana Dashboard Configuration (JSON Model)
 */
export const GRAFANA_DASHBOARD_CONFIG = {
  dashboard: {
    title: 'Nairobi Service Connect - Application Monitoring',
    description: 'Real-time monitoring of application performance, user activity, and system health',
    tags: ['nairobi-service-connect', 'application', 'performance'],
    panels: [
      {
        id: 1,
        title: 'Active Users (Real-time)',
        targets: [{ expr: 'active_users' }],
        type: 'stat',
      },
      {
        id: 2,
        title: 'Page Load Time (p95)',
        targets: [{ expr: 'histogram_quantile(0.95, page_load_time)' }],
        type: 'graph',
        yaxes: [{ label: 'ms' }],
      },
      {
        id: 3,
        title: 'API Request Duration',
        targets: [
          { expr: 'histogram_quantile(0.50, api_request_duration)', legendFormat: 'p50' },
          { expr: 'histogram_quantile(0.95, api_request_duration)', legendFormat: 'p95' },
          { expr: 'histogram_quantile(0.99, api_request_duration)', legendFormat: 'p99' },
        ],
        type: 'graph',
        yaxes: [{ label: 'ms' }],
      },
      {
        id: 4,
        title: 'Error Rate (5min)',
        targets: [{ expr: 'rate(api_errors_total[5m])' }],
        type: 'graph',
        yaxes: [{ label: 'errors/sec' }],
      },
      {
        id: 5,
        title: 'Booking Conversion Rate',
        targets: [{ expr: 'booking_conversions / booking_views' }],
        type: 'gauge',
        min: 0,
        max: 1,
      },
      {
        id: 6,
        title: 'Service Provider Activity',
        targets: [{ expr: 'active_providers' }],
        type: 'stat',
      },
      {
        id: 7,
        title: 'Core Web Vitals',
        targets: [
          { expr: 'core_web_vital_lcp', legendFormat: 'LCP' },
          { expr: 'core_web_vital_fid', legendFormat: 'FID' },
          { expr: 'core_web_vital_cls', legendFormat: 'CLS' },
        ],
        type: 'graph',
      },
      {
        id: 8,
        title: 'Database Query Performance',
        targets: [{ expr: 'histogram_quantile(0.95, db_query_duration)' }],
        type: 'graph',
        yaxes: [{ label: 'ms' }],
      },
    ],
    alerts: [
      {
        name: 'High Error Rate',
        condition: 'error_rate > 0.05',
        evaluateEvery: '1m',
        forDuration: '5m',
      },
      {
        name: 'Slow API Response',
        condition: 'api_response_p95 > 1000',
        evaluateEvery: '2m',
        forDuration: '5m',
      },
      {
        name: 'Low Uptime',
        condition: 'uptime < 0.99',
        evaluateEvery: '5m',
        forDuration: '10m',
      },
      {
        name: 'High CPU Usage',
        condition: 'cpu_usage > 0.80',
        evaluateEvery: '1m',
        forDuration: '5m',
      },
    ],
  },
};

/**
 * AlertManager Configuration (for Prometheus/Grafana)
 */
export const ALERT_MANAGER_CONFIG = {
  global: {
    resolve_timeout: '5m',
    slack_api_url: process.env.SLACK_WEBHOOK_URL || '',
  },
  route: {
    receiver: 'default',
    group_by: ['alertname', 'cluster', 'service'],
    group_wait: '10s',
    group_interval: '10s',
    repeat_interval: '12h',
    routes: [
      {
        receiver: 'critical',
        group_by: ['alertname'],
        match: { severity: 'critical' },
        group_wait: '0s',
        repeat_interval: '1h',
      },
      {
        receiver: 'warning',
        match: { severity: 'warning' },
        group_interval: '5m',
        repeat_interval: '4h',
      },
    ],
  },
  receivers: [
    {
      name: 'default',
      slack_configs: [
        {
          channel: '#alerts',
          title: 'Alert: {{ .GroupLabels.alertname }}',
          text: '{{ range .Alerts }}{{ .Annotations.description }}{{ end }}',
        },
      ],
    },
    {
      name: 'critical',
      slack_configs: [
        {
          channel: '#critical-alerts',
          title: '🚨 CRITICAL: {{ .GroupLabels.alertname }}',
        },
      ],
      email_configs: [
        {
          to: process.env.ALERT_EMAIL || 'ops@example.com',
          from: 'alerts@nairobiserviceconnect.com',
          smarthost: 'smtp.gmail.com:587',
        },
      ],
    },
    {
      name: 'warning',
      slack_configs: [
        {
          channel: '#warnings',
        },
      ],
    },
  ],
};

/**
 * DataDog Agent Configuration
 */
export const DATADOG_CONFIG = {
  api_key: process.env.DATADOG_API_KEY || '',
  app_key: process.env.DATADOG_APP_KEY || '',
  site: 'datadoghq.com', // or datadoghq.eu
  logs: {
    enabled: true,
    service: 'nairobi-service-connect',
    env: import.meta.env.MODE,
    version: process.env.VITE_APP_VERSION || '1.0.0',
  },
  apm: {
    enabled: true,
    sample_rate: import.meta.env.MODE === 'production' ? 0.1 : 1.0,
  },
  synthetics: {
    enabled: true,
    locations: ['aws:us-east-1', 'aws:eu-west-1'],
    interval: 300, // 5 minutes
  },
  monitors: [
    {
      type: 'metric alert',
      query: 'avg:system.cpu{*} > 0.8',
      name: 'High CPU Usage Alert',
      message: 'CPU usage is high on {{ host.name }}',
    },
    {
      type: 'service level objective',
      name: 'API Uptime SLO',
      target: 0.99,
      timeframe: 'month',
    },
  ],
};

/**
 * Custom metrics exporter for Prometheus
 */
export function exportMetricsForPrometheus(): string {
  const metrics = MetricsCollector.getMetricsSummary();
  let output = '';

  Object.entries(metrics).forEach(([name, data]) => {
    output += `# HELP ${name} ${name}\n`;
    output += `# TYPE ${name} gauge\n`;
    output += `${name}_count ${data.count}\n`;
    output += `${name}_avg ${data.avg}\n`;
    output += `${name}_max ${data.max}\n`;
  });

  return output;
}

/**
 * Export metrics endpoint handler (for API)
 */
export async function metricsEndpointHandler(req: Request): Promise<Response> {
  if (req.method !== 'GET') {
    return new Response('Method not allowed', { status: 405 });
  }

  const metricsText = exportMetricsForPrometheus();
  return new Response(metricsText, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}
