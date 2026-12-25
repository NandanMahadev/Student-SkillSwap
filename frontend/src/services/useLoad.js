import { useCallback, useEffect, useState } from 'react';
import api, { errorMessage } from './api';

// Loads data from a GET API. Call reload() after changing something.
export default function useLoad(url) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    try {
      const response = await api.get(url);
      setData(response.data);
      setError('');
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [url]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, error, reload };
}
