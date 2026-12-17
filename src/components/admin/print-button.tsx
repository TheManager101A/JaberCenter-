"use client";
export function PrintButton({ label = "طباعة" }: { label?: string }) {
  return <button onClick={() => window.print()} className="btn btn-primary print:hidden">{label}</button>;
}
