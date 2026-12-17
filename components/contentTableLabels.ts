import {
  Children,
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";

/**
 * Injects each column header as `data-label` on the matching body cell so
 * the mobile stacked-card table CSS (globals.css) can show
 * "HEADER LABEL / value" lines instead of 3+ columns side by side.
 * Desktop rendering is unchanged; the attribute is inert above 640px.
 */
export function withTableDataLabels(
  children: ReactNode,
  head: readonly string[],
): ReactNode {
  return Children.map(children, (row) => {
    if (!isValidElement(row)) return row;
    const rowProps = row.props as { children?: ReactNode };
    let column = 0;
    const cells = Children.map(rowProps.children, (cell) => {
      if (!isValidElement(cell)) return cell;
      const label = head[column];
      column += 1;
      if (!label) return cell;
      return cloneElement(cell as ReactElement<Record<string, unknown>>, {
        "data-label": label,
      });
    });
    return cloneElement(
      row as ReactElement<Record<string, unknown>>,
      undefined,
      cells,
    );
  });
}
