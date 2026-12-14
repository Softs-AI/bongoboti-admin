export const getClientDeviceInfo = () => {
  const ua = navigator.userAgent;

  let browser = "Unknown";
  if (/Edg\//.test(ua)) browser = "Edge";
  else if (/OPR\/|Opera/.test(ua)) browser = "Opera";
  else if (/Chrome\//.test(ua)) browser = "Chrome";
  else if (/Firefox\//.test(ua)) browser = "Firefox";
  else if (/Safari\//.test(ua)) browser = "Safari";

  let deviceName = "Unknown";
  if (/iPhone/.test(ua)) deviceName = "iPhone";
  else if (/iPad/.test(ua)) deviceName = "iPad";
  else if (/Android/.test(ua) && /Mobile/.test(ua)) deviceName = "Android Phone";
  else if (/Android/.test(ua)) deviceName = "Android Tablet";
  else if (/Windows NT 10/.test(ua)) deviceName = "Windows 10/11";
  else if (/Windows/.test(ua)) deviceName = "Windows";
  else if (/Mac OS X/.test(ua)) deviceName = "macOS";
  else if (/CrOS/.test(ua)) deviceName = "Chrome OS";
  else if (/Linux/.test(ua)) deviceName = "Linux";

  return { deviceName, browser };
};

export const getSessionIdFromToken = (token: string): string | null => {
  try {
    const payloadBase64 = token.split(".")[1];
    const payloadJson = atob(payloadBase64);
    const payload = JSON.parse(payloadJson);
    return payload.sessionId ?? null;
  } catch {
    return null;
  }
};
