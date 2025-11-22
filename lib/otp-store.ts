// Shared in-memory storage for OTPs (in production, use Redis or a database)
// This ensures both send-otp and verify-otp routes use the same Map instance

export const otpStore = new Map<string, { otp: string; expires: number; action: string }>();

export const DEFAULT_OTP = '123456';
