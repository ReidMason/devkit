import type { ComponentProps, Ref } from "react";
import { Button, type ButtonProps } from "./index";

describe("Button types", () => {
  it("locks the variant union", () => {
    expectTypeOf<ButtonProps["variant"]>().toEqualTypeOf<
      "primary" | "secondary" | "tertiary" | "destructive" | "outline" | "ghost" | "link" | null | undefined
    >();
  });

  it("locks the size union", () => {
    expectTypeOf<ButtonProps["size"]>().toEqualTypeOf<"sm" | "md" | "lg" | "icon" | null | undefined>();
  });

  it("accepts native button props", () => {
    expectTypeOf<ComponentProps<"button">>().toExtend<ButtonProps>();
    expectTypeOf<ButtonProps["type"]>().toEqualTypeOf<"submit" | "reset" | "button" | undefined>();
    expectTypeOf<ButtonProps["onClick"]>().not.toBeAny();
  });

  it("accepts a button ref as a plain prop", () => {
    expectTypeOf<ButtonProps["ref"]>().toEqualTypeOf<Ref<HTMLButtonElement> | undefined>();
  });

  it("types asChild as an optional boolean", () => {
    expectTypeOf<ButtonProps["asChild"]>().toEqualTypeOf<boolean | undefined>();
  });

  it("rejects an invalid variant or size", () => {
    expectTypeOf(Button).parameter(0).not.toExtend<{ variant: "huge" }>();
    expectTypeOf(Button).parameter(0).not.toExtend<{ size: "xl" }>();
    // @ts-expect-error unknown variant
    <Button variant="huge" />;
    // @ts-expect-error unknown size
    <Button size="xl" />;
  });

  it("exposes no any in the props", () => {
    expectTypeOf<ButtonProps>().not.toBeAny();
    expectTypeOf<ButtonProps["variant"]>().not.toBeAny();
    expectTypeOf<ButtonProps["size"]>().not.toBeAny();
  });

  it("forbids loading with asChild", () => {
    expectTypeOf<ButtonProps["loading"]>().toEqualTypeOf<boolean | undefined>();
    // @ts-expect-error loading cannot combine with asChild
    <Button asChild loading><a href="/">x</a></Button>;
    <Button loading>x</Button>;
  });
});
