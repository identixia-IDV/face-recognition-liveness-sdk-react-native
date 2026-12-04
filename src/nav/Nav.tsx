import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

export type TabKey = 'overview' | 'people' | 'identify' | 'lab' | 'settings';

type NavState = {
  tab: TabKey;
  stackDepth: number;
  setTab: (t: TabKey) => void;
  push: (node: React.ReactNode) => void;
  pop: () => void;
};

const NavContext = createContext<NavState | null>(null);

export function useNav(): NavState {
  const ctx = useContext(NavContext);
  if (!ctx) throw new Error('useNav must be used within NavProvider');
  return ctx;
}

/**
 * Minimal, dependency-free navigation: five bottom tabs with a push/pop stack
 * of full-screen detail routes layered on top (the tab bar hides while the
 * stack is non-empty), mirroring the Flutter app's "push over tabs" pattern.
 */
export function NavProvider({
  children,
}: {
  children: (args: { tab: TabKey; top: React.ReactNode | null; showTabBar: boolean }) => React.ReactNode;
}) {
  const [tab, setTab] = useState<TabKey>('overview');
  const [stack, setStack] = useState<React.ReactNode[]>([]);

  const push = useCallback((node: React.ReactNode) => setStack((s) => [...s, node]), []);
  const pop = useCallback(() => setStack((s) => s.slice(0, -1)), []);
  const switchTab = useCallback((t: TabKey) => {
    setStack([]);
    setTab(t);
  }, []);

  const value = useMemo<NavState>(
    () => ({ tab, stackDepth: stack.length, setTab: switchTab, push, pop }),
    [tab, stack.length, switchTab, push, pop],
  );

  const top = stack.length > 0 ? stack[stack.length - 1] : null;

  return (
    <NavContext.Provider value={value}>
      {children({ tab, top, showTabBar: stack.length === 0 })}
    </NavContext.Provider>
  );
}
