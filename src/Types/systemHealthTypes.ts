export type ComponentState = "operational" | "degraded" | "down" | "unknown";

export interface ApiProcessHealth {
  key: string;
  name: string;
  state: ComponentState;
  note: string;
  heapUsed: number;
  heapTotal: number;
  heapPercent: number;
  rss: number;
  eventLoopLag: number;
  load: number;
  cores: number;
  uptime: number;
  nodeVersion: string;
  pid: number;
}

export interface MongoHealth {
  key: string;
  name: string;
  state: ComponentState;
  note: string;
  host: string;
  database: string;
  version: string;
  connectionsInUse: number;
  connectionsAvailable: number;
  responseTime: number;
}

export interface RedisHealth {
  key: string;
  name: string;
  state: ComponentState;
  note: string;
  responseTime: number;
  memoryUsed: string;
  peakMemory: string;
}

export interface QueueHealth {
  key: string;
  name: string;
  state: ComponentState;
  note: string;
  waiting: number;
  active: number;
  failed: number;
  delayed: number;
  completed: number;
}

export interface SocketHealth {
  key: string;
  name: string;
  state: ComponentState;
  note: string;
  clients: number;
}

export interface TrafficTimelinePoint {
  time: string;
  requests: number;
  errors: number;
}

export interface EndpointStat {
  route: string;
  count: number;
  errors: number;
  averageDuration: number;
}

export interface StatusMix {
  "2xx": number;
  "3xx": number;
  "4xx": number;
  "5xx": number;
}

export interface TrafficSnapshot {
  windowSeconds: number;
  throughputPerMinute: number;
  throughputPerSecond: number;
  inFlight: number;
  peakInFlight: number;
  errorRate: number;
  serverErrorRate: number;
  latency: { p50: number; p95: number; p99: number; average: number };
  sinceRestart: {
    requests: number;
    serverErrors: number;
    averageResponseTime: number;
    startedAt: string;
  };
  statusMix: StatusMix;
  timeline: TrafficTimelinePoint[];
  endpoints: EndpointStat[];
  sampleSize: number;
}

export interface SystemHealthResult {
  status: ComponentState;
  environment: string;
  version: string;
  api: ApiProcessHealth;
  mongo: MongoHealth;
  redis: RedisHealth;
  queue: QueueHealth;
  socket: SocketHealth;
  traffic: TrafficSnapshot;
  checkedAt: string;
}

export interface SystemHealthResponse {
  success: boolean;
  message: string;
  result: SystemHealthResult;
}

/* ------------------------- storefront visitor traffic ------------------------- */

export interface TrafficPoint {
  time: string;
  views: number;
}

export interface TrafficPage {
  path: string;
  title?: string;
  activeUsers: number;
  views: number;
}

export interface TrafficBreakdown {
  label: string;
  visitors: number;
}

export interface LiveVisitorEvent {
  id: string;
  type: string;
  path?: string;
  label?: string;
  country?: string;
  device?: string;
  time: string;
}

export interface RealtimeTrafficResult {
  activeVisitors: number;
  previousActiveVisitors?: number;
  pageViewsLastHour: number;
  ordersLastHour?: number;
  addToCartLastHour?: number;
  timeline: TrafficPoint[];
  topPages: TrafficPage[];
  sources: TrafficBreakdown[];
  devices: TrafficBreakdown[];
  countries?: TrafficBreakdown[];
  recentEvents: LiveVisitorEvent[];
  updatedAt: string;
}

export interface RealtimeTrafficResponse {
  success: boolean;
  message: string;
  result: RealtimeTrafficResult;
}
