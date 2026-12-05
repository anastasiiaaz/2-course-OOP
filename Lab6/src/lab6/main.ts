import { app, BrowserWindow, ipcMain, Menu, screen } from "electron";
import { ChildProcess, spawn } from "child_process";
import * as http from "http";
import * as path from "path";
import { VectorParams } from "../shared/types";

process.title = "Lab6";

type ChildKey = "obj2" | "obj3";
interface Child {
  proc: ChildProcess | null;
  port: number;
  starting: Promise<void> | null;
  onReady: (() => void) | null;
}

let mainWindow: BrowserWindow | null = null;
let dialogWindow: BrowserWindow | null = null;
let controlPort = 0;

const children: Record<ChildKey, Child> = {
  obj2: { proc: null, port: 0, starting: null, onReady: null },
  obj3: { proc: null, port: 0, starting: null, onReady: null },
};

const status = (text: string) =>
  mainWindow?.webContents.send("status-update", text);

function postJson(
  port: number,
  endpoint: string,
  body: unknown = {},
): Promise<void> {
  return new Promise((resolve) => {
    if (!port) return resolve();
    const data = JSON.stringify(body);
    const req = http.request(
      {
        hostname: "127.0.0.1",
        port,
        path: endpoint,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(data),
        },
      },
      (res) => {
        res.resume();
        resolve();
      },
    );
    req.on("error", () => resolve());
    req.end(data);
  });
}

function startControlServer(): Promise<number> {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let raw = "";
      req.on("data", (chunk) => (raw += chunk));
      req.on("end", async () => {
        res.end("ok");
        try {
          const msg = raw ? JSON.parse(raw) : {};
          const ready = req.url?.match(/^\/ready-(obj[23])$/);
          if (ready) {
            const c = children[ready[1] as ChildKey];
            c.port = msg.port;
            c.onReady?.();
            c.onReady = c.starting = null;
          } else if (req.url === "/clipboard-ready") {
            await postJson(children.obj3.port, "/draw");
            status(
              `Вектор (${msg.count} елементів) у Clipboard → Object3 побудував графік`,
            );
          }
        } catch {}
      });
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve(typeof addr === "object" && addr ? addr.port : 0);
    });
  });
}

function getLayoutBounds() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  const margin = 24;
  const labW = 320;
  const obj2W = Math.min(440, Math.floor((width - labW - margin * 4) * 0.45));
  const obj3W = Math.min(560, width - labW - obj2W - margin * 4);
  const h = Math.min(600, height - margin * 2);
  return {
    lab6: { x: margin, y: margin, width: labW, height: 340 },
    obj2: { x: margin * 2 + labW, y: margin, width: obj2W, height: h },
    obj3: { x: margin * 3 + labW + obj2W, y: margin, width: obj3W, height: h },
  };
}

function createWindow(
  preload: string,
  html: string,
  opts: Electron.BrowserWindowConstructorOptions,
) {
  const w = new BrowserWindow({
    resizable: false,
    ...opts,
    webPreferences: {
      preload: path.join(__dirname, preload),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  w.loadFile(path.join(__dirname, html));
  return w;
}

function createMainWindow(): void {
  mainWindow = createWindow("lab6_preload.js", "../src/lab6/index.html", {
    ...getLayoutBounds().lab6,
    title: "Lab6",
  });

  Menu.setApplicationMenu(
    Menu.buildFromTemplate([
      {
        label: "Робота",
        submenu: [
          {
            label: "Виконати",
            accelerator: "CmdOrCtrl+R",
            click: openParamsDialog,
          },
          { type: "separator" },
          { label: "Вихід", role: "quit" },
        ],
      },
    ]),
  );

  mainWindow.on("closed", () => {
    cleanupChildProcesses();
    mainWindow = null;
  });
}

function openParamsDialog(): void {
  if (dialogWindow && !dialogWindow.isDestroyed()) {
    dialogWindow.focus();
    return;
  }
  dialogWindow = createWindow("dialog_preload.js", "../src/lab6/dialog.html", {
    width: 350,
    height: 390,
    minimizable: false,
    maximizable: false,
    parent: mainWindow ?? undefined,
    title: "Параметри вектора (Варіант 3)",
  });
  dialogWindow.setMenuBarVisibility(false);
  dialogWindow.on("closed", () => (dialogWindow = null));
}

function ensure(key: ChildKey): Promise<void> {
  const c = children[key];
  if (c.proc && c.port) return Promise.resolve();
  if (c.starting) return c.starting;

  const name = `Object${key.slice(3)}`;
  c.starting = new Promise<void>((resolve) => {
    c.onReady = resolve;
    const b = getLayoutBounds()[key];
    c.proc = spawn(
      process.execPath,
      [
        path.join(__dirname, `${name.toLowerCase()}_main.js`),
        `--x=${b.x}`,
        `--y=${b.y}`,
        `--w=${b.width}`,
        `--h=${b.height}`,
        `--ctrl-port=${controlPort}`,
      ],
      { stdio: "ignore" },
    );
    c.proc.on("exit", () => {
      c.proc = null;
      c.port = 0;
      c.onReady?.();
      c.onReady = c.starting = null;
      status(`${name} завершив роботу`);
    });
  });
  return c.starting;
}

function cleanupChildProcesses(): void {
  Object.values(children).forEach((c) => c.proc?.kill());
}

ipcMain.on("open-dialog", openParamsDialog);
ipcMain.on("dialog-cancel", () => dialogWindow?.close());

ipcMain.on("dialog-submit", async (_event, params: VectorParams) => {
  dialogWindow?.close();
  status("Запуск Object2 та Object3...");
  await Promise.all([ensure("obj3"), ensure("obj2")]);
  await postJson(children.obj2.port, "/generate", params);
});

app.whenReady().then(async () => {
  controlPort = await startControlServer();
  createMainWindow();
});

app.on("window-all-closed", () => {
  cleanupChildProcesses();
  app.quit();
});
