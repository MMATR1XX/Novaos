import { Desktop } from "./components/Desktop";
import { WindowFrame } from "./components/Window";
import { Taskbar, Toasts } from "./components/Taskbar";
import { BootSequence } from "./components/BootSequence";
import { PowerOffScreen } from "./components/BootScreen";
import { OSProvider, useOS } from "./os/store";
import type { WinState } from "./os/types";
import { KernelStudio } from "./apps/KernelStudio";
import { Explorer } from "./apps/Explorer";
import { Notepad } from "./apps/Notepad";
import { Settings } from "./apps/Settings";
import { Terminal } from "./apps/Terminal";
import { TaskManager } from "./apps/TaskManager";
import { Calculator } from "./apps/Calculator";
import { Photos } from "./apps/Photos";
import { Zephium } from "./apps/Zephium";

function AppBody({ win }: { win: WinState }) {
  switch (win.appId) {
    case "kernel":
      return <KernelStudio />;
    case "explorer":
      return <Explorer win={win} />;
    case "notepad":
      return <Notepad win={win} />;
    case "settings":
      return <Settings win={win} />;
    case "terminal":
      return <Terminal />;
    case "taskmgr":
      return <TaskManager />;
    case "calculator":
      return <Calculator />;
    case "photos":
      return <Photos win={win} />;
    case "browser":
      return <Zephium />;
    default:
      return null;
  }
}

function Shell() {
  const { windows, power, finishBoot, powerOn } = useOS();

  return (
    <div className="shell">
      <Desktop />
      {windows.map((win) => (
        <WindowFrame key={win.id} win={win}>
          <AppBody win={win} />
        </WindowFrame>
      ))}
      <Taskbar />
      <Toasts />
      {power === "boot" || power === "restart" ? <BootSequence onDone={finishBoot} quick={power === "restart"} /> : null}
      {power === "off" ? <PowerOffScreen onPower={powerOn} /> : null}
    </div>
  );
}

export default function App() {
  return (
    <OSProvider>
      <Shell />
    </OSProvider>
  );
}
