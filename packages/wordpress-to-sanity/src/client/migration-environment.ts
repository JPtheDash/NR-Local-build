export type MigrationSanityEnv = {
  projectId: string;
  dataset: string;
  token: string;
  apiVersion: string;
};

export type MigrationMysqlEnv = {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
};

export type MigrationWorkflowEnv = {
  serverAddress?: string;
  namespace: string;
  taskQueue: string;
};

export type MigrationEnvironment = {
  sanity: MigrationSanityEnv;
  mysql: MigrationMysqlEnv;
  workflow: MigrationWorkflowEnv;
  persistPipelineData: boolean;
  wpUploadsBaseUrl?: string;
};
