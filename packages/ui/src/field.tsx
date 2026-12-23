import { createContext, useContext, useId, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "./cn";
import { Reveal } from "./reveal";

type FieldContext = {
  id: string;
  describedBy?: string;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
};

const FieldCtx = createContext<FieldContext | null>(null);

export function useFieldControl(props: {
  id?: string;
  invalid?: boolean;
  required?: boolean;
  disabled?: boolean;
  "aria-describedby"?: string;
}) {
  const field = useContext(FieldCtx);
  const describedBy = [props["aria-describedby"], field?.describedBy].filter(Boolean).join(" ") || undefined;
  const invalid = props.invalid ?? field?.invalid ?? false;
  return {
    id: props.id ?? field?.id,
    "aria-describedby": describedBy,
    "aria-invalid": invalid || undefined,
    required: props.required ?? (field?.required || undefined),
    disabled: props.disabled ?? (field?.disabled || undefined),
    invalid,
  };
}

export type FieldProps = Omit<ComponentProps<"div">, "children"> & {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  children: ReactNode;
};

export function Field({ label, hint, error, required = false, disabled = false, className, children, ...props }: FieldProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const [lastError, setLastError] = useState(error);
  if (error && error !== lastError) setLastError(error);
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  return (
    <FieldCtx.Provider value={{ id, describedBy, invalid: Boolean(error), required, disabled }}>
      <div {...props} className={cn("flex flex-col gap-1.5", className)}>
        <label htmlFor={id} className={cn("text-sm font-medium text-foreground", disabled && "opacity-60")}>
          {label}
          {required && (
            <span aria-hidden className="ml-0.5 text-destructive">
              *
            </span>
          )}
        </label>
        {children}
        {hint && (
          <p id={hintId} className="text-sm text-muted-foreground">
            {hint}
          </p>
        )}
        <Reveal show={Boolean(error)} className="-mt-1.5 pt-1.5">
          <p id={errorId} className="text-sm font-medium text-destructive">
            {lastError}
          </p>
        </Reveal>
      </div>
    </FieldCtx.Provider>
  );
}
