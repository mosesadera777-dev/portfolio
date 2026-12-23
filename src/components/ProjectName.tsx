import { Fragment } from "react";

/** Lets a joined name such as StudyBridge break between its words where there is little room. */
export function ProjectName({ name }: { name: string }) {
  return name.split(/(?<=[a-z])(?=[A-Z])/).map((part) => (
    <Fragment key={part}>
      {part}
      <wbr />
    </Fragment>
  ));
}
