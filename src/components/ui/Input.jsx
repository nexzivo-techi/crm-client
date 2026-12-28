import React from "react";
import { cn } from "../../utils/cn";
import NumberInput from "../forms/NumberInput";
import EmailInput from "../forms/EmailInput";

const Input = React.forwardRef(({ className, type, ...props }, ref) => {
  const inputClassName = cn(
    "flex h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-text-muted focus-visible:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50 transition-colors",
    className
  );

  if (type === "number") {
    return <NumberInput ref={ref} className={inputClassName} {...props} />;
  }
  if (type === "email") {
    return <EmailInput ref={ref} className={inputClassName} {...props} />;
  }

  return (
    <input
      type={type}
      className={inputClassName}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = "Input";

export { Input };
