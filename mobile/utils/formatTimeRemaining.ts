export const formatTimeRemaining = (expiresAt: string): string => {
  const expiry = new Date(expiresAt).getTime();
  const now = Date.now();
  const difference = expiry - now;

  if (!Number.isFinite(expiry) || difference <= 0) {
    return 'Expired';
  }

  const totalMinutes = Math.max(0, Math.floor(difference / 60000));
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return `${days}d ${hours}h remaining`;
  }

  if (hours > 0) {
    return `${hours}h ${minutes}m remaining`;
  }

  return `${minutes}m remaining`;
};
