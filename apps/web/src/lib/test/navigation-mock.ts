import { vi } from "vitest";

/* eslint-disable @eslint-react/no-unnecessary-use-prefix -- mirrors next/navigation hook names */

type NavigationMockState = {
  pathname: string;
};

function defaultNavigationMockState(): NavigationMockState {
  return { pathname: "/" };
}

export const navigationMockState: NavigationMockState =
  defaultNavigationMockState();

export const navigationMocks = {
  push: vi.fn(),
  replace: vi.fn(),
  refresh: vi.fn(),
};

export function resetNavigationMockState() {
  Object.assign(navigationMockState, defaultNavigationMockState());
  navigationMocks.push.mockReset();
  navigationMocks.replace.mockReset();
  navigationMocks.refresh.mockReset();
}

export function setNavigationMockPathname(pathname: string) {
  navigationMockState.pathname = pathname;
}

export function buildNavigationMock() {
  return {
    usePathname: () => navigationMockState.pathname,
    useRouter: () => ({
      push: navigationMocks.push,
      replace: navigationMocks.replace,
      refresh: navigationMocks.refresh,
    }),
  };
}
