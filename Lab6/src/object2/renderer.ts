import { VectorParams } from "../shared/types";

interface Object2Api {
  onVectorGenerated: (
    callback: (data: { params: VectorParams; vector: number[] }) => void,
  ) => void;
}

declare global {
  interface Window {
    object2Api: Object2Api;
  }
}

const COLUMNS = 4;
const metaInfo = document.getElementById("meta-info")!;
const tbody = document.getElementById(
  "vector-tbody",
) as HTMLTableSectionElement;

window.object2Api.onVectorGenerated(({ params, vector }) => {
  metaInfo.textContent = `n = ${params.n}, діапазон [${params.min}; ${params.max}] — скопійовано у Clipboard`;
  tbody.innerHTML = "";

  for (let i = 0; i < vector.length; i += COLUMNS) {
    const tr = tbody.insertRow();
    vector.slice(i, i + COLUMNS).forEach((val, j) => {
      tr.insertCell().textContent = `[${i + j}] ${val.toFixed(4)}`;
    });
  }
});
