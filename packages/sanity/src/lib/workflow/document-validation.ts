import { validateDocument } from "sanity";
import type {
  ObjectSchemaType,
  Schema,
  SanityClient,
  SchemaType,
  Workspace,
} from "sanity";

// How many error lines a toast lists before collapsing the rest into "+N more".
export const MAX_VALIDATION_ERRORS_SHOWN = 8;

const isObjectType = (type: SchemaType | undefined): type is ObjectSchemaType =>
  Boolean(type?.jsonType === "object" && "fields" in type);

const arrayMemberTypes = (type: SchemaType | undefined): SchemaType[] =>
  type?.jsonType === "array" && "of" in type ? type.of : [];

// Walks the schema from the document type along a marker path, collecting the
// human-readable field titles, e.g. ["seo","metaTitle"] → "SEO › Meta Title".
// Array-item segments (index/keyed) descend into the member type so deeper
// fields still resolve; once a segment can't be resolved, the rest fall back to
// their raw names.
const resolveFieldLabel = (
  schema: Schema,
  documentType: string,
  path: readonly unknown[],
): string => {
  let current: SchemaType | undefined = schema.get(documentType);
  const titles: string[] = [];
  for (const segment of path) {
    if (typeof segment === "string") {
      const field = isObjectType(current)
        ? current.fields.find((candidate) => candidate.name === segment)
        : undefined;
      if (field) {
        titles.push(field.type.title ?? field.name);
        current = field.type;
      } else {
        titles.push(segment);
        current = undefined;
      }
    } else {
      const members = arrayMemberTypes(current);
      current = members.length === 1 ? members[0] : undefined;
    }
  }
  return titles.join(" › ");
};

// Runs full schema validation on the draft and returns one human-readable line
// per error marker (deduped), e.g. "Hero Image: Required". Empty when valid.
export const fetchDocumentValidationErrors = async (
  client: SanityClient,
  workspace: Workspace,
  draftId: string,
): Promise<string[]> => {
  const document = await client.getDocument(draftId);
  if (!document) {
    return [];
  }
  const markers = await validateDocument({
    document,
    workspace,
    getClient: (options) => client.withConfig(options),
  });
  const messages = markers
    .filter((marker) => marker.level === "error")
    .map((marker) => {
      const label = resolveFieldLabel(
        workspace.schema,
        document._type,
        marker.path,
      );
      return label ? `${label}: ${marker.message}` : marker.message;
    });
  return [...new Set(messages)];
};
