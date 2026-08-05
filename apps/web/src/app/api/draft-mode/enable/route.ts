import { defineEnableDraftMode } from "next-sanity/draft-mode";

import { client } from "@/sanity/client";
import { getToken } from "@/sanity/token";

export const { GET } = defineEnableDraftMode({
  client: client.withConfig({ token: getToken() }),
});
