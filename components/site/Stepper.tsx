"use client";

import { useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { MIN_QTY } from "./store";

export default function Stepper({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const commit = (n: number) => {
    const next = Math.max(MIN_QTY, Math.round(n) || MIN_QTY);
    setText(String(next));
    onChange(next);
  };

  return (
    <div className="stepper">
      <button type="button" onClick={() => commit(value - 10)} disabled={value <= MIN_QTY} aria-label={`Fewer ${label}`}><Minus size={16} /></button>
      <input
        inputMode="numeric"
        aria-label={`Quantity of ${label}`}
        value={text}
        onChange={(e) => {
          const t = e.target.value.replace(/\D/g, "");
          setText(t);
          if (Number(t) >= MIN_QTY) onChange(Number(t));
        }}
        onBlur={() => commit(Number(text))}
      />
      <button type="button" onClick={() => commit(value + 10)} aria-label={`More ${label}`}><Plus size={16} /></button>
    </div>
  );
}
