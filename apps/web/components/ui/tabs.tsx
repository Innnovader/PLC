"use client";

// Implementación ligera sin @radix-ui/react-tabs (evita createContextScope)
// para prevenir conflictos de bundling entre las capas RSC/cliente.
import * as React from "react";

import { cn } from "@/lib/utils";

interface TabsProps extends React.ComponentProps<"div"> {
  value: string;
  onValueChange: (value: string) => void;
}

function Tabs({ className, value, onValueChange, children, ...props }: TabsProps) {
  return (
    <div data-slot="tabs" className={cn("flex flex-col gap-2", className)} {...props}>
      {React.Children.map(children, (child) => {
        if (!React.isValidElement(child)) return child;
        return React.cloneElement(child as React.ReactElement<TabsListProps>, {
          __value: value,
          __onValueChange: onValueChange,
        });
      })}
    </div>
  );
}

interface TabsListProps extends React.ComponentProps<"div"> {
  __value?: string;
  __onValueChange?: (value: string) => void;
}

function TabsList({ className, children, __value, __onValueChange, ...props }: TabsListProps) {
  return (
    <div
      data-slot="tabs-list"
      className={cn("inline-flex h-9 w-fit items-center justify-center rounded-lg bg-secondary p-1", className)}
      {...props}
    >
      {React.Children.map(children, (child) => {
        if (!React.isValidElement(child)) return child;
        return React.cloneElement(child as React.ReactElement<TabsTriggerProps>, {
          __activeValue: __value,
          __onValueChange,
        });
      })}
    </div>
  );
}

interface TabsTriggerProps extends React.ComponentProps<"button"> {
  value: string;
  __activeValue?: string;
  __onValueChange?: (value: string) => void;
}

function TabsTrigger({ className, value, __activeValue, __onValueChange, ...props }: TabsTriggerProps) {
  const active = value === __activeValue;
  return (
    <button
      type="button"
      data-slot="tabs-trigger"
      data-state={active ? "active" : "inactive"}
      onClick={() => __onValueChange?.(value)}
      className={cn(
        "inline-flex h-7 flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium whitespace-nowrap transition-colors data-[state=active]:bg-card data-[state=active]:shadow-sm data-[state=active]:text-primary text-muted-foreground",
        className
      )}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger };
