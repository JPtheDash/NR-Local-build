export const SEARCH_QUERY_PARAM = "q";

export const readSearchQueryParam = (): string =>
  new URLSearchParams(window.location.search).get(SEARCH_QUERY_PARAM) ?? "";

export const writeSearchQueryParam = (query: string): void => {
  const url = new URL(window.location.href);
  if (query === "") {
    url.searchParams.delete(SEARCH_QUERY_PARAM);
  } else {
    url.searchParams.set(SEARCH_QUERY_PARAM, query);
  }
  // replaceState so typing doesn't flood the history stack; Next syncs
  // native history updates back into the router.
  window.history.replaceState(null, "", url);
};
