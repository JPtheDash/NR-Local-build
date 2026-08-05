import { AST_NODE_TYPES } from "@typescript-eslint/utils";
import type { TSESLint, TSESTree } from "@typescript-eslint/utils";
import type { RuleContext } from "@typescript-eslint/utils/ts-eslint";

type MessageId = "bareClassName" | "wrapWithCn";
type ProgramBody = TSESTree.Program["body"];

const CN_IMPORT = 'import { cn } from "@/lib/cn";';

function isRawString(node: TSESTree.Expression): boolean {
  return (
    (node.type === AST_NODE_TYPES.Literal && typeof node.value === "string") ||
    node.type === AST_NODE_TYPES.TemplateLiteral
  );
}

function cnIsImported(body: ProgramBody): boolean {
  return body.some(
    (bodyNode) =>
      bodyNode.type === AST_NODE_TYPES.ImportDeclaration &&
      bodyNode.specifiers.some(
        (spec) =>
          spec.type === AST_NODE_TYPES.ImportSpecifier &&
          spec.imported.type === AST_NODE_TYPES.Identifier &&
          spec.imported.name === "cn",
      ),
  );
}

function buildImportFix(
  fixer: TSESLint.RuleFixer,
  body: ProgramBody,
): TSESLint.RuleFix | undefined {
  const lastImport = body
    .toReversed()
    .find((bodyNode) => bodyNode.type === AST_NODE_TYPES.ImportDeclaration);

  if (lastImport) {
    return fixer.insertTextAfter(lastImport, `\n${CN_IMPORT}`);
  }

  const [firstBodyNode] = body;
  if (firstBodyNode) {
    return fixer.insertTextBefore(firstBodyNode, `${CN_IMPORT}\n`);
  }
}

function buildCnFixes(
  fixer: TSESLint.RuleFixer,
  init: TSESTree.Expression,
  body: ProgramBody,
  sourceText: string,
): TSESLint.RuleFix[] {
  const wrapFix = fixer.replaceText(init, `cn(${sourceText})`);

  if (cnIsImported(body)) {
    return [wrapFix];
  }

  const importFix = buildImportFix(fixer, body);
  if (importFix === undefined) {
    return [wrapFix];
  }
  return [wrapFix, importFix];
}

export default {
  meta: {
    type: "suggestion" as const,
    hasSuggestions: true,
    docs: {
      description:
        "Disallow assigning raw strings to variables whose name includes 'className'. Use cn() instead.",
    },
    schema: [],
    messages: {
      bareClassName:
        'Variable "{{name}}" holds class names as a raw string. Wrap with cn() instead.',
      wrapWithCn: "Wrap with cn()",
    },
  },
  create(context: RuleContext<MessageId, []>) {
    return {
      VariableDeclarator(node: TSESTree.VariableDeclarator) {
        if (node.id.type !== AST_NODE_TYPES.Identifier) {
          return;
        }
        if (!node.id.name.toLowerCase().includes("classname")) {
          return;
        }
        if (!node.init || !isRawString(node.init)) {
          return;
        }
        const { init } = node;
        context.report({
          node,
          messageId: "bareClassName",
          data: { name: node.id.name },
          suggest: [
            {
              messageId: "wrapWithCn",
              fix: (fixer) =>
                buildCnFixes(
                  fixer,
                  init,
                  context.sourceCode.ast.body,
                  context.sourceCode.getText(init),
                ),
            },
          ],
        });
      },
    };
  },
};
