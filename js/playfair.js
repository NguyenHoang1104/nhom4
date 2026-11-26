// js/playfair.js

// 1. Đọc nội dung từ file .txt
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

// 2. Tạo ma trận khóa 5x5 (Quy ước gộp I/J)
function generateMatrix(key) {
  const cleanKey = key
    .toUpperCase()
    .replace(/J/g, "I")
    .replace(/[^A-Z]/g, "");
  const alphabet = "ABCDEFGHIKLMNOPQRSTUVWXYZ"; // 25 chữ cái

  let matrixString = "";
  let seen = new Set();

  for (let char of cleanKey) {
    if (!seen.has(char)) {
      seen.add(char);
      matrixString += char;
    }
  }

  for (let char of alphabet) {
    if (!seen.has(char)) {
      seen.add(char);
      matrixString += char;
    }
  }

  let matrix = [];
  for (let i = 0; i < 5; i++) {
    matrix.push(matrixString.slice(i * 5, i * 5 + 5).split(""));
  }
  return matrix;
}

// 3. Hiển thị ma trận lên giao diện
function renderMatrix(matrix) {
  const container = document.getElementById("matrixContainer");
  const table = document.getElementById("matrixTable");
  table.innerHTML = "";

  for (let i = 0; i < 5; i++) {
    let row = document.createElement("tr");
    for (let j = 0; j < 5; j++) {
      let cell = document.createElement("td");
      cell.textContent = matrix[i][j];
      row.appendChild(cell);
    }
    table.appendChild(row);
  }
  container.style.display = "block";
}

// 4. Tìm vị trí hàng và cột trong ma trận
function findPosition(matrix, char) {
  if (char === "J") char = "I";
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if (matrix[r][c] === char) return { r, c };
    }
  }
  return null;
}

// 5. Chuẩn bị các cặp ký tự cho mã hóa (chèn ký tự đệm người dùng chọn)
function prepareTextForEncryption(text, padChar) {
  let clean = text
    .toUpperCase()
    .replace(/J/g, "I")
    .replace(/[^A-Z]/g, "");
  let pairs = [];
  let i = 0;

  // Ký tự phụ dự phòng nếu ký tự lặp trùng đúng với padChar
  const fallbackChar = padChar === "Q" ? "X" : "Q";

  while (i < clean.length) {
    let a = clean[i];
    let b = clean[i + 1];

    // Còn lẻ 1 ký tự cuối cùng -> đệm thêm padChar
    if (b === undefined) {
      pairs.push(a + (a === padChar ? fallbackChar : padChar));
      i += 1;
    }
    // Hai ký tự liên tiếp giống nhau -> chèn ký tự đệm vào giữa
    else if (a === b) {
      pairs.push(a + (a === padChar ? fallbackChar : padChar));
      i += 1; // Dịch 1 bước để ký tự sau xét tiếp
    }
    // Hai ký tự bình thường
    else {
      pairs.push(a + b);
      i += 2;
    }
  }
  return pairs;
}

// 6. Tách cặp từ bản mã để giải mã
function prepareTextForDecryption(text) {
  let clean = text
    .toUpperCase()
    .replace(/J/g, "I")
    .replace(/[^A-Z]/g, "");
  let pairs = [];
  for (let i = 0; i < clean.length; i += 2) {
    pairs.push(clean.slice(i, i + 2));
  }
  return pairs;
}

// 7. Quy tắc biến đổi Playfair theo ma trận
function processPair(matrix, pair, isEncrypt) {
  let posA = findPosition(matrix, pair[0]);
  let posB = findPosition(matrix, pair[1]);
  let shift = isEncrypt ? 1 : 4; // modulo 5: lùi 1 vị trí tương đương +4

  if (posA.r === posB.r) {
    return (
      matrix[posA.r][(posA.c + shift) % 5] +
      matrix[posB.r][(posB.c + shift) % 5]
    );
  } else if (posA.c === posB.c) {
    return (
      matrix[(posA.r + shift) % 5][posA.c] +
      matrix[(posB.r + shift) % 5][posB.c]
    );
  } else {
    return matrix[posA.r][posB.c] + matrix[posB.r][posA.c];
  }
}

