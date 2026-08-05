export const buildFacebookShareUrl = (url: string) =>
  `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;

export const buildXShareUrl = (url: string, title: string) =>
  `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`;

export const buildLinkedinShareUrl = (url: string) =>
  `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;

export const buildWhatsappShareUrl = (url: string, title: string) => {
  const message = `${title} ${url}`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
};

export const buildMailShareUrl = (url: string, title: string) =>
  `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`;
