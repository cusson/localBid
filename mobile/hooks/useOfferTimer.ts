import { useEffect, useMemo, useState } from 'react';

import { formatTimeRemaining } from '@/utils/formatTimeRemaining';

export const useOfferTimer = (expires_at?: string | null) => {
  const [timeRemaining, setTimeRemaining] = useState(expires_at ? formatTimeRemaining(expires_at) : '');

  useEffect(() => {
    if (!expires_at) {
      setTimeRemaining('');
      return;
    }

    const update = () => setTimeRemaining(formatTimeRemaining(expires_at));

    update();
    const interval = setInterval(update, 60000);

    return () => clearInterval(interval);
  }, [expires_at]);

  const isExpired = useMemo(() => timeRemaining === 'Expired', [timeRemaining]);

  return { timeRemaining, isExpired };
};
