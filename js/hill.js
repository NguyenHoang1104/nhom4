// js/hill.js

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

// 2. Các hàm toán học cơ bản
function mod26(n) {
  return ((n % 26) + 26) % 26;
}

function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    let t = b;
    b = a % b;
    a = t;
  }
  return a;
}

function modInverse26(a) {
  a = mod26(a);
  for (let x = 1; x < 26; x++) {
    if ((a * x) % 26 === 1) return x;
  }
  return null;
}

// 3. Tính định thức ma trận 2x2 và 3x3
function getDeterminant(matrix, size) {
  if (size === 2) {
    return matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];
  }
  if (size === 3) {
    const m = matrix;
    return (
      m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
      m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
      m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
    );
  }
  return 0;
}

// 4. Tìm ma trận nghịch đảo Modulo 26
function getInverseMatrix(matrix, size) {
  const det = getDeterminant(matrix, size);
  const detMod = mod26(det);
  const detInv = modInverse26(detMod);

  if (detInv === null) return null;

  let inv = Array.from({ length: size }, () => new Array(size).fill(0));

  if (size === 2) {
    // Nghịch đảo 2x2: detInv * [[d, -b], [-c, a]]
    inv[0][0] = mod26(detInv * matrix[1][1]);
    inv[0][1] = mod26(detInv * -matrix[0][1]);
    inv[1][0] = mod26(detInv * -matrix[1][0]);
    inv[1][1] = mod26(detInv * matrix[0][0]);
  } else if (size === 3) {
    const m = matrix;
    // Ma trận phụ hợp (adjugate) chuyển vị
    const adj = [
      [
        m[1][1] * m[2][2] - m[1][2] * m[2][1],
        -(m[0][1] * m[2][2] - m[0][2] * m[2][1]),
        m[0][1] * m[1][2] - m[0][2] * m[1][1],
      ],
      [
        -(m[1][0] * m[2][2] - m[1][2] * m[2][0]),
        m[0][0] * m[2][2] - m[0][2] * m[2][0],
        -(m[0][0] * m[1][2] - m[0][2] * m[1][0]),
      ],
      [
        m[1][0] * m[2][1] - m[1][1] * m[2][0],
        -(m[0][0] * m[2][1] - m[0][1] * m[2][0]),
        m[0][0] * m[1][1] - m[0][1] * m[1][0],
      ],
    ];

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        inv[r][c] = mod26(detInv * adj[r][c]);
      }
    }
  }

  return inv;
}

// 5. Thay đổi kích thước ma trận trên giao diện (2x2 hoặc 3x3)
function updateMatrixInputs() {
  const size = parseInt(document.getElementById("matrixSize").value, 10);
  const container = document.getElementById("matrixInputsContainer");
  container.innerHTML = "";

  container.style.gridTemplateColumns = `repeat(${size}, 1fr)`;

  // Giá trị gợi ý mặc định khả nghịch mod 26
  const defaults =
    size === 2
      ? [3, 3, 2, 5] // det = 15 - 6 = 9, gcd(9, 26) = 1
      : [6, 24, 1, 13, 16, 10, 20, 17, 15]; // det khả nghịch

  for (let i = 0; i < size * size; i++) {
    const input = document.createElement("input");
    input.type = "number";
    input.id = `k_${Math.floor(i / size)}_${i % size}`;
    input.value = defaults[i];
    input.className = "matrix-cell-input";
    container.appendChild(input);
  }
}

// 7. Đề xuất ma trận khóa khả nghịch modulo 26
function suggestValidKey() {
  const size = parseInt(
    document.getElementById("matrixSize").value,
    10
  );

  let matrix;
  let det;
  let attempts = 0;

  // Sinh ngẫu nhiên đến khi tìm được ma trận khả nghịch
  do {
    matrix = Array.from({ length: size }, () =>
      Array.from({ length: size }, () =>
        Math.floor(Math.random() * 26)
      )
    );

    det = getDeterminant(matrix, size);
    attempts++;

  } while (gcd(mod26(det), 26) !== 1 && attempts < 10000);

  // Không tìm được khóa
  if (gcd(mod26(det), 26) !== 1) {
    showError("Không thể tìm được khóa hợp lệ. Vui lòng thử lại!");
    return;
  }

  // Đưa ma trận vừa tìm được lên giao diện
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      document.getElementById(`k_${r}_${c}`).value =
        matrix[r][c];
    }
  }

  hideError();

  // Hiển thị thông báo
  const debugBox = document.getElementById("debugBox");

  const detMod = mod26(det);
  const detInv = modInverse26(detMod);

  debugBox.innerHTML = `
    <b>Đề xuất khóa thành công!</b><br>
    <b>Kích thước:</b> ${size} × ${size}<br>
    <b>Định thức:</b> det(K) = ${det}<br>
    <b>Định thức modulo 26:</b> ${detMod}<br>
    <b>Ước chung lớn nhất:</b> gcd(${detMod}, 26) = 1<br>
    <b>Nghịch đảo định thức:</b> ${detInv}<br>
    <b>Số lần thử:</b> ${attempts}<br>
    <b>Kết luận:</b> Ma trận khả nghịch modulo 26.
  `;

  debugBox.style.display = "block";
}


