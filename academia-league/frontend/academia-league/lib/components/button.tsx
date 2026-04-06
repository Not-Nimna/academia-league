import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonVariant =
  | "default"
  | "destructive"
  | "outline"
  | "secondary"
  | "ghost"
  | "link";

type ButtonSize =
  | "default"
  | "sm"
  | "lg"
  | "icon"
  | "icon-sm"
  | "icon-lg";

type ButtonProps = React.ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  asChild?: boolean;
};

const baseButtonClasses =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 shrink-0 outline-none";

const variantClasses: Record<ButtonVariant, string> = {
  default: "bg-black text-white hover:bg-black/85",
  destructive: "bg-red-600 text-white hover:bg-red-700",
  outline: "border border-black/15 bg-white text-black hover:bg-black/5",
  secondary: "bg-stone-200 text-black hover:bg-stone-300",
  ghost: "text-black hover:bg-black/5",
  link: "text-black underline-offset-4 hover:underline",
};

const sizeClasses: Record<ButtonSize, string> = {
  default: "h-9 px-4 py-2",
  sm: "h-8 px-3 text-xs",
  lg: "h-10 px-6",
  icon: "h-9 w-9",
  "icon-sm": "h-8 w-8",
  "icon-lg": "h-10 w-10",
};

function buttonVariants({
  className,
  size = "default",
  variant = "default",
}: {
  className?: string;
  size?: ButtonSize;
  variant?: ButtonVariant;
}) {
  return cn(baseButtonClasses, variantClasses[variant], sizeClasses[size], className);
}

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: ButtonProps) {
  if (asChild) {
    const child = React.Children.only(
      props.children,
    ) as React.ReactElement<React.HTMLAttributes<HTMLElement>>;

    return React.cloneElement(child, {
      ...child.props,
      className: cn(
        buttonVariants({ variant, size, className }),
        child.props.className,
      ),
    });
  }

  return (
    <button
      className={buttonVariants({ variant, size, className })}
      data-slot="button"
      {...props}
    />
  );
}

export { Button, buttonVariants };
