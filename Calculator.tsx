import { useState } from "react";
import { Icon } from "../components/Icon";

type Op = "+" | "-" | "*" | "/";
const SYM: Record<Op, string> = { "+": "+", "-": "−", "*": "×", "/": "÷" };

function fmt(n: number) {
  if (!Number.isFinite(n)) return "Error";
  const rounded = Math.round(n * 1e8) / 1e8;
  return rounded.toLocaleString("en-US", { maximumFractionDigits: 8 });
}

function apply(a: number, b: number, op: Op) {
  if (op === "+") return a + b;
  if (op === "-") return a - b;
  if (op === "*") return a * b;
  return b === 0 ? Number.POSITIVE_INFINITY : a / b;
}

export function Calculator() {
  const [display, setDisplay] = useState("0");
  const [acc, setAcc] = useState<number | null>(null);
  const [op, setOp] = useState<Op | null>(null);
  const [waiting, setWaiting] = useState(false);
  const [tape, setTape] = useState("");

  const reset = () => {
    setDisplay("0");
    setAcc(null);
    setOp(null);
    setWaiting(false);
    setTape("");
  };

  const digit = (d: string) => {
    if (display === "Error" || waiting) {
      setDisplay(d === "." ? "0." : d);
      setWaiting(false);
      return;
    }
    if (d === "." && display.includes(".")) return;
    const next = display === "0" && d !== "." ? d : display + d;
    if (next.replace(/[-.]/g, "").length <= 13) setDisplay(next);
  };

  const chooseOp = (next: Op) => {
    if (display === "Error") {
      reset();
      return;
    }
    const value = Number(display);
    if (acc !== null && op && !waiting) {
      const result = apply(acc, value, op);
      if (!Number.isFinite(result)) {
        setDisplay("Error");
        setAcc(null);
        setOp(null);
        setTape("");
        return;
      }
      setDisplay(String(result));
      setAcc(result);
    } else {
      setAcc(value);
    }
    setOp(next);
    setWaiting(true);
    setTape(`${fmt(value)} ${SYM[next]}`);
  };

  const equals = () => {
    if (acc === null || !op) return;
    const value = Number(display);
    const result = apply(acc, value, op);
    setTape(`${fmt(acc)} ${SYM[op]} ${fmt(value)} =`);
    setDisplay(Number.isFinite(result) ? String(result) : "Error");
    setAcc(null);
    setOp(null);
    setWaiting(true);
  };

  const percent = () => setDisplay(String(Number(display) / 100));
  const negate = () => setDisplay(display.startsWith("-") ? display.slice(1) : display === "0" ? "0" : `-${display}`);
  const back = () => setDisplay((d) => (d.length > 1 && d !== "Error" ? d.slice(0, -1) : "0"));

  const keys: { label: string; fn?: () => void; cls: string }[] = [
    { label: "CE", fn: () => setDisplay("0"), cls: "fn" },
    { label: "C", fn: reset, cls: "fn" },
    { label: "⌫", fn: back, cls: "fn" },
    { label: "÷", fn: () => chooseOp("/"), cls: "op" },
    { label: "7", fn: () => digit("7"), cls: "num" },
    { label: "8", fn: () => digit("8"), cls: "num" },
    { label: "9", fn: () => digit("9"), cls: "num" },
    { label: "×", fn: () => chooseOp("*"), cls: "op" },
    { label: "4", fn: () => digit("4"), cls: "num" },
    { label: "5", fn: () => digit("5"), cls: "num" },
    { label: "6", fn: () => digit("6"), cls: "num" },
    { label: "−", fn: () => chooseOp("-"), cls: "op" },
    { label: "1", fn: () => digit("1"), cls: "num" },
    { label: "2", fn: () => digit("2"), cls: "num" },
    { label: "3", fn: () => digit("3"), cls: "num" },
    { label: "+", fn: () => chooseOp("+"), cls: "op" },
    { label: "±", fn: negate, cls: "num" },
    { label: "0", fn: () => digit("0"), cls: "num" },
    { label: ".", fn: () => digit("."), cls: "num" },
    { label: "=", fn: equals, cls: "equals" },
  ];

  return (
    <div className="app calc">
      <div className="calc-head">
        <span>
          <Icon name="calculator" size={18} /> Standard
        </span>
        <button type="button" className="icon-btn" aria-label="Calculator history">
          <Icon name="clock" size={15} />
        </button>
      </div>
      <div className="calc-display">
        <div className="calc-tape">{tape || "NovaGX math engine"}</div>
        <div className={`calc-value num${display.length > 10 ? " small" : ""}`}>{display}</div>
      </div>
      <div className="calc-memory">
        <span>MC</span><span>MR</span><span>M+</span><span>M−</span>
        <button type="button" onClick={percent} aria-label="Percent" className="calc-pct">
          %
        </button>
      </div>
      <div className="calc-grid">
        {keys.map((k) => (
          <button
            type="button"
            key={k.label}
            className={`calc-key ${k.cls}`}
            onClick={k.fn}
            aria-label={k.label === "⌫" ? "Backspace" : k.label}
          >
            {k.label}
          </button>
        ))}
      </div>
      <div className="calc-foot">Keyboard input is not wired up · results stay in this session</div>
    </div>
  );
}
