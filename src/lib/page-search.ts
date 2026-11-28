export const PAGE_SEARCH_EVENT = "da:page-search";

export type PageSearchDetail = { query: string };

export function emitPageSearch(query: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<PageSearchDetail>(PAGE_SEARCH_EVENT, {
      detail: { query },
    })
  );
}
