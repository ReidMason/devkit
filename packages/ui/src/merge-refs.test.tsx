import { render } from "@testing-library/react";
import { SearchInput, SegmentedControl, SidebarNav, Tabs, TabsList, Textarea } from "./index";

const options = [{ value: "a", label: "A" }, { value: "b", label: "B" }] as const;

type AnyRef = (node: HTMLElement | null) => void | (() => void);

const components: [string, (ref: AnyRef) => React.ReactNode][] = [
  ["SidebarNav", (ref) => <SidebarNav ref={ref} />],
  ["TabsList", (ref) => <Tabs><TabsList ref={ref} /></Tabs>],
  ["SegmentedControl", (ref) => <SegmentedControl ref={ref} aria-label="View" options={options} />],
  ["Textarea", (ref) => <Textarea ref={ref} />],
  ["SearchInput", (ref) => <SearchInput ref={ref} />],
];

it.each(components)("%s runs the clean-up its ref callback returns, once per element", (_name, ui) => {
  const cleanUp = vi.fn();
  const ref = vi.fn(() => cleanUp);
  const { unmount } = render(ui(ref));
  expect(ref).toHaveBeenCalledWith(expect.any(HTMLElement));
  unmount();
  expect(ref).not.toHaveBeenCalledWith(null);
  expect(cleanUp).toHaveBeenCalledTimes(ref.mock.calls.length);
});
