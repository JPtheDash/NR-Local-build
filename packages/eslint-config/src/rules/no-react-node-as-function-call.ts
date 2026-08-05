/* eslint-disable @typescript-eslint/consistent-type-assertions */
import type {
  ParserServicesWithTypeInformation,
  TSESTree,
} from "@typescript-eslint/utils";
import { AST_NODE_TYPES, ESLintUtils } from "@typescript-eslint/utils";
import { Scope } from "@typescript-eslint/utils/ts-eslint";
import type { RuleContext } from "@typescript-eslint/utils/ts-eslint";
import ts, { TypeFlags } from "typescript";

type FunctionLikeNode =
  | TSESTree.ArrowFunctionExpression
  | TSESTree.FunctionExpression
  | TSESTree.FunctionDeclaration;

const REACT_NODE_TYPES = new Set([
  "ReactNode",
  "ReactElement",
  "JSX.Element",
  "React.ReactNode",
  "React.ReactElement",
  "React.JSX.Element",
]);

type SymbolWithParent = ts.Symbol & { parent?: SymbolWithParent };

function matchesReactNodeType(typeName: string): boolean {
  if (REACT_NODE_TYPES.has(typeName)) {
    return true;
  }

  for (const reactType of REACT_NODE_TYPES) {
    if (typeName.endsWith(`.${reactType}`)) {
      return true;
    }
  }

  return false;
}

function isJsxNamespaceElement(symbol: ts.Symbol): boolean {
  if (symbol.getName() !== "Element") {
    return false;
  }

  for (
    let parent: SymbolWithParent | undefined = symbol;
    parent;
    parent = parent.parent
  ) {
    const parentName = parent.getName();
    if (parentName === "JSX" || parentName === "React") {
      return true;
    }
  }

  return false;
}

function typeIsReactNode(checker: ts.TypeChecker, type: ts.Type): boolean {
  const apparent = checker.getApparentType(type);

  if (apparent.flags & TypeFlags.Union) {
    return (apparent as ts.UnionType).types.some((member) =>
      typeIsReactNode(checker, member),
    );
  }

  const symbol = apparent.aliasSymbol ?? apparent.getSymbol();
  if (symbol) {
    if (isJsxNamespaceElement(symbol)) {
      return true;
    }
    if (
      matchesReactNodeType(checker.symbolToString(symbol)) ||
      matchesReactNodeType(symbol.name)
    ) {
      return true;
    }
  }

  return matchesReactNodeType(checker.typeToString(apparent));
}

function getFunctionLikeFromDef(
  def: Scope.Definition,
): FunctionLikeNode | null {
  if (def.type === Scope.DefinitionType.FunctionName) {
    return def.node as FunctionLikeNode;
  }

  if (def.type !== Scope.DefinitionType.Variable) {
    return null;
  }

  const { init } = def.node;
  if (
    init?.type === AST_NODE_TYPES.FunctionExpression ||
    init?.type === AST_NODE_TYPES.ArrowFunctionExpression
  ) {
    return init;
  }

  return null;
}

function getReturnType(
  funcNode: FunctionLikeNode,
  services: ParserServicesWithTypeInformation,
  checker: ts.TypeChecker,
): ts.Type | undefined {
  const tsNode = services.esTreeNodeToTSNodeMap.get(funcNode);

  if (ts.isFunctionLike(tsNode)) {
    const signature = checker.getSignatureFromDeclaration(tsNode);
    if (signature) {
      return checker.getReturnTypeOfSignature(signature);
    }
  }

  if (!funcNode.returnType) {
    return undefined;
  }

  return services.getTypeFromTypeNode(funcNode.returnType.typeAnnotation);
}

function defReturnsReactNode(
  def: Scope.Definition,
  services: ParserServicesWithTypeInformation,
): boolean {
  const funcNode = getFunctionLikeFromDef(def);
  if (!funcNode) {
    return false;
  }

  const checker = services.program.getTypeChecker();
  const returnType = getReturnType(funcNode, services, checker);

  return returnType ? typeIsReactNode(checker, returnType) : false;
}

export default {
  meta: {
    type: "problem" as const,
    docs: {
      description:
        "Disallow calling functions return React nodes/elements as regular functions. Use them as JSX components instead.",
    },
    schema: [],
    messages: {
      useAsComponent:
        'Function "{{name}}" returns React node or element, but is called as a regular function. Use it as a JSX component instead: <{{name}} />',
    },
  },
  create(context: RuleContext<"useAsComponent", []>) {
    return {
      CallExpression(node: TSESTree.CallExpression) {
        if (node.callee.type !== AST_NODE_TYPES.Identifier) {
          return;
        }

        const services = ESLintUtils.getParserServices(context);
        const { name } = node.callee;

        for (
          let scope: ReturnType<typeof context.sourceCode.getScope> | null =
            context.sourceCode.getScope(node);
          scope;
          scope = scope.upper
        ) {
          const variable = scope.set.get(name);
          if (variable) {
            if (
              variable.defs.some((def) => defReturnsReactNode(def, services))
            ) {
              context.report({
                node,
                messageId: "useAsComponent",
                data: { name },
              });
            }
            return;
          }
        }
      },
    };
  },
};
