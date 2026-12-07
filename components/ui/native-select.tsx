import * as React from "react";
import { ChevronDownIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { fieldClass } from "./input";

/** Native <select> (works without JS and uses the phone's picker), shadcn NativeSelect styled as a field. */
function NativeSelect({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <div data-slot="native-select-wrapper" className="relative w-full">
      <select data-slot="native-select" className={cn(fieldClass, "appearance-none pr-11", className)} {...props} />
      <ChevronDownIcon
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-ink [[data-area=members]_&]:text-[var(--m-text)]"
        strokeWidth={2}
      />
    </div>
  );
}

function NativeSelectOption(props: React.ComponentProps<"option">) {
  return <option data-slot="native-select-option" {...props} />;
}

export { NativeSelect, NativeSelectOption };
