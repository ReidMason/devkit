import { Eyebrow, Heading, InlineCode, Prose, Text, TextLink } from "@reidmason/ui";
import { Themed } from "../themed";
export const title = "Typography";

function Scale() {
  return (
    <div className="flex flex-col gap-4">
      <Heading level={1} size="display">
        Display heading
      </Heading>
      <Heading level={1}>Heading 1, page title</Heading>
      <Heading level={2}>Heading 2, section</Heading>
      <Heading level={3}>Heading 3, card and dialog title</Heading>
      <Heading level={4}>Heading 4, group label</Heading>
      <Eyebrow>Eyebrow label</Eyebrow>
      <Text size="lead" tone="muted" measure="prose">
        Lead text introduces a page. It is larger and quieter than body copy and capped at a readable line length.
      </Text>
      <Text size="base">Base body text for long-form reading.</Text>
      <Text>Small text is the default for dense interface copy.</Text>
      <Text size="xs" tone="muted">
        Extra small text for captions and meta.
      </Text>
      <Text weight="medium">Medium weight for emphasis.</Text>
      <Text tone="destructive">Destructive tone for errors.</Text>
      <Text>
        Inline <InlineCode>code</InlineCode> and a <TextLink href="#">text link</TextLink> sit in a sentence.
      </Text>
    </div>
  );
}

function ProseDemo() {
  return (
    <Prose>
      <h2>Rendered content</h2>
      <p>
        Prose styles plain HTML, so rendered markdown matches the scale. It handles <a href="#">links</a>,{" "}
        <code>inline code</code> and lists.
      </p>
      <ul>
        <li>Consistent heading steps</li>
        <li>Readable line length</li>
      </ul>
      <blockquote>Quotes are muted with a rule on the left.</blockquote>
    </Prose>
  );
}

export default function TypographyDemo() {
  return (
    <div className="flex flex-col gap-8">
      <Themed title="Type scale">
        <Scale />
      </Themed>
      <Themed title="Prose">
        <ProseDemo />
      </Themed>
    </div>
  );
}
