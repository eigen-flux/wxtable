import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { WeatherData, SortField, SortOrder, ProcessedData, WeatherParam, ViewMode } from "../types/weather";
import { WEATHER_API_URL } from "../constants/weather";
import { processWeatherData } from "../utils/weatherUtils";

const CACHE_KEY = "weather_obs_cache";
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

export const useWeather = (
  sortField: SortField,
  sortOrder: SortOrder,
  rowCount: number,
  selectedParams: WeatherParam[],
  viewMode: ViewMode,
  addLog: (msg: string) => void
) => {
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [initialRowCount, setInitialRowCount] = useState<number>(20);
  const hasFetched = useRef(false);

  const fetchData = useCallback(async (force: boolean = false) => {
    setLoading(true);
    setError(null);
    
    try {
      if (!force) {
        const cachedStr = localStorage.getItem(CACHE_KEY);
        if (cachedStr) {
          const cached = JSON.parse(cachedStr);
          if (Date.now() - cached.timestamp < CACHE_TTL_MS) {
            setData({ rows: cached.data });
            setInitialRowCount(cached.data.length - 3);
            addLog("Loaded data from cache.");
            setLoading(false);
            return;
          }
        }
      }

      addLog("Fetching IMD Observations...");
      const response = await fetch(WEATHER_API_URL);

      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}`);
      }

      const result = await response.json();
      if (result.success && result.data.length > 0) {
        setData({ rows: result.data });
        setInitialRowCount(result.data.length - 3);
        
        // Save to cache
        localStorage.setItem(CACHE_KEY, JSON.stringify({
          data: result.data,
          timestamp: Date.now()
        }));
        
        addLog("Data synchronized.");
      } else {
        setError("Source structure mismatch.");
        addLog("Error: Table not found.");
      }
    } catch (err: any) {
      const msg = err?.message || "Connection error.";
      setError(msg);
      addLog(`Network failure: ${msg}`);
      
      // Fallback to cache on error if available
      const cachedStr = localStorage.getItem(CACHE_KEY);
      if (cachedStr) {
        try {
          const cached = JSON.parse(cachedStr);
          setData({ rows: cached.data });
          setInitialRowCount(cached.data.length - 3);
          addLog("Loaded stale data from cache.");
        } catch {
          // Corrupted cache, ignore
        }
      }
    } finally {
      setLoading(false);
    }
  }, [addLog]);

  // Fetch once on mount
  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true;
      fetchData();
    }
  }, [fetchData]);

  const processedData = useMemo(() => {
    return processWeatherData(data, sortField, sortOrder, rowCount, selectedParams, viewMode);
  }, [data, sortField, sortOrder, rowCount, selectedParams, viewMode]);

  return {
    data,
    processedData,
    loading,
    error,
    fetchData: () => fetchData(true), // Expose forceful fetch
    initialRowCount
  };
};
