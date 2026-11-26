// js/caesar.js

// Lắng nghe sự kiện tải file .txt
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

// Thuật toán cốt lõi của Caesar
function caesarCipher(text, shift) {
  let result = "";
  // Chuẩn hóa bước dịch chuyển về khoảng [0, 25]
  const normalizedShift = ((shift % 26) + 26) % 26;

  for (let i = 0; i < text.length; i++) {
    let charCode = text.charCodeAt(i);

    // Chữ in hoa (A-Z: 65 - 90)
    if (charCode >= 65 && charCode <= 90) {
      result += String.fromCharCode(
        ((charCode - 65 + normalizedShift) % 26) + 65,
      );
    }
    // Chữ in thường (a-z: 97 - 122)
    else if (charCode >= 97 && charCode <= 122) {
      result += String.fromCharCode(
        ((charCode - 97 + normalizedShift) % 26) + 97,
      );
    }
    // Ký tự số, dấu, khoảng trắng, tiếng Việt có dấu giữ nguyên
    else {
      result += text[i];
    }
  }
  return result;
}

// Hàm điều phối khi bấm nút Mã hóa / Giải mã và bắt lỗi
function processCaesar(isEncrypt) {
  hideError();

  const text = document.getElementById("inputText").value;
  const shiftInput = document.getElementById("shiftKey").value.trim();

  // 1. Kiểm tra rỗng
  if (text.trim() === "") {
    showError("Lỗi: Văn bản đầu vào đang trống!");
    return;
  }

  // 2. Kiểm tra khóa k
  if (
    shiftInput === "" ||
    isNaN(shiftInput) ||
    !Number.isInteger(Number(shiftInput))
  ) {
    showError("Lỗi: Khóa dịch chuyển (k) phải là một số nguyên!");
    return;
  }

  let k = parseInt(shiftInput, 10);

  // Cảnh báo nếu khóa là bội của 26 (bản mã giống hệt bản rõ)
  if (k % 26 === 0) {
    showError("Cảnh báo: Khóa k là bội số của 26 (văn bản sẽ không thay đổi)!");
  }

  const finalShift = isEncrypt ? k : -k;
  const result = caesarCipher(text, finalShift);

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
  document.getElementById("shiftKey").value = "";
  document.getElementById("outputText").value = "";
  document.getElementById("fileInput").value = "";
  hideError();
}
