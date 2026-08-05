import type { FieldProps } from "sanity";

const wrapperClassName = "nr-prominent-collapsible-field";

export function ProminentCollapsibleField(props: FieldProps) {
  const prominentTitle = (
    <span style={{ fontSize: "17px" }}>{props.title}</span>
  ) as unknown as FieldProps["title"];

  return (
    <>
      <style>{`
        .${wrapperClassName} {
          border: 1px solid rgba(255, 255, 255, 0.22);
          border-radius: 6px;
          padding: 12px 14px;
        }
      `}</style>
      <div className={wrapperClassName}>
        {props.renderDefault({
          ...props,
          title: prominentTitle,
        })}
      </div>
    </>
  );
}
