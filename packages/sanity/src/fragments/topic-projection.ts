export const topicVisibleRefFilter = /* groq */ `_ref in *[_type == "topic" && (hideOnFrontend != true)]._id`;

export const topicL2TopicsProjection = /* groq */ `"l2Topics": *[_type == "topic" && parent._ref == ^._id && defined(slug.current) && (hideOnFrontend != true)] | order(title asc) {
  title,
  "slug": slug.current
}`;

export const topicParentProjection = /* groq */ `"parent": select(!(parent->hideOnFrontend == true) => parent->{
  _id,
  title,
  "slug": slug.current
})`;

/**
 * The id set a topic's article list draws from: an L1 matches its own and its
 * L2 children's articles, an L2 only its own.
 *
 * Project this in a first pass and filter with `topicArticlesByIdsFilter` in a
 * chained second pass. Resolving the child lookup inline in the article filter
 * instead re-runs a root scan per candidate article and times the query out on
 * a large dataset — the same trap `TOPIC_HUB_QUERY` documents.
 */
export const topicArticleIdsProjection = /* groq */ `"topicIds": [_id] + *[_type == "topic" && parent._ref == ^._id]._id`;

// Pairs with `topicArticleIdsProjection`. `references()` is index-backed;
// comparing against the hoisted array directly is not.
export const topicArticlesByIdsFilter = /* groq */ `_type == "article" && defined(slug.current) && references(^.topicIds)`;

// Everything a listing header renders for one entry, so an L1 and its L2s are
// interchangeable as the page subject.
export const topicHubEntryProjection = /* groq */ `
  _id,
  title,
  "slug": slug.current,
  description,
  logo {
    alt,
    ...,
    "dimensions": asset->metadata.dimensions,
    "lqip": asset->metadata.lqip
  }
`;

export const topicHubL2TopicsProjection = /* groq */ `"l2Topics": *[
  _type == "topic" &&
  parent._ref == ^._id &&
  defined(slug.current) &&
  (hideOnFrontend != true)
] | order(title asc) {
  ${topicHubEntryProjection}
}`;
