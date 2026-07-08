export const formatDistance = (meters: number): string => {
  const value = Number(meters ?? 0);

  if (value < 1000) {
    return `${Math.round(value)}m away`;
  }

  return `${(value / 1000).toFixed(1)}km away`;
};
