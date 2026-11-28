'use client';

import { createContext, useCallback, useContext } from 'react';

type Messages = Record<string, unknown>;

const StringsContext = createContext<Messages>({});

/**
 * Plain-string lookup for client components (header, menu, form). These strings have no
 * ICU placeholders, so next-intl's message formatter stays out of the browser bundle.
 * The strings come from messages/*.json via the server layout.
 */
export function StringsProvider({
  messages,
  children,
}: {
  messages: Messages;
  children: React.ReactNode;
}) {
  return <StringsContext.Provider value={messages}>{children}</StringsContext.Provider>;
}

export function useT(namespace: string) {
  const messages = useContext(StringsContext);
  return useCallback(
    (key: string): string => {
      const value = `${namespace}.${key}`
        .split('.')
        .reduce<unknown>(
          (obj, k) => (obj && typeof obj === 'object' ? (obj as Messages)[k] : undefined),
          messages,
        );
      return typeof value === 'string' ? value : `${namespace}.${key}`;
    },
    [messages, namespace],
  );
}
