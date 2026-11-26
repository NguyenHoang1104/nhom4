// js/row_transposition.js

// 1. Đọc nội dung file .txt
document.getElementById("fileInput").addEventListener("change", function (e) {
  const file = e.target.files[0];
  if (!file) return;

  if (!file.name.endsWith(".txt")) {
    showError("Vui lòng chỉ tải lên file văn bản có định dạng .txt!");
    this.value = "";
    return;
  }

  const reader = new FileReader();
  reader.onload = function (evt) {
    document.getElementById("inputText").value = evt.target.result;
    hideError();
  };
  reader.readAsText(file);
});

// 2. Chuyển đổi và KIỂM TRA CHẶT CHẼ khóa hoán vị
function parseKey(rawKey) {
  rawKey = rawKey.trim();
  if (!rawKey) {
    return { error: "Lỗi: Khóa hoán vị không được để trống!" };
  }

  // TRƯỜNG HỢP 1: Nhập dãy số (ví dụ: "7362154", "4 3 1 2", "4,3,1,2")
  if (/^[\d\s,]+$/.test(rawKey)) {
    let tokens = rawKey.split(/[\s,]+/).filter((x) => x.length > 0);
    // Nếu người dùng nhập liền một chuỗi số như "7362154"
    if (tokens.length === 1 && tokens[0].length > 1) {
      tokens = tokens[0].split("");
    }
    let nums = tokens.map((x) => parseInt(x, 10));
    let n = nums.length;

    if (n < 2) {
      return {
        error: "Lỗi: Khóa hoán vị phải có ít nhất 2 cột (độ dài >= 2)!",
      };
    }

    // Kiểm tra xem có chứa số 0 hay không
    if (nums.includes(0)) {
      return {
        error:
          "Lỗi: Khóa hoán vị theo quy ước chỉ chứa các số nguyên dương từ 1 đến n (không chứa số 0)!",
      };
    }

    // Kiểm tra số trùng lặp
    let uniqueNums = new Set(nums);
    if (uniqueNums.size !== n) {
      let duplicates = nums.filter(
        (item, index) => nums.indexOf(item) !== index,
      );
      return {
        error: `Lỗi: Khóa hoán vị bị trùng lặp số [${[...new Set(duplicates)].join(", ")}]!`,
      };
    }

    // KIỂM TRA TÍNH LIÊN TIẾP TỪ 1 ĐẾN n:
    // Đếm xem có đầy đủ mọi số từ 1 đến n hay không
    let missing = [];
    for (let i = 1; i <= n; i++) {
      if (!uniqueNums.has(i)) {
        missing.push(i);
      }
    }

    let outOfRange = nums.filter((x) => x < 1 || x > n);

    // Nếu thiếu số (ví dụ chuỗi dài 6 mà thiếu 6, có số 7)
    if (missing.length > 0 || outOfRange.length > 0) {
      return {
        error: `Lỗi: Khóa số không liên tiếp từ 1 đến ${n}! Khóa hiện có ${n} phần tử nhưng thiếu số: [${missing.join(", ")}]. Mọi số phải là hoán vị liên tục từ 1 đến ${n}.`,
      };
    }

    let order = nums.map((x) => x - 1);
    return { order, numCols: n, keyDisplay: nums };
  }

  // TRƯỜNG HỢP 2: Nhập từ khóa chữ cái (ví dụ: "UNETI", "HANOI")
  if (/^[a-zA-Z]+$/.test(rawKey)) {
    let clean = rawKey.toUpperCase();
    let n = clean.length;
    if (n < 2) {
      return { error: "Lỗi: Từ khóa phải có ít nhất 2 chữ cái!" };
    }

    let indexed = clean.split("").map((char, idx) => ({ char, idx }));
    // Sắp xếp theo thứ tự bảng chữ cái A-Z
    indexed.sort((a, b) => a.char.localeCompare(b.char));

    let order = new Array(n);
    let keyDisplay = new Array(n);
    indexed.forEach((item, rank) => {
      order[item.idx] = rank;
      keyDisplay[item.idx] = rank + 1;
    });

    return { order, numCols: n, keyDisplay };
  }

  return {
    error:
      "Lỗi: Khóa không hợp lệ! Hãy nhập từ khóa (ví dụ: UNETI) hoặc dãy số hoán vị liên tục từ 1..n (ví dụ: 7362154 hoặc 3 1 4 2).",
  };
}

// 3. Hiển thị bảng ma trận lên giao diện
function renderGrid(matrix, keyDisplay, numCols, numRows) {
  const container = document.getElementById("gridContainer");
  const table = document.getElementById("gridTable");
  table.innerHTML = "";

  let headerRow = document.createElement("tr");
  for (let c = 0; c < numCols; c++) {
    let th = document.createElement("th");
    th.textContent = `Cột ${keyDisplay[c]}`;
    th.style.background = "#eff6ff";
    th.style.color = "#1d4ed8";
    th.style.border = "1px solid #bfdbfe";
    th.style.padding = "8px 12px";
    th.style.fontSize = "12px";
    headerRow.appendChild(th);
  }
  table.appendChild(headerRow);

  for (let r = 0; r < numRows; r++) {
    let tr = document.createElement("tr");
    for (let c = 0; c < numCols; c++) {
      let td = document.createElement("td");
      const val = matrix[r][c];
      if (val !== undefined && val !== null && val !== "") {
        td.textContent = val;
        td.style.color = "#0f172a";
      } else {
        td.textContent = "—";
        td.style.color = "#cbd5e1";
        td.style.background = "#f8fafc";
      }
      td.style.border = "1px solid #e2e8f0";
      td.style.padding = "8px 12px";
      td.style.textAlign = "center";
      td.style.fontFamily = "'JetBrains Mono', monospace";
      td.style.fontWeight = "bold";
      td.style.fontSize = "14px";
      tr.appendChild(td);
    }
    table.appendChild(tr);
  }
  container.style.display = "block";
}

