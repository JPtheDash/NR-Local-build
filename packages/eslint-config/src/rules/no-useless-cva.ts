/* eslint-disable @typescript-eslint/consistent-type-assertions */
import { AST_NODE_TYPES } from "@typescript-eslint/utils";
import type { TSESTree } from "@typescript-eslint/utils";
import type { RuleContext } from "@typescript-eslint/utils/ts-eslint";

type MessageId = "noVariants" | "singleCombination";

function getPropertyValue(
  obj: TSESTree.ObjectExpression,
  name: string,
): TSESTree.Expression | null {
  for (const prop of obj.properties) {
    if (
      prop.type === AST_NODE_TYPES.Property &&
      !prop.computed &&
      prop.key.type === AST_NODE_TYPES.Identifier &&
      prop.key.name === name
    ) {
      return prop.value as TSESTree.Expression;
    }
  }
  return null;
}

// Returns -1 if combinations cannot be statically determined (dynamic/spread).
function countPossibleCombinations(
  variantsObj: TSESTree.ObjectExpression,
): number {
  let combinations = 1;

  for (const prop of variantsObj.properties) {
    if (prop.type === AST_NODE_TYPES.SpreadElement) {
      return -1;
    }
    if (prop.type !== AST_NODE_TYPES.Property) {
      return -1;
    }
    if (prop.value.type !== AST_NODE_TYPES.ObjectExpression) {
      return -1;
    }

    let valueCount = 0;
    for (const valueProp of prop.value.properties) {
      if (valueProp.type === AST_NODE_TYPES.SpreadElement) {
        return -1;
      }
      valueCount++;
    }

    combinations *= valueCount;
  }

  return combinations;
}

export default {
  meta: {
    type: "suggestion" as const,
    docs: {
      description:
        "Disallow unnecessary cva() calls that provide no actual variant behavior. Use a plain string or cn() instead.",
    },
    schema: [],
    messages: {
      noVariants:
        "cva() is called without any variants. Use a plain string or cn() instead.",
      singleCombination:
        "cva() has only one possible variant combination. Use a plain string or cn() instead.",
    },
  },
  create(context: RuleContext<MessageId, []>) {
    return {
      CallExpression(node: TSESTree.CallExpression) {
        if (node.callee.type !== AST_NODE_TYPES.Identifier) {
          return;
        }
        if (node.callee.name !== "cva") {
          return;
        }

        if (node.arguments.length === 0) {
          context.report({ node, messageId: "noVariants" });
          return;
        }

        if (node.arguments.length < 2) {
          context.report({ node, messageId: "noVariants" });
          return;
        }

        const configArg = node.arguments[1];
        if (configArg.type !== AST_NODE_TYPES.ObjectExpression) {
          return;
        }

        if (
          configArg.properties.some(
            (p) => p.type === AST_NODE_TYPES.SpreadElement,
          )
        ) {
          return;
        }

        const variantsValue = getPropertyValue(configArg, "variants");

        if (!variantsValue) {
          context.report({ node, messageId: "noVariants" });
          return;
        }

        if (variantsValue.type !== AST_NODE_TYPES.ObjectExpression) {
          return;
        }

        if (variantsValue.properties.length === 0) {
          context.report({ node, messageId: "noVariants" });
          return;
        }

        const combinations = countPossibleCombinations(variantsValue);
        if (combinations === 1) {
          context.report({ node, messageId: "singleCombination" });
        }
      },
    };
  },
};
