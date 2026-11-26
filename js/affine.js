// js/affine.js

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

// 2. Hàm loại bỏ dấu tiếng Việt (đưa về bảng chữ cái A-Z chuẩn)
function removeVietnameseTones(str) {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Xóa các dấu thanh
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}

// 3. Thuật toán tìm ước chung lớn nhất (GCD)
function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    let temp = b;
    b = a % b;
    a = temp;
  }
  return a;
}

// 4. Tìm nghịch đảo modulo 26: (a * a_inv) % 26 === 1
function modInverse(a, m = 26) {
  a = ((a % m) + m) % m;
  for (let x = 1; x < m; x++) {
    if ((a * x) % m === 1) {
      return x;
    }
  }
  return null;
}

// 5. Thuật toán Affine Cipher
function affineProcess(text, a, b, isEncrypt) {
  let result = "";
  const m = 26;

  const normA = ((a % m) + m) % m;
  const normB = ((b % m) + m) % m;
  const aInv = modInverse(normA, m);

  for (let i = 0; i < text.length; i++) {
    let code = text.charCodeAt(i);

    // Ký tự hoa (A-Z: 65 - 90)
    if (code >= 65 && code <= 90) {
      let x = code - 65;
      let val = isEncrypt ? (normA * x + normB) % m : (aInv * (x - normB)) % m;
      val = (val + m) % m;
      result += String.fromCharCode(val + 65);
    }
    // Ký tự thường (a-z: 97 - 122)
    else if (code >= 97 && code <= 122) {
      let x = code - 97;
      let val = isEncrypt ? (normA * x + normB) % m : (aInv * (x - normB)) % m;
      val = (val + m) % m;
      result += String.fromCharCode(val + 97);
    }
    // Các ký tự khác (số, dấu câu, ký tự không nằm trong A-Z): giữ nguyên
    else {
      result += text[i];
    }
  }
  return result;
}

// 6. Điều phối xử lý và bắt lỗi
function processAffine(isEncrypt) {
  hideError();
  const debugBox = document.getElementById("debugBox");
  debugBox.style.display = "none";

  let text = document.getElementById("inputText").value;
  const aInput = document.getElementById("keyA").value.trim();
  const bInput = document.getElementById("keyB").value.trim();
  const removeTones = document.getElementById("removeTonesCheckbox")
    ? document.getElementById("removeTonesCheckbox").checked
    : true;

  // Bắt lỗi 1: Văn bản rỗng
  if (text.trim() === "") {
    showError("Lỗi: Văn bản đầu vào đang trống!");
    return;
  }

  // Bắt lỗi 2: Chưa nhập khóa
  if (aInput === "" || bInput === "") {
    showError("Lỗi: Vui lòng nhập đầy đủ cả hai khóa a và b!");
    return;
  }

  // Bắt lỗi 3: Không phải số nguyên
  if (
    isNaN(aInput) ||
    !Number.isInteger(Number(aInput)) ||
    isNaN(bInput) ||
    !Number.isInteger(Number(bInput))
  ) {
    showError("Lỗi: Cả hai khóa a và b phải là các số nguyên!");
    return;
  }

  const a = parseInt(aInput, 10);
  const b = parseInt(bInput, 10);
  const normA = ((a % 26) + 26) % 26;
  const normB = ((b % 26) + 26) % 26;

  // Bắt lỗi 4: gcd(a, 26) != 1
  if (gcd(normA, 26) !== 1) {
    showError(
      `Lỗi toán học: Khóa a = ${a} không hợp lệ vì gcd(${normA}, 26) = ${gcd(normA, 26)} ≠ 1. Các giá trị hợp lệ cho a mod 26 chỉ gồm: [1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25]!`,
    );
    return;
  }

  const aInv = modInverse(normA, 26);

  // Xử lý tiếng Việt nếu người dùng bật tùy chọn (hoặc khi có chữ có dấu)
  let originalText = text;
  let hasVietnamese =
    /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđĐ]/i.test(
      text,
    );

  if (isEncrypt && hasVietnamese) {
    if (removeTones) {
      text = removeVietnameseTones(text);
    } else {
      showError(
        "Lưu ý: Bạn đang chọn giữ dấu tiếng Việt. Các ký tự có dấu sẽ không bị biến đổi vì không thuộc bảng chữ cái chuẩn A-Z (mod 26).",
      );
    }
  }

  const result = affineProcess(text, a, b, isEncrypt);

  // Hiển thị thông số chi tiết
  debugBox.innerHTML = `
        <b>Thông số giải thuật (Mod 26):</b> $a \\equiv ${normA}$, $b \\equiv ${normB}$ | Nghịch đảo $a^{-1} = ${aInv}$<br>
        ${hasVietnamese && isEncrypt && removeTones ? `🔤 <b>Xử lý tiếng Việt:</b> Đã tự động chuyển đổi bản rõ <code>"${originalText}"</code> sang không dấu <code>"${text}"</code> để mã hóa.` : ""}
    `;
  debugBox.style.display = "block";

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
  document.getElementById("keyA").value = "";
  document.getElementById("keyB").value = "";
  document.getElementById("outputText").value = "";
  document.getElementById("fileInput").value = "";
  document.getElementById("debugBox").style.display = "none";
  hideError();
}
