import { app, BrowserWindow, clipboard } from "electron";
import * as http from "http";
import * as path from "path";
import { VectorParams } from "../shared/types";

process.title = "Object2";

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

const generateDoubleVector = ({ n, min, max }: VectorParams): number[] =>
  Array.from({ length: n }, () =>
    Number((min + Math.random() * (max - min)).toFixed(4)),
  );

app.whenReady().then(() => {
  const ctrlPort = getArg("--ctrl-port=", 0);

  const win = new BrowserWindow({
    x: getArg("--x=", 360),
    y: getArg("--y=", 40),
    width: getArg("--w=", 460),
    height: getArg("--h=", 580),
    title: "Object2 — Вектор дробових чисел",
    webPreferences: {
      preload: path.join(__dirname, "object2_preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.setMenuBarVisibility(false);
  win.loadFile(path.join(__dirname, "../src/object2/index.html"));

  const server = http.createServer((req, res) => {
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", async () => {
      res.end("ok");
      if (req.url === "/generate") {
        const params = JSON.parse(raw) as VectorParams;
        const vector = generateDoubleVector(params);
        clipboard.writeText(vector.join("\n"));
        win.webContents.send("vector-generated", { params, vector });
        await postJson(ctrlPort, "/clipboard-ready", { count: vector.length });
      }
    });
  });

  win.webContents.on("did-finish-load", () => {
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      postJson(ctrlPort, "/ready-obj2", {
        port: typeof addr === "object" && addr ? addr.port : 0,
      });
    });
  });
});

app.on("window-all-closed", () => app.quit());
