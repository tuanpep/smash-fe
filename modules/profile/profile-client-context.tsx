"use client";

import { createContext, useContext, type ReactNode } from "react";

import { createFakeProfileClient, type ProfileClient } from "./lib/client";

/** Dev/default adapter until smash-api /v1/me is wired. */
export const profileClient = createFakeProfileClient();

const ProfileClientContext = createContext<ProfileClient>(profileClient);

export function ProfileClientProvider({
  client = profileClient,
  children,
}: {
  client?: ProfileClient;
  children: ReactNode;
}) {
  return (
    <ProfileClientContext.Provider value={client}>
      {children}
    </ProfileClientContext.Provider>
  );
}

export function useProfileClient(): ProfileClient {
  return useContext(ProfileClientContext);
}
