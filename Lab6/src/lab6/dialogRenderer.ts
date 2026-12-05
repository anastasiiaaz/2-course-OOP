import { VectorParams } from "../shared/types";

interface DialogApi {
  submit: (params: VectorParams) => void;
  cancel: () => void;
}

declare global {
  interface Window {
    dialogApi: DialogApi;
  }
}

const MAX_N = 1000;

const value = (id: string) =>
  Number((document.getElementById(id) as HTMLInputElement).value);
const errorMsg = document.getElementById("error-msg")!;

document.getElementById("btn-ok")!.addEventListener("click", () => {
  const n = value("input-n");
  const min = value("input-min");
  const max = value("input-max");

  if (!Number.isInteger(n) || n < 2 || n > MAX_N) {
    errorMsg.textContent = `n має бути цілим числом від 2 до ${MAX_N}`;
  } else if (Number.isNaN(min) || Number.isNaN(max) || min >= max) {
    errorMsg.textContent = "Min має бути меншим за Max";
  } else {
    window.dialogApi.submit({ n, min, max });
  }
});

document
  .getElementById("btn-cancel")!
  .addEventListener("click", () => window.dialogApi.cancel());
