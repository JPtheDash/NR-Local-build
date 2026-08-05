export type NavigationState = Readonly<{
  mobileMenuOpen: boolean;
  sectionsMenuOpen: boolean;
  openPrimaryDropdownLabel: string | null;
}>;

export type NavigationAction =
  | { type: "toggle_mobile_menu" }
  | { type: "close_mobile_menu" }
  | { type: "toggle_sections_menu" }
  | { type: "close_sections_menu" }
  | { type: "toggle_primary_dropdown"; label: string }
  | { type: "close_primary_dropdown" }
  | { type: "close_all_overlays" };

export function navigationReducer(
  state: NavigationState,
  action: NavigationAction,
): NavigationState {
  switch (action.type) {
    case "toggle_mobile_menu": {
      return {
        ...state,
        mobileMenuOpen: !state.mobileMenuOpen,
        sectionsMenuOpen: false,
        openPrimaryDropdownLabel: null,
      };
    }
    case "close_mobile_menu": {
      return { ...state, mobileMenuOpen: false };
    }
    case "toggle_sections_menu": {
      return {
        ...state,
        sectionsMenuOpen: !state.sectionsMenuOpen,
        openPrimaryDropdownLabel: null,
      };
    }
    case "close_sections_menu": {
      return { ...state, sectionsMenuOpen: false };
    }
    case "toggle_primary_dropdown": {
      const isOpen = state.openPrimaryDropdownLabel === action.label;
      return {
        ...state,
        openPrimaryDropdownLabel: isOpen ? null : action.label,
        sectionsMenuOpen: false,
      };
    }
    case "close_primary_dropdown": {
      return { ...state, openPrimaryDropdownLabel: null };
    }
    case "close_all_overlays": {
      return {
        mobileMenuOpen: false,
        sectionsMenuOpen: false,
        openPrimaryDropdownLabel: null,
      };
    }
    default: {
      return state;
    }
  }
}

export function createInitialNavigationState(
  initialMobileMenuOpen: boolean,
  initialSectionsMenuOpen: boolean,
): NavigationState {
  return {
    mobileMenuOpen: initialMobileMenuOpen,
    sectionsMenuOpen: initialSectionsMenuOpen,
    openPrimaryDropdownLabel: null,
  };
}
