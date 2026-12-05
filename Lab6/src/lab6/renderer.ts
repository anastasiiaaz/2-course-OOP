export {};

interface Lab6Api {
  openDialog: () => void;
  onStatusUpdate: (callback: (text: string) => void) => void;
}

declare global {
  interface Window {
    lab6Api: Lab6Api;
  }
}

const btnRun = document.getElementById('btn-run');
const statusBox = document.getElementById('status-box');

btnRun?.addEventListener('click', () => {
  window.lab6Api.openDialog();
});

window.lab6Api.onStatusUpdate((text: string) => {
  if (statusBox) {
    statusBox.textContent = text;
  }
});
