import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardRow,
  CardTitle,
  Checkbox,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Eyebrow,
  Field,
  Heading,
  HoldToDelete,
  InlineCode,
  Input,
  Kbd,
  KbdGroup,
  Prose,
  RadioGroup,
  RadioItem,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  Separator,
  Slider,
  Textarea,
  TextLink,
  Toggle,
} from "@reidmason/ui";
import { useState } from "react";

function GeneralCard() {
  const [name, setName] = useState("Acme Deploys");
  const [attempted, setAttempted] = useState(false);
  const missingName = attempted && !name.trim();
  return (
    <Card asChild>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setAttempted(true);
        }}
      >
        <CardHeader divided>
          <CardTitle>General</CardTitle>
          <CardDescription>
            How your workspace appears to the team.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <Field
            label="Workspace name"
            hint="Shown in the sidebar"
            required
            error={missingName && "Enter a workspace name"}
          >
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </Field>
          <Field label="Description" hint="Optional">
            <Textarea
              autoGrow
              defaultValue="Deploys and services for the platform team."
            />
          </Field>
          <Field label="Region">
            <Select defaultValue="eu-west">
              <SelectTrigger aria-label="Region">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Europe</SelectLabel>
                  <SelectItem value="eu-west">Europe (Ireland)</SelectItem>
                </SelectGroup>
                <SelectSeparator />
                <SelectGroup>
                  <SelectLabel>Rest of world</SelectLabel>
                  <SelectItem value="us-east">US East (Virginia)</SelectItem>
                  <SelectItem value="ap-south">
                    Asia Pacific (Singapore)
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
        </CardContent>
        <CardFooter divided className="justify-end">
          <Button variant="ghost">Cancel</Button>
          <Button type="submit">Save changes</Button>
        </CardFooter>
      </form>
    </Card>
  );
}

function DeploysCard() {
  const [concurrency, setConcurrency] = useState([4]);
  return (
    <Card>
      <CardHeader divided>
        <CardTitle>Deploys</CardTitle>
        <CardDescription>Defaults applied to every service.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5">
        <label className="flex items-center justify-between gap-3 text-sm">
          Deploy notifications
          <Toggle aria-label="Deploy notifications" defaultChecked />
        </label>
        <div className="grid gap-2 pt-6">
          <span className="text-sm font-medium">Concurrent deploys</span>
          <Slider
            aria-label="Concurrent deploys"
            value={concurrency}
            onValueChange={setConcurrency}
            min={1}
            max={10}
            showValue
          />
        </div>
        <RadioGroup aria-label="Deploy strategy" defaultValue="rolling">
          <RadioItem
            value="rolling"
            label="Rolling"
            description="Replace instances one at a time."
          />
          <RadioItem
            value="blue-green"
            label="Blue/green"
            description="Switch traffic after the new stack is healthy."
          />
        </RadioGroup>
        <Checkbox
          label="Require approval for production"
          description="A teammate must approve before prod deploys."
        />
        <Collapsible>
          <CollapsibleTrigger>Advanced</CollapsibleTrigger>
          <CollapsibleContent>
            Deploys time out after 15 minutes. Override with{" "}
            <InlineCode>DEPLOY_TIMEOUT</InlineCode> in the service config.
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  );
}

function HelpCard() {
  return (
    <Card>
      <CardHeader>
        <div className="grid gap-1">
          <Eyebrow>Help</Eyebrow>
          <Heading level={3}>Working with Deckhand</Heading>
        </div>
      </CardHeader>
      <CardContent className="grid gap-4">
        <Prose>
          <p>
            Settings apply to every service in the workspace. Read the{" "}
            <TextLink href="#/list">services list</TextLink> to see what each
            one inherits.
          </p>
        </Prose>
        <Separator />
        <Accordion type="single" collapsible>
          <AccordionItem value="shortcuts">
            <AccordionTrigger>Keyboard shortcuts</AccordionTrigger>
            <AccordionContent className="grid gap-2">
              <span className="flex items-center justify-between gap-3">
                Search services
                <Kbd>/</Kbd>
              </span>
              <span className="flex items-center justify-between gap-3">
                Open command menu
                <KbdGroup>
                  <Kbd>Ctrl</Kbd>
                  <Kbd>K</Kbd>
                </KbdGroup>
              </span>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}

function DangerCard() {
  const [deleted, setDeleted] = useState(false);
  return (
    <Card variant="danger">
      <CardRow>
        <div className="grid gap-0.5">
          <span className="font-semibold">Delete workspace</span>
          <span className="text-muted-foreground">
            {deleted
              ? "Workspace deleted."
              : "Remove this workspace, its services and deploy history."}
          </span>
        </div>
        <HoldToDelete size="sm" onComplete={() => setDeleted(true)}>
          Hold to delete
        </HoldToDelete>
      </CardRow>
    </Card>
  );
}

export function SettingsPage() {
  return (
    <div className="grid max-w-2xl gap-6">
      <GeneralCard />
      <DeploysCard />
      <HelpCard />
      <DangerCard />
    </div>
  );
}