// 4. Mã hóa hoán vị hàng (không đệm)
function encryptRowTransposition(text, keyInfo) {
  const { order, numCols, keyDisplay } = keyInfo;
  let clean = text.replace(/[\r\n]/g, "");
  let len = clean.length;

  let numRows = Math.ceil(len / numCols);
  let matrix = Array.from({ length: numRows }, () =>
    new Array(numCols).fill(""),
  );

  let ptr = 0;
  for (let r = 0; r < numRows; r++) {
    for (let c = 0; c < numCols; c++) {
      if (ptr < len) {
        matrix[r][c] = clean[ptr++];
      }
    }
  }

  renderGrid(matrix, keyDisplay, numCols, numRows);

  let colRankMap = [];
  for (let c = 0; c < numCols; c++) {
    colRankMap.push({ colIndex: c, rank: order[c] });
  }
  colRankMap.sort((a, b) => a.rank - b.rank);

  let ciphertext = "";
  for (let item of colRankMap) {
    let c = item.colIndex;
    for (let r = 0; r < numRows; r++) {
      if (matrix[r][c] !== "") {
        ciphertext += matrix[r][c];
      }
    }
  }

  return { ciphertext, numRows, numCols, len };
}

// 5. Giải mã hoán vị hàng (không đệm)
function decryptRowTransposition(ciphertext, keyInfo) {
  const { order, numCols, keyDisplay } = keyInfo;
  let clean = ciphertext.replace(/[\r\n]/g, "");
  let len = clean.length;

  let numRows = Math.ceil(len / numCols);
  let fullCols = len % numCols;
  if (fullCols === 0 && len > 0) fullCols = numCols;

  let colLengths = new Array(numCols);
  for (let c = 0; c < numCols; c++) {
    colLengths[c] =
      len % numCols === 0 ? numRows : c < fullCols ? numRows : numRows - 1;
  }

  let colRankMap = [];
  for (let c = 0; c < numCols; c++) {
    colRankMap.push({ colIndex: c, rank: order[c] });
  }
  colRankMap.sort((a, b) => a.rank - b.rank);

  let matrix = Array.from({ length: numRows }, () =>
    new Array(numCols).fill(""),
  );

  let ptr = 0;
  for (let item of colRankMap) {
    let c = item.colIndex;
    let cLen = colLengths[c];
    for (let r = 0; r < cLen; r++) {
      if (ptr < len) {
        matrix[r][c] = clean[ptr++];
      }
    }
  }

  renderGrid(matrix, keyDisplay, numCols, numRows);

  let plaintext = "";
  for (let r = 0; r < numRows; r++) {
    for (let c = 0; c < numCols; c++) {
      if (matrix[r][c] !== "") {
        plaintext += matrix[r][c];
      }
    }
  }

  return { plaintext, numRows };
}

// 6. Bắt lỗi và điều phối chính
function processRowTransposition(isEncrypt) {
  hideError();
  const debugBox = document.getElementById("debugBox");
  debugBox.style.display = "none";

  const text = document.getElementById("inputText").value;
  const rawKey = document.getElementById("keyInput").value.trim();

  // 1. Kiểm tra văn bản rỗng
  if (text.trim() === "") {
    showError("Lỗi: Văn bản đầu vào đang trống!");
    return;
  }

  // 2. Kiểm tra khóa và tính liên tục
  const keyInfo = parseKey(rawKey);
  if (keyInfo.error) {
    showError(keyInfo.error);
    return;
  }

  if (isEncrypt) {
    const { ciphertext, numRows, numCols, len } = encryptRowTransposition(
      text,
      keyInfo,
    );
    debugBox.innerHTML = `
            <b>Kích thước bảng:</b> ${numRows} hàng × ${numCols} cột (Tổng cộng ${len} ký tự).<br>
            <b>Thứ tự cột đọc bản mã:</b> [${keyInfo.keyDisplay.join(" - ")}].
        `;
    debugBox.style.display = "block";
    document.getElementById("outputText").value = ciphertext;
  } else {
    const { plaintext, numRows } = decryptRowTransposition(text, keyInfo);
    debugBox.innerHTML = `
            🔍 <b>Bản rõ khôi phục từ bảng hoán vị:</b> <code>${plaintext}</code>
        `;
    debugBox.style.display = "block";
    document.getElementById("outputText").value = plaintext;
  }
}

function showError(msg) {
  const errorBox = document.getElementById("errorBox");
  errorBox.textContent = msg;
  errorBox.style.display = "block";
}

function hideError() {
  const errorBox = document.getElementById("errorBox");
  errorBox.textContent = "";
  errorBox.style.display = "none";
}

function resetForm() {
  document.getElementById("inputText").value = "";
  document.getElementById("keyInput").value = "";
  document.getElementById("outputText").value = "";
  document.getElementById("fileInput").value = "";
  document.getElementById("gridContainer").style.display = "none";
  document.getElementById("debugBox").style.display = "none";
  hideError();
}
