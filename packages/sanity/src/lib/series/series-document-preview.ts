export const seriesDocumentPreview = {
  select: {
    title: "title",
    status: "status",
    media: "coverArt.image",
  },
  prepare: ({
    title,
    status,
    media,
  }: {
    title?: string;
    status?: string;
    media?: string;
  }) => ({
    title,
    subtitle: status === "archived" ? "Archived" : "Active",
    media,
  }),
};
