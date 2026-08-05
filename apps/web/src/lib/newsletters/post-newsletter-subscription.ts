/** Posts one subscription to the public email-capture endpoint. */
export const postNewsletterSubscription = async (
  email: string,
  newsletterId: string,
): Promise<boolean> => {
  try {
    const response = await fetch("/api/newsletter-subscriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, newsletterId }),
    });
    return response.ok;
  } catch {
    return false;
  }
};
