"use client";

import { ReactNode, useEffect, useState } from "react";
import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
      },
    },
  });
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [client] = useState(() => createQueryClient());

  useEffect(() => {
    document.body.dataset.theme = document.body.dataset.theme ?? "dark";
  }, []);

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
