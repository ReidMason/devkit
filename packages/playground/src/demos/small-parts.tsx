import { Avatar, AvatarGroup, Kbd, KbdGroup, Separator } from "@reidmason/ui";
import { Themed } from "../themed";
export const title = "Kbd, Separator & Avatar";

const people = ["Ada Lovelace", "Grace Hopper", "Alan Turing", "Margaret Hamilton", "Linus Torvalds", "Katherine Johnson"];
const sizes = ["sm", "md", "lg"] as const;
const photo =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8'><rect width='8' height='8' fill='%23888'/><circle cx='4' cy='3' r='1.6' fill='%23ddd'/><rect x='1.5' y='5' width='5' height='3' rx='1.5' fill='%23ddd'/></svg>";

function KbdDemo() {
  return (
    <div className="flex flex-col gap-3 text-sm">
      <p className="flex flex-wrap items-center gap-2">
        Open the command bar with{" "}
        <KbdGroup>
          <Kbd>Ctrl</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </p>
      <p className="flex flex-wrap items-center gap-2">
        Single keys <Kbd>Esc</Kbd> <Kbd>Enter</Kbd> <Kbd>Tab</Kbd> <Kbd aria-label="Up arrow">↑</Kbd>
      </p>
      <p className="flex flex-wrap items-center gap-2">
        Save all{" "}
        <KbdGroup>
          <Kbd>Ctrl</Kbd>
          <Kbd>Shift</Kbd>
          <Kbd>S</Kbd>
        </KbdGroup>
      </p>
    </div>
  );
}

function SeparatorDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4 text-sm">
      <p>Sign in with your account</p>
      <Separator />
      <Separator label="or" />
      <Separator label="Semantic divider" decorative={false} />
      <div className="flex h-6 items-center gap-3">
        <span>Library</span>
        <Separator orientation="vertical" />
        <span>Queue</span>
        <Separator orientation="vertical" decorative={false} />
        <span>Settings</span>
      </div>
    </div>
  );
}

function AvatarDemo() {
  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex flex-wrap items-center gap-4">
        {sizes.map((size) => (
          <Avatar key={size} size={size} name="Ada Lovelace" />
        ))}
        {sizes.map((size) => (
          <Avatar key={`img-${size}`} size={size} name="Ada Lovelace" src={photo} />
        ))}
        <Avatar name="Broken image" src="/missing.png" />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {people.map((name) => (
          <Avatar key={name} name={name} />
        ))}
      </div>
      <AvatarGroup max={4}>
        {people.map((name) => (
          <Avatar key={name} name={name} />
        ))}
      </AvatarGroup>
      <AvatarGroup size="sm" max={3}>
        {people.map((name) => (
          <Avatar key={name} name={name} size="sm" />
        ))}
      </AvatarGroup>
    </div>
  );
}

export default function SmallPartsDemoPage() {
  return (
    <>
      <Themed title="Kbd"><KbdDemo /></Themed>
      <Themed title="Separator"><SeparatorDemo /></Themed>
      <Themed title="Avatar"><AvatarDemo /></Themed>
    </>
  );
}
