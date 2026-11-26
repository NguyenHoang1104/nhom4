// js/vigenere.js

// 1. Đọc nội dung file văn bản (.txt)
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

// 2. Thuật toán cốt lõi Vigenère
function vigenereCipher(text, key, isEncrypt) {
  let result = "";
  let keyIndex = 0;
  const cleanKey = key.toUpperCase();

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const charCode = text.charCodeAt(i);

    // Lấy độ dịch chuyển từ ký tự khóa hiện tại (A=0, B=1, ..., Z=25)
    const shift = cleanKey.charCodeAt(keyIndex % cleanKey.length) - 65;
    const effectiveShift = isEncrypt ? shift : (26 - shift) % 26;

    // Xử lý chữ in hoa (A-Z: 65 - 90)
    if (charCode >= 65 && charCode <= 90) {
      result += String.fromCharCode(
        ((charCode - 65 + effectiveShift) % 26) + 65,
      );
      keyIndex++; // Chỉ tiến vị trí khóa khi gặp ký tự chữ cái
    }
    // Xử lý chữ in thường (a-z: 97 - 122)
    else if (charCode >= 97 && charCode <= 122) {
      result += String.fromCharCode(
        ((charCode - 97 + effectiveShift) % 26) + 97,
      );
      keyIndex++; // Chỉ tiến vị trí khóa khi gặp ký tự chữ cái
    }
    // Ký tự số, dấu cách, ký tự đặc biệt, tiếng Việt có dấu: giữ nguyên và KHÔNG tăng keyIndex
    else {
      result += char;
    }
  }

  return result;
}

// 3. Bắt lỗi và điều phối xử lý
function processVigenere(isEncrypt) {
  hideError();

  const text = document.getElementById("inputText").value;
  const key = document.getElementById("keyWord").value.trim();

  // Lỗi 1: Văn bản đầu vào trống
  if (text.trim() === "") {
    showError("Lỗi: Văn bản đầu vào đang trống!");
    return;
  }

  // Lỗi 2: Khóa k rỗng
  if (key === "") {
    showError("Lỗi: Khóa từ (Key) không được để trống!");
    return;
  }

  // Lỗi 3: Khóa chứa ký tự không phải chữ cái tiếng Anh (A-Z, a-z)
  if (!/^[a-zA-Z]+$/.test(key)) {
    showError(
      "Lỗi: Khóa từ chỉ được chứa các chữ cái tiếng Anh (A-Z, a-z), không chứa số hay ký tự đặc biệt!",
    );
    return;
  }

  // Trường hợp đặc biệt 1: Khóa chỉ gồm toàn ký tự 'A' hoặc 'a' (bước dịch = 0)
  if (/^[aA]+$/.test(key)) {
    showError(
      "Cảnh báo: Khóa chỉ gồm chữ 'A' (dịch 0 vị trí), văn bản đầu ra sẽ không đổi!",
    );
  }

  // Trường hợp đặc biệt 2: Độ dài khóa = 1 (suy biến thành hệ mã Caesar)
  if (key.length === 1 && !/^[aA]+$/.test(key)) {
    const shiftVal = key.toUpperCase().charCodeAt(0) - 65;
    showError(
      `Lưu ý: Khóa có độ dài 1 ký tự ('${key}') tương đương với hệ mật mã Caesar với k = ${shiftVal}.`,
    );
  }

  const result = vigenereCipher(text, key, isEncrypt);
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
  document.getElementById("keyWord").value = "";
  document.getElementById("outputText").value = "";
  document.getElementById("fileInput").value = "";
  hideError();
}
