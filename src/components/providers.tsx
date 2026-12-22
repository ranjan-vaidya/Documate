"use client";

import { useState, type ReactNode } from "react";
import { AiConnectProvider } from "@tensorpass/aiconnect-react";
import { getAiConnectClient } from "@/lib/aiconnect-client";

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(() => getAiConnectClient());

  return <AiConnectProvider client={client}>{children}</AiConnectProvider>;
}
