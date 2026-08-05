import path from "node:path";
import { fileURLToPath } from "node:url";

import { RuleTester } from "@typescript-eslint/rule-tester";

import rule from "./no-react-node-as-function-call.js";

const tsconfigRootDir = path.dirname(fileURLToPath(import.meta.url));

const ruleTester = new RuleTester({
  languageOptions: {
    parserOptions: {
      ecmaFeatures: {
        jsx: true,
      },
      projectService: {
        allowDefaultProject: ["*.ts", "*.tsx"],
        maximumDefaultProjectFileMatchCount_THIS_WILL_SLOW_DOWN_LINTING: 20,
      },
      tsconfigRootDir,
    },
  },
});

const reactImport = `import type { ReactElement, ReactNode } from "react";\n`;

const componentCallError = (name: string) => ({
  messageId: "useAsComponent" as const,
  data: { name },
});

ruleTester.run("no-react-node-as-function-call", rule, {
  valid: [
    {
      code: `${reactImport}
function getLabel(): string {
  return "hello";
}
getLabel();`,
      filename: "valid-string-return.ts",
    },
    {
      code: `${reactImport}
function getCount(): number {
  return 1;
}
getCount();`,
      filename: "valid-number-return.ts",
    },
    {
      code: `${reactImport}
function RenderPanel(): ReactNode {
  return null;
}
const panel = <RenderPanel />;`,
      filename: "valid-jsx-component.tsx",
    },
    {
      code: `${reactImport}
function renderPanel(): ReactNode {
  return null;
}
function wrapper(): string {
  const renderPanel = (): string => "ok";
  return renderPanel();
}
wrapper();`,
      filename: "valid-shadowed-non-react-return.ts",
    },
    {
      code: `${reactImport}
const helpers = {
  renderPanel(): ReactNode {
    return null;
  },
};
helpers.renderPanel();`,
      filename: "valid-member-call.ts",
    },
    {
      code: `${reactImport}
function outer(): string {
  const inner = (): ReactNode => null;
  return "ok";
}
outer();`,
      filename: "valid-inner-react-return-not-called.ts",
    },
    {
      code: `${reactImport}
function makeRenderer(): () => ReactNode {
  return () => null;
}
makeRenderer()();`,
      filename: "valid-returns-function.ts",
    },
  ],
  invalid: [
    {
      code: `${reactImport}
function renderHeader(): ReactNode {
  return null;
}
renderHeader();`,
      filename: "invalid-function-declaration.ts",
      errors: [componentCallError("renderHeader")],
    },
    {
      code: `${reactImport}
const renderFooter = (): ReactElement => <div />;
renderFooter();`,
      filename: "invalid-arrow-function.tsx",
      errors: [componentCallError("renderFooter")],
    },
    {
      code: `${reactImport}
const renderBanner = function (): JSX.Element {
  return <span />;
};
renderBanner();`,
      filename: "invalid-function-expression.tsx",
      errors: [componentCallError("renderBanner")],
    },
    {
      code: `${reactImport}
function renderSlot(): ReactNode | string {
  return "hello";
}
renderSlot();`,
      filename: "invalid-union-with-react-node.ts",
      errors: [componentCallError("renderSlot")],
    },
    {
      code: `${reactImport}
function RenderInferred() {
  return <section />;
}
RenderInferred();`,
      filename: "invalid-inferred-jsx-return.tsx",
      errors: [componentCallError("RenderInferred")],
    },
    {
      code: `${reactImport}
function renderPanel(): ReactNode {
  return null;
}
const panel = renderPanel();`,
      filename: "invalid-assigned-call-result.ts",
      errors: [componentCallError("renderPanel")],
    },
    {
      code: `${reactImport}
function renderGhost(): React.ReactNode {
  return null;
}
renderGhost();`,
      filename: "invalid-qualified-react-node.ts",
      errors: [componentCallError("renderGhost")],
    },
    {
      code: `${reactImport}
function renderBadge(): React.JSX.Element {
  return <em />;
}
renderBadge();`,
      filename: "invalid-qualified-jsx-element.tsx",
      errors: [componentCallError("renderBadge")],
    },
  ],
});
