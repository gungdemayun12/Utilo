export const LIMITS = {
  pdfMaxBytesDesktop: 100 * 1024 * 1024,
  pdfMaxBytesMobile: 50 * 1024 * 1024,
  pdfMaxPagesDesktop: 500,
  pdfMaxPagesMobile: 200,
  imageMaxBytes: 25 * 1024 * 1024,
  imageMaxCount: 50,
  batchMaxBytes: 200 * 1024 * 1024,
  targetMinBytes: 50 * 1024,
  targetMaxBytes: 50 * 1024 * 1024,
} as const;

type UserAgentDataLike = {
  mobile?: boolean;
};

export function isMobileDevice(): boolean {
  if (typeof window === "undefined") return false;

  const nav = navigator as Navigator & { userAgentData?: UserAgentDataLike };
  if (nav.userAgentData?.mobile) return true;

  return window.matchMedia("(max-width: 768px)").matches;
}

export type DeviceLimits = {
  mobile: boolean;
  pdfMaxBytes: number;
  pdfMaxPages: number;
};

export function getDeviceLimits(): DeviceLimits {
  const mobile = isMobileDevice();
  return {
    mobile,
    pdfMaxBytes: mobile ? LIMITS.pdfMaxBytesMobile : LIMITS.pdfMaxBytesDesktop,
    pdfMaxPages: mobile ? LIMITS.pdfMaxPagesMobile : LIMITS.pdfMaxPagesDesktop,
  };
}
