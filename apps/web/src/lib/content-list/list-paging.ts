export type ContentListPageOptions = Readonly<{
  query: string;
  page: number;
  hitsPerPage: number;
}>;

// GROQ `match` treats `*` as a wildcard; a trailing wildcard makes the last
// typed word prefix-match while the user is still typing it.
export const toGroqMatchTerm = (query: string): string => {
  const cleaned = query.replaceAll(/["*]/gu, " ").trim();
  return cleaned === "" ? "" : `${cleaned}*`;
};
