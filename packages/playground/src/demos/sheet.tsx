import {
  Button,
  Field,
  Input,
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Toggle,
  type SheetContentProps,
} from "@reidmason/ui";
import { Themed } from "../themed";
export const title = "Sheet";

function Row({ label, hint, defaultChecked }: { label: string; hint: string; defaultChecked?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="font-medium">{label}</p>
        <p className="text-muted-foreground">{hint}</p>
      </div>
      <Toggle aria-label={label} defaultChecked={defaultChecked} />
    </div>
  );
}

function SettingsSheet({ label, ...content }: Pick<SheetContentProps, "side" | "size" | "showCloseButton"> & { label: string }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">{label}</Button>
      </SheetTrigger>
      <SheetContent {...content}>
        <SheetHeader>
          <SheetTitle>Dashboard settings</SheetTitle>
          <SheetDescription>Changes apply to this browser only.</SheetDescription>
        </SheetHeader>
        <SheetBody className="divide-y divide-border">
          <Field label="Dashboard name">
            <Input defaultValue="Home lab" />
          </Field>
          <Row label="Compact tiles" hint="Fit more bookmarks on screen" defaultChecked />
          <Row label="Show clock" hint="24-hour time in the header" />
          <Row label="Open links in a new tab" hint="Keeps the dashboard around" defaultChecked />
        </SheetBody>
        <SheetFooter>
          <SheetClose asChild>
            <Button variant="outline">Cancel</Button>
          </SheetClose>
          <SheetClose asChild>
            <Button>Save changes</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

function ActionSheet() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Bottom action sheet</Button>
      </SheetTrigger>
      <SheetContent side="bottom" size="sm">
        <SheetHeader>
          <SheetTitle>Episode 12</SheetTitle>
          <SheetDescription>Choose what to do with this episode.</SheetDescription>
        </SheetHeader>
        <SheetBody className="flex flex-col gap-2">
          <SheetClose asChild>
            <Button variant="secondary" size="lg">Mark as watched</Button>
          </SheetClose>
          <SheetClose asChild>
            <Button variant="secondary" size="lg">Re-sync from Plex</Button>
          </SheetClose>
          <SheetClose asChild>
            <Button variant="destructive" size="lg">Remove from library</Button>
          </SheetClose>
        </SheetBody>
      </SheetContent>
    </Sheet>
  );
}

function LongSheet() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Long content, sticky footer</Button>
      </SheetTrigger>
      <SheetContent size="lg">
        <SheetHeader>
          <SheetTitle>Release notes</SheetTitle>
        </SheetHeader>
        <SheetBody className="space-y-3">
          {Array.from({ length: 24 }, (_, i) => (
            <p key={i}>
              <span className="font-medium">Build {240 - i}.</span> Fixed sync retries when the library scan is
              interrupted and trimmed the startup time of the settings page.
            </p>
          ))}
        </SheetBody>
        <SheetFooter>
          <SheetClose asChild>
            <Button>Got it</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

function BesidePage() {
  return (
    <>
      <Sheet modal={false}>
        <SheetTrigger asChild>
          <Button variant="outline">Beside the page</Button>
        </SheetTrigger>
        <SheetContent size="sm" aria-describedby={undefined}>
          <SheetHeader>
            <SheetTitle>Keyboard help</SheetTitle>
          </SheetHeader>
          <SheetBody>The page stays usable while this is open.</SheetBody>
        </SheetContent>
      </Sheet>
      <Input aria-label="Quick note" placeholder="Quick note" className="max-w-48" />
    </>
  );
}

export default function SheetDemoPage() {
  return (
    <>
      <Themed title="Sheet: sides">
        <div className="flex flex-wrap gap-2">
          <SettingsSheet label="Right" side="right" />
          <SettingsSheet label="Left" side="left" />
          <SettingsSheet label="Top" side="top" />
          <SettingsSheet label="Bottom" side="bottom" />
        </div>
      </Themed>
      <Themed title="Sheet: sizes">
        <div className="flex flex-wrap gap-2">
          <SettingsSheet label="Small" size="sm" />
          <SettingsSheet label="Medium" size="md" />
          <SettingsSheet label="Large" size="lg" />
          <SettingsSheet label="No close button" showCloseButton={false} />
        </div>
      </Themed>
      <Themed title="Sheet: mobile action sheet and sticky footer">
        <div className="flex flex-wrap gap-2">
          <ActionSheet />
          <LongSheet />
        </div>
      </Themed>
      <Themed title="Sheet: not modal">
        <div className="flex flex-wrap gap-2">
          <BesidePage />
        </div>
      </Themed>
    </>
  );
}
