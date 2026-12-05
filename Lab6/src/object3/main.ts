import { app, BrowserWindow, clipboard } from "electron";
import * as http from "http";
import * as path from "path";

process.title = "Object3";

const getArg = (prefix: string, fallback: number): number => {
  const found = process.argv.find((a) => a.startsWith(prefix));
  return found ? Number(found.slice(prefix.length)) : fallback;
};

function postJson(
  port: number,
  endpoint: string,
  body: unknown,
): Promise<void> {
  return new Promise((resolve) => {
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

const readVectorFromClipboard = (): number[] =>
  clipboard
    .readText()
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== "")
    .map(Number)
    .filter((num) => !Number.isNaN(num));

app.whenReady().then(() => {
  const ctrlPort = getArg("--ctrl-port=", 0);

  const win = new BrowserWindow({
    x: getArg("--x=", 840),
    y: getArg("--y=", 40),
    width: getArg("--w=", 520),
    height: getArg("--h=", 580),
    title: "Object3 — Графік y = f(x)",
    webPreferences: {
      preload: path.join(__dirname, "object3_preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.setMenuBarVisibility(false);
  win.loadFile(path.join(__dirname, "../src/object3/index.html"));

  const server = http.createServer((req, res) => {
    req.resume();
    req.on("end", () => {
      if (req.url === "/draw")
        win.webContents.send("draw-vector", readVectorFromClipboard());
      res.end("ok");
    });
  });

  win.webContents.on("did-finish-load", () => {
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      postJson(ctrlPort, "/ready-obj3", {
        port: typeof addr === "object" && addr ? addr.port : 0,
      });
    });
  });
});

app.on("window-all-closed", () => app.quit());
