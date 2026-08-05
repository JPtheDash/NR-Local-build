/* eslint-disable @typescript-eslint/consistent-type-assertions */
import { AST_NODE_TYPES } from "@typescript-eslint/utils";
import type { TSESTree } from "@typescript-eslint/utils";
import type { RuleContext } from "@typescript-eslint/utils/ts-eslint";

const THEME_CLASSES = new Set(["themelight", "themedark"]);
const RESTRICTED_CLASS = "text-text-base-primary";
const CN_CVA_NAMES = new Set(["cn", "cva"]);

type ClassNameValueNode =
  TSESTree.Expression | TSESTree.JSXEmptyExpression | null;

function extractStaticStrings(node: ClassNameValueNode): string[] {
  if (!node) {
    return [];
  }

  switch (node.type) {
    case AST_NODE_TYPES.Literal:
      return typeof node.value === "string" ? [node.value] : [];

    case AST_NODE_TYPES.TemplateLiteral:
      return node.quasis.map((q) => q.value.cooked ?? "").filter(Boolean);

    case AST_NODE_TYPES.CallExpression:
      return node.arguments.flatMap((arg) =>
        arg.type === AST_NODE_TYPES.SpreadElement
          ? []
          : extractStaticStrings(arg),
      );

    case AST_NODE_TYPES.ArrayExpression:
      return node.elements
        .filter((el): el is TSESTree.Expression => el !== null)
        .flatMap(extractStaticStrings);

    case AST_NODE_TYPES.ConditionalExpression:
      return [
        ...extractStaticStrings(node.consequent),
        ...extractStaticStrings(node.alternate),
      ];

    case AST_NODE_TYPES.LogicalExpression:
      return [
        ...extractStaticStrings(node.left),
        ...extractStaticStrings(node.right),
      ];

    case AST_NODE_TYPES.ObjectExpression:
      // cn-style: { "class-name": condition } — keys are classes
      // cva-style: { variants: { axis: { value: "classes" } } } — values are classes
      return node.properties
        .filter(
          (p): p is TSESTree.Property => p.type === AST_NODE_TYPES.Property,
        )
        .flatMap((p) => {
          const keyStrings =
            p.key.type === AST_NODE_TYPES.Literal &&
            typeof p.key.value === "string"
              ? [p.key.value]
              : [];
          return [
            ...keyStrings,
            ...extractStaticStrings(p.value as TSESTree.Expression),
          ];
        });

    default:
      return [];
  }
}

function getClassSet(node: ClassNameValueNode): Set<string> {
  const classes = new Set<string>();
  for (const str of extractStaticStrings(node)) {
    for (const cls of str.split(/\s+/)) {
      if (cls) {
        classes.add(cls);
      }
    }
  }
  return classes;
}

export default {
  meta: {
    type: "problem" as const,
    docs: {
      description:
        "Require a theme class (themelight or themedark) alongside text-text-base-primary to avoid redundant color overrides.",
    },
    schema: [],
    messages: {
      missingTheme:
        "'text-text-base-primary' must be used on an element that also has a theme class (themelight or themedark).",
    },
  },
  create(context: RuleContext<"missingTheme", []>) {
    function checkClasses(classes: Set<string>, reportNode: TSESTree.Node) {
      if (!classes.has(RESTRICTED_CLASS)) {
        return;
      }
      if ([...classes].some((c) => THEME_CLASSES.has(c))) {
        return;
      }
      context.report({ node: reportNode, messageId: "missingTheme" });
    }

    return {
      VariableDeclarator(node: TSESTree.VariableDeclarator) {
        if (
          node.init?.type !== AST_NODE_TYPES.CallExpression ||
          node.init.callee.type !== AST_NODE_TYPES.Identifier ||
          !CN_CVA_NAMES.has(node.init.callee.name)
        ) {
          return;
        }
        checkClasses(getClassSet(node.init), node);
      },

      JSXAttribute(node: TSESTree.JSXAttribute) {
        if (
          node.name.type !== AST_NODE_TYPES.JSXIdentifier ||
          node.name.name !== "className"
        ) {
          return;
        }

        // body element is always a valid theme root
        const openingElement = node.parent;
        if (
          openingElement.type === AST_NODE_TYPES.JSXOpeningElement &&
          openingElement.name.type === AST_NODE_TYPES.JSXIdentifier &&
          openingElement.name.name === "body"
        ) {
          return;
        }

        const valueNode: ClassNameValueNode =
          node.value?.type === AST_NODE_TYPES.JSXExpressionContainer
            ? node.value.expression
            : (node.value as TSESTree.Literal | null);

        if (!valueNode) {
          return;
        }

        checkClasses(getClassSet(valueNode), node);
      },
    };
  },
};
