"use client";

import { useT } from "next-i18next/client";
import { Fragment, isValidElement } from "react";
import type { ReactNode, ComponentType } from "react";

type ObjectWithKey = {
  _id: string;
};

type TransLinkProps<T extends ObjectWithKey> = {
  objects: T[] | null;
  wrapperComponent?: ComponentType<{ data: T }>;
};

function isValidObjectWithKey(object: unknown): object is ObjectWithKey {
  return typeof object === "object" && object !== null && "_id" in object;
}

export function TransLink<T extends ObjectWithKey>({
  objects,
  wrapperComponent: WrapperComponent,
}: Readonly<TransLinkProps<T>>) {
  const { t } = useT("common");

  if (!objects || objects.length === 0) {
    return null;
  }

  return (
    <>
      {objects.map((object, index) => {
        if (!isValidObjectWithKey(object)) {
          throw new Error(
            `TransLink: object is not a valid ObjectWithKey: ${JSON.stringify(object)}`,
          );
        }

        let component: ReactNode;

        if (WrapperComponent) {
          component = <WrapperComponent data={object} />;
        } else if (isValidElement(object)) {
          component = object;
        } else {
          throw new Error(
            `TransLink: object is not a valid React element: ${JSON.stringify(object)}`,
          );
        }

        return (
          <Fragment key={object._id}>
            {component}
            {index < objects.length - 2 ? t("listCommaSeparator") : null}
            {index === objects.length - 2 ? t("listAndSeparator") : null}
          </Fragment>
        );
      })}
    </>
  );
}
