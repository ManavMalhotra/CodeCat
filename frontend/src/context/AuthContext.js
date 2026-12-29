"use client";

import React, { createContext, useContext, useEffect, useState, useMemo, useCallback, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import { auth } from "@/services/firebase";
import { createUser, getMe } from "@/services/api";
import { queryKeys } from "@/lib/queryClient";
import { getBrowserTimezone } from "@/lib/format";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const hadUserRef = useRef(false);

  const loadAndCacheProfile = useCallback(async () => {
    const res = await getMe();
    setProfile(res.data);
    queryClient.setQueryData(queryKeys.me, res.data);
    return res.data;
  }, [queryClient]);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return undefined;
    }

    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);

      if (firebaseUser) {
        hadUserRef.current = true;
        try {
          await loadAndCacheProfile();
        } catch (e) {
          console.error("Failed to fetch profile:", e);
        }
      } else {
        setProfile(null);
        // Only clear cached user data when signing out from an active session,
        // never on initial anonymous page load (which wipes public queries).
        if (hadUserRef.current) {
          hadUserRef.current = false;
          queryClient.clear();
        }
      }

      setLoading(false);
    });

    return unsub;
  }, [loadAndCacheProfile, queryClient]);

  const register = useCallback(async (name, email, password, role) => {
    if (!auth) throw new Error("Authentication is not configured.");
    const cred = await createUserWithEmailAndPassword(auth, email, password);

    await createUser({
      id: cred.user.uid,
      name,
      email,
      role,
      createdAt: Date.now(),
    });

    queryClient.clear();
    await loadAndCacheProfile();
    return cred.user;
  }, [loadAndCacheProfile, queryClient]);

  const login = useCallback(async (email, password) => {
    if (!auth) throw new Error("Authentication is not configured.");
    const cred = await signInWithEmailAndPassword(auth, email, password);
    queryClient.clear();
    await loadAndCacheProfile();
    return cred.user;
  }, [loadAndCacheProfile, queryClient]);

  const logout = useCallback(async () => {
    if (auth) await signOut(auth);
    setUser(null);
    setProfile(null);
    queryClient.clear();
  }, [queryClient]);

  const refreshProfile = useCallback(async () => {
    try {
      await loadAndCacheProfile();
    } catch (e) {
      console.error(e);
    }
  }, [loadAndCacheProfile]);

  const timeZone = profile?.timezone || getBrowserTimezone();

  const value = useMemo(
    () => ({ user, profile, timeZone, loading, register, login, logout, refreshProfile }),
    [user, profile, timeZone, loading, register, login, logout, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
};