// 8. Tự động loại bỏ ký tự đệm (cả cặp trùng và đuôi chuỗi lẻ)
function autoCleanPadding(rawText, padChar) {
  const fallbackChar = padChar === "Q" ? "X" : "Q";
  let result = "";
  let i = 0;

  // Khôi phục các cặp lặp: A [padChar] A hoặc A [fallbackChar] A -> A A
  while (i < rawText.length) {
    if (
      i + 2 < rawText.length &&
      (rawText[i + 1] === padChar || rawText[i + 1] === fallbackChar) &&
      rawText[i] === rawText[i + 2]
    ) {
      result += rawText[i] + rawText[i + 2];
      i += 3;
    } else {
      result += rawText[i];
      i++;
    }
  }

  // Tự động bỏ ký tự đệm ở đuôi nếu kết thúc bằng padChar hoặc fallbackChar
  if (
    result.length > 1 &&
    (result.endsWith(padChar) || result.endsWith(fallbackChar))
  ) {
    result = result.slice(0, -1);
  }

  return result;
}

// 9. Điều phối chính khi bấm nút
function processPlayfair(isEncrypt) {
  hideError();
  const debugBox = document.getElementById("debugBox");
  debugBox.style.display = "none";

  const text = document.getElementById("inputText").value;
  const key = document.getElementById("keyWord").value.trim();
  let padCharInput = document
    .getElementById("padChar")
    .value.trim()
    .toUpperCase();

  // 1. Kiểm tra văn bản rỗng
  if (text.trim() === "") {
    showError("Lỗi: Văn bản đầu vào đang trống!");
    return;
  }

  // 2. Kiểm tra khóa
  if (key === "") {
    showError("Lỗi: Khóa từ (Key) không được để trống!");
    return;
  }
  if (!/^[a-zA-Z]+$/.test(key)) {
    showError("Lỗi: Khóa từ chỉ được chứa các chữ cái tiếng Anh (A-Z)!");
    return;
  }

  // 3. Kiểm tra ký tự đệm
  if (padCharInput === "") {
    padCharInput = "X"; // Mặc định là X nếu để trống
    document.getElementById("padChar").value = "X";
  }
  if (!/^[a-zA-Z]$/.test(padCharInput)) {
    showError(
      "Lỗi: Ký tự đệm chỉ được là duy nhất 1 chữ cái tiếng Anh (ví dụ: X, Q, Z)!",
    );
    return;
  }

  // Chuẩn hóa J thành I nếu chọn đệm là J
  if (padCharInput === "J") padCharInput = "I";

  const cleanLetters = text.toUpperCase().replace(/[^A-Z]/g, "");
  if (cleanLetters.length === 0) {
    showError("Lỗi: Văn bản không chứa chữ cái hợp lệ nào!");
    return;
  }

  // Bản mã khi giải mã bắt buộc độ dài chẵn
  if (!isEncrypt && cleanLetters.length % 2 !== 0) {
    showError(
      "Lỗi giải mã: Bản mã Playfair hợp lệ bắt buộc phải có số lượng chữ cái là số chẵn!",
    );
    return;
  }

  // Sinh ma trận khóa 5x5
  const matrix = generateMatrix(key);
  renderMatrix(matrix);

  if (isEncrypt) {
    // --- MÃ HÓA ---
    const pairs = prepareTextForEncryption(text, padCharInput);
    let cipherResult = "";
    for (let pair of pairs) {
      cipherResult += processPair(matrix, pair, true) + " ";
    }

    debugBox.innerHTML = `
            📌 <b>Chuỗi sau khi tách cặp & chèn ký tự đệm '${padCharInput}':</b> <code>${pairs.join(" ")}</code><br>
            <small style="color: #4b5563;">* Khi gặp cặp trùng lặp hoặc chữ cái lẻ cuối cùng, hệ thống tự chèn ký tự '${padCharInput}'.</small>
        `;
    debugBox.style.display = "block";

    document.getElementById("outputText").value = cipherResult.trim();
  } else {
    // --- GIẢI MÃ (TỰ ĐỘNG KHỬ ĐỆM) ---
    const pairs = prepareTextForDecryption(text);
    let rawDecrypted = "";
    for (let pair of pairs) {
      rawDecrypted += processPair(matrix, pair, false);
    }

    // Tự động khôi phục bản rõ sạch hoàn toàn
    const cleanedText = autoCleanPadding(rawDecrypted, padCharInput);

    debugBox.innerHTML = `
            🔍 <b>Bản giải mã thô ma trận:</b> <code>${rawDecrypted}</code><br>
            ✨ <b>Bản rõ đã tự động khử đệm ('${padCharInput}'):</b> <code>${cleanedText}</code>
        `;
    debugBox.style.display = "block";

    // Tự động hiển thị kết quả đã khử đệm
    document.getElementById("outputText").value = cleanedText;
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
  document.getElementById("keyWord").value = "";
  document.getElementById("padChar").value = "X";
  document.getElementById("outputText").value = "";
  document.getElementById("fileInput").value = "";
  document.getElementById("matrixContainer").style.display = "none";
  document.getElementById("debugBox").style.display = "none";
  hideError();
}
