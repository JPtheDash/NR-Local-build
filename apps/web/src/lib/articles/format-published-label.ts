export const formatPublishedLabel = (
  publicationDate: string | null,
): string => {
  if (!publicationDate) {
    return "";
  }

  const date = new Date(publicationDate);
  const datePart = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
  const timePart = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  })
    .format(date)
    .toLowerCase();

  return `${datePart} ${timePart}`;
};
