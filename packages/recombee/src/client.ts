import { ApiClient } from "recombee-api-client";

export type RecombeeClientConfig = {
  databaseId: string;
  privateToken: string;
  region?: string;
};

export const createRecombeeClient = ({
  databaseId,
  privateToken,
  region = "us-west",
}: RecombeeClientConfig): ApiClient =>
  new ApiClient(databaseId, privateToken, { region });

export { type ApiClient } from "recombee-api-client";
