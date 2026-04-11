const { app, BrowserWindow, shell } = require("electron");
const path = require("node:path");

const isDev = process.env.NODE_ENV === "development";
const appUrl = process.env.ELECTRON_RENDERER_URL || "http://127.0.0.1:3000";

function readPositiveInteger(value, fallback) {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function createWindow() {
  const width = readPositiveInteger(process.env.ELECTRON_WINDOW_WIDTH, 390);
  const height = readPositiveInteger(process.env.ELECTRON_WINDOW_HEIGHT, 844);
  const minWidth = readPositiveInteger(process.env.ELECTRON_WINDOW_MIN_WIDTH, 320);
  const minHeight = readPositiveInteger(process.env.ELECTRON_WINDOW_MIN_HEIGHT, 568);

  const mainWindow = new BrowserWindow({
    width,
    height,
    minWidth,
    minHeight,
    title: "Academia League",
    autoHideMenuBar: true,
    backgroundColor: "#f4f4f5",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, "preload.cjs"),
    },
  });

  mainWindow.loadURL(appUrl);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    void shell.openExternal(url);
    return { action: "deny" };
  });

  if (isDev) {
    mainWindow.webContents.openDevTools({ mode: "detach" });
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
