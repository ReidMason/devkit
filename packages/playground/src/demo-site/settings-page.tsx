import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardRow,
  CardTitle,
  Checkbox,
  Field,
  HoldToDelete,
  Input,
  RadioGroup,
  RadioItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  Textarea,
  Toggle,
} from "@reidmason/ui";
import { useState } from "react";

function GeneralCard() {
  return (
    <Card>
      <CardHeader divided>
        <CardTitle>General</CardTitle>
        <CardDescription>How your workspace appears to the team.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <Field label="Workspace name" hint="Shown in the sidebar" required>
          <Input defaultValue="Acme Deploys" />
        </Field>
        <Field label="Description" hint="Optional">
          <Textarea autoGrow defaultValue="Deploys and services for the platform team." />
        </Field>
        <Field label="Region">
          <Select defaultValue="eu-west">
            <SelectTrigger aria-label="Region">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="eu-west">Europe (Ireland)</SelectItem>
              <SelectItem value="us-east">US East (Virginia)</SelectItem>
              <SelectItem value="ap-south">Asia Pacific (Singapore)</SelectItem>
            </SelectContent>
          </Select>
        </Field>
      </CardContent>
      <CardFooter divided className="justify-end">
        <Button variant="ghost">Cancel</Button>
        <Button>Save changes</Button>
      </CardFooter>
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
          <RadioItem value="rolling" label="Rolling" description="Replace instances one at a time." />
          <RadioItem value="blue-green" label="Blue/green" description="Switch traffic after the new stack is healthy." />
        </RadioGroup>
        <Checkbox label="Require approval for production" description="A teammate must approve before prod deploys." />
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
            {deleted ? "Workspace deleted." : "Remove this workspace, its services and deploy history."}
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
      <DangerCard />
    </div>
  );
}
