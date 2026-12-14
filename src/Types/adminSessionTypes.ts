export interface AdminSessionUser {
  _id: string;
  name: string;
  email: string;
  mobileNumber: string;
  role: string;
  profilePicture?: string;
}

export interface AdminSession {
  _id: string;
  sessionId: string;
  userId: AdminSessionUser | string;
  deviceName: string;
  browser: string;
  deviceType: string;
  ipAddress: string;
  city: string;
  region: string;
  country: string;
  locationLabel: string;
  userAgent: string;
  isRevoked: boolean;
  lastActiveAt: string;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminSessionsResponse {
  success: boolean;
  message: string;
  results: AdminSession[];
}

export interface TerminateSessionResponse {
  success: boolean;
  message: string;
  terminatedSessionId: string;
  isCurrentSession: boolean;
}
