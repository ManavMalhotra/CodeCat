"use client";

import React, { createContext, useContext, useCallback, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getPlatformSettings } from "@/services/api";
import { getCurrencyMeta, formatCurrency as fmtCurrency } from "@/lib/format";
import { useAuth } from "@/context/AuthContext";
import { queryKeys, STALE } from "@/lib/queryClient";
import { TEACHER_EARNINGS_UI } from "@/lib/features";

const DEFAULT_CONFIG = {
  platformName: "CodeCat",
  supportEmail: "support@codecatjunior.com",
  currency: "INR",
  defaultTeacherRate: 500,
  maxCoursePrice: 50000,
  platformFee: 15,
  maintenanceMode: false,
  teacherEarningsEnabled: true,
};

function normalizeConfig(data, base = DEFAULT_CONFIG) {
  if (!data || typeof data !== "object") return base;
  return {
    ...DEFAULT_CONFIG,
    ...base,
    ...data,
    currency: String(data.currency || base.currency || "INR").toUpperCase(),
    defaultTeacherRate: Number(data.defaultTeacherRate ?? base.defaultTeacherRate ?? 500),
    maxCoursePrice: Number(data.maxCoursePrice ?? base.maxCoursePrice ?? 50000),
    platformFee: Number(data.platformFee ?? base.platformFee ?? 15),
    teacherEarningsEnabled: data.teacherEarningsEnabled !== false,
  };
}

const PlatformConfigContext = createContext(null);

export function PlatformConfigProvider({ children }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: config = DEFAULT_CONFIG, isFetched } = useQuery({
    queryKey: queryKeys.platformSettings,
    enabled: Boolean(user),
    staleTime: STALE.STATIC,
    queryFn: async () => {
      const res = await getPlatformSettings();
      return normalizeConfig(res?.data);
    },
  });

  const refreshConfig = useCallback(async () => {
    if (!user) return;
    await queryClient.invalidateQueries({ queryKey: queryKeys.platformSettings });
  }, [queryClient, user]);

  const setConfigLocal = useCallback(
    (next) => {
      queryClient.setQueryData(queryKeys.platformSettings, (prev) =>
        normalizeConfig(next, prev || DEFAULT_CONFIG)
      );
    },
    [queryClient]
  );

  const loaded = !user || isFetched;
  const meta = getCurrencyMeta(config.currency);

  const value = useMemo(
    () => ({
      config,
      loaded,
      currency: meta.code,
      currencySymbol: meta.symbol,
      defaultTeacherRate: config.defaultTeacherRate,
      platformName: config.platformName || "CodeCat",
      teacherEarningsEnabled: TEACHER_EARNINGS_UI && config.teacherEarningsEnabled !== false,
      formatMoney: (amount, options) => fmtCurrency(amount, meta.code, options),
      refreshConfig,
      setConfigLocal,
    }),
    [config, loaded, meta.code, meta.symbol, refreshConfig, setConfigLocal]
  );

  return (
    <PlatformConfigContext.Provider value={value}>
      {children}
    </PlatformConfigContext.Provider>
  );
}

export function usePlatformConfig() {
  const ctx = useContext(PlatformConfigContext);
  if (!ctx) {
    const meta = getCurrencyMeta("INR");
    return {
      config: DEFAULT_CONFIG,
      loaded: false,
      currency: meta.code,
      currencySymbol: meta.symbol,
      defaultTeacherRate: DEFAULT_CONFIG.defaultTeacherRate,
      platformName: DEFAULT_CONFIG.platformName,
      teacherEarningsEnabled: TEACHER_EARNINGS_UI,
      formatMoney: (amount, options) => fmtCurrency(amount, meta.code, options),
      refreshConfig: async () => {},
      setConfigLocal: () => {},
    };
  }
  return ctx;
}