// Lấy ma trận từ các ô input
function readMatrixFromInputs(size) {
  let matrix = [];
  for (let r = 0; r < size; r++) {
    let row = [];
    for (let c = 0; c < size; c++) {
      const val = document.getElementById(`k_${r}_${c}`).value.trim();
      if (val === "" || isNaN(val)) return null;
      row.push(parseInt(val, 10));
    }
    matrix.push(row);
  }
  return matrix;
}

// Nhân vector dòng với ma trận Modulo 26
function multiplyVectorMatrix(vector, matrix, size) {
  let res = new Array(size).fill(0);
  for (let c = 0; c < size; c++) {
    let sum = 0;
    for (let r = 0; r < size; r++) {
      sum += vector[r] * matrix[r][c];
    }
    res[c] = mod26(sum);
  }
  return res;
}

// 6. Điều phối xử lý chính
function processHill(isEncrypt) {
  hideError();
  hideExplain();
  const debugBox = document.getElementById("debugBox");
  debugBox.style.display = "none";

  const text = document.getElementById("inputText").value;
  const size = parseInt(document.getElementById("matrixSize").value, 10);

  // 1. Kiểm tra văn bản rỗng
  if (text.trim() === "") {
    showError("Lỗi: Văn bản đầu vào đang trống!");
    return;
  }

  // 2. Đọc ma trận
  const matrix = readMatrixFromInputs(size);
  if (!matrix) {
    showError("Lỗi: Vui lòng nhập đầy đủ các số nguyên trong ma trận khóa!");
    return;
  }

  // 3. Kiểm tra tính khả nghịch
  const det = getDeterminant(matrix, size);
  const detMod = mod26(det);
  const g = gcd(detMod, 26);

  if (g !== 1) {
    showError(
      `Lỗi toán học: Ma trận không khả nghịch mod 26 vì det(K) = ${det} ≡ ${detMod} (mod 26), có gcd(${detMod}, 26) = ${g} ≠ 1! Vui lòng chọn ma trận khác.`,
    );
    return;
  }

  const detInv = modInverse26(detMod);
  const invMatrix = getInverseMatrix(matrix, size);

  // Lọc lấy chữ cái A-Z
  let clean = text.toUpperCase().replace(/[^A-Z]/g, "");
  if (clean.length === 0) {
    showError("Lỗi: Văn bản không chứa chữ cái hợp lệ nào (A-Z)!");
    return;
  }

  // Xử lý đệm khi mã hóa
  let paddedCount = 0;
  if (isEncrypt) {
    while (clean.length % size !== 0) {
      clean += clean.endsWith("X") ? "Q" : "X";
      paddedCount++;
    }
  } else {
    if (clean.length % size !== 0) {
      showError(
        `Lỗi giải mã: Độ dài bản mã (${clean.length} chữ cái) phải là bội số của kích thước khối (${size})!`,
      );
      return;
    }
  }

  const opMatrix = isEncrypt ? matrix : invMatrix;
  let result = "";

  // Thực hiện nhân từng khối
  for (let i = 0; i < clean.length; i += size) {
    let vec = [];
    for (let j = 0; j < size; j++) {
      vec.push(clean.charCodeAt(i + j) - 65);
    }
    let outVec = multiplyVectorMatrix(vec, opMatrix, size);
    for (let j = 0; j < size; j++) {
      result += String.fromCharCode(outVec[j] + 65);
    }
  }

  // Định dạng hiển thị ma trận nghịch đảo
  const invDisplay = invMatrix.map((row) => `[${row.join(", ")}]`).join(" ");

  debugBox.innerHTML = `
        <b>Định thức:</b> det(K) = <code>${det}</code> ≡ <code>${detMod}</code> (mod 26) | Nghịch đảo định thức (det K)⁻¹ = <code>${detInv}</code><br>
        <b>Ma trận nghịch đảo K⁻¹ (mod 26):</b> <code>${invDisplay}</code><br>
        ${paddedCount > 0 ? `<b>Ký tự đệm thêm:</b> đã đệm ${paddedCount} ký tự vào cuối để đủ khối ${size}.` : ""}
    `;
  debugBox.style.display = "block";
  showExplain();

  document.getElementById("outputText").value = result;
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
  document.getElementById("outputText").value = "";
  document.getElementById("fileInput").value = "";
  document.getElementById("debugBox").style.display = "none";
  hideExplain();
  hideError();
  updateMatrixInputs();
}

// Khởi tạo ma trận ban đầu khi mở trang
window.addEventListener("DOMContentLoaded", updateMatrixInputs);
