// js/rsa_key_exchange.js - Hỗ trợ nhập trực tiếp KU, KR, P và sinh tự động từ p, q

// ==========================================
// 1. CÁC HÀM TOÁN HỌC SỐ HỌC RSA (BIGINT)
// ==========================================
function gcd(a, b) {
  while (b !== 0n) {
    let t = b;
    b = a % b;
    a = t;
  }
  return a;
}

// Thuật toán Euclid mở rộng: d = e^(-1) mod phi
function modInverse(e, phi) {
  let m0 = phi;
  let y = 0n,
    x = 1n;
  if (phi === 1n) return 0n;

  let a = e,
    m = phi;
  while (a > 1n) {
    let q = a / m;
    let t = m;
    m = a % m;
    a = t;
    t = y;
    y = x - q * y;
    x = t;
  }
  if (x < 0n) x += m0;
  return x;
}

// Lũy thừa modulo: (base^exp) % mod
function modPow(base, exp, mod) {
  let res = 1n;
  base = base % mod;
  while (exp > 0n) {
    if (exp % 2n === 1n) res = (res * base) % mod;
    base = (base * base) % mod;
    exp = exp / 2n;
  }
  return res;
}

function isPrime(num) {
  if (num <= 1n) return false;
  if (num <= 3n) return true;
  if (num % 2n === 0n || num % 3n === 0n) return false;
  for (let i = 5n; i * i <= num; i += 6n) {
    if (num % i === 0n || num % (i + 2n) === 0n) return false;
  }
  return true;
}

// =======================================================
// 2. CHẾ ĐỘ PHỤ TRỢ: TÍNH TỰ ĐỘNG n, phi(n), d TỪ p, q, e
// =======================================================
function calculateFromPQ() {
  hideError();
  const pInput = document.getElementById("rsaP").value.trim();
  const qInput = document.getElementById("rsaQ").value.trim();
  const eInput = document.getElementById("rsaE").value.trim();

  if (!pInput || !qInput) {
    showError(
      "Lỗi: Nếu muốn tính tự động, vui lòng nhập cả hai số nguyên tố p và q!",
    );
    return;
  }

  try {
    const p = BigInt(pInput);
    const q = BigInt(qInput);

    if (!isPrime(p)) {
      showError(`Cảnh báo: p = ${p} không phải là số nguyên tố!`);
      return;
    }
    if (!isPrime(q)) {
      showError(`Cảnh báo: q = ${q} không phải là số nguyên tố!`);
      return;
    }
    if (p === q) {
      showError("Lỗi: Hai số nguyên tố p và q phải khác nhau!");
      return;
    }

    const n = p * q;
    const phi = (p - 1n) * (q - 1n);

    let e;
    if (eInput) {
      e = BigInt(eInput);
      if (gcd(e, phi) !== 1n) {
        showError(
          `Lỗi: gcd(e, φ(n)) = ${gcd(e, phi)} ≠ 1. Khóa e = ${e} không nguyên tố cùng nhau với φ(n) = ${phi}!`,
        );
        return;
      }
    } else {
      // Tự động tìm e phù hợp
      const candidates = [3n, 5n, 7n, 11n, 17n, 65537n];
      e = candidates.find((cand) => cand < phi && gcd(cand, phi) === 1n);
      if (!e) {
        for (let c = 3n; c < phi; c += 2n) {
          if (gcd(c, phi) === 1n) {
            e = c;
            break;
          }
        }
      }
      document.getElementById("rsaE").value = e.toString();
    }

    const d = modInverse(e, phi);

    // Tự động điền kết quả vào các ô n, d
    document.getElementById("rsaN").value = n.toString();
    document.getElementById("rsaPhi").value = phi.toString();
    document.getElementById("rsaD").value = d.toString();

    const statusBox = document.getElementById("calcStatus");
    statusBox.innerHTML = `
            ✅ <b>Đã tính xong bộ thông số từ p và q:</b><br>
            • $n = p \\times q = ${p} \\times ${q} = ${n}$<br>
            • $\\phi(n) = (p - 1)(q - 1) = ${phi}$<br>
            • Khóa công khai: <code>KU = {e: ${e}, n: ${n}}</code><br>
            • Khóa bí mật: <code>KR = {d: ${d}, n: ${n}}</code>
        `;
    statusBox.style.display = "block";
  } catch (err) {
    showError("Lỗi: Dữ liệu nhập vào p, q, e không hợp lệ!");
  }
}

// =======================================================
// 3. MÃ HÓA TRỰC TIẾP: C = P^e mod n (DÙNG KU = {e, n})
// =======================================================
function processRSAEncrypt() {
  hideError();
  const resultBox = document.getElementById("encryptDetailBox");
  resultBox.style.display = "none";

  const eStr = document.getElementById("rsaE").value.trim();
  const nStr = document.getElementById("rsaN").value.trim();
  const pStr = document.getElementById("plainInput").value.trim();
  const inputFormat = document.getElementById("dataFormat").value;

  if (!eStr || !nStr) {
    showError("Lỗi: Vui lòng nhập đầy đủ Khóa công khai KU = {e, n}!");
    return;
  }
  if (!pStr) {
    showError("Lỗi: Bản rõ P (Plaintext) đang để trống!");
    return;
  }

  try {
    const e = BigInt(eStr);
    const n = BigInt(nStr);

    let pVal;
    if (inputFormat === "number") {
      pVal = BigInt(pStr);
    } else if (inputFormat === "hex") {
      pVal = BigInt("0x" + pStr.replace(/[^0-9A-Fa-f]/g, ""));
    } else {
      // Văn bản ASCII
      let hex = Array.from(new TextEncoder().encode(pStr))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      pVal = BigInt("0x" + hex);
    }

    // Kiểm tra điều kiện bắt buộc của RSA: P < n
    if (pVal >= n) {
      showError(
        `Lỗi điều kiện RSA: Bản rõ P (${pVal}) phải nhỏ hơn modulus n (${n})! (Điều kiện: P < n). Hãy tăng n hoặc giảm giá trị P.`,
      );
      return;
    }

    // C = P^e mod n
    const cVal = modPow(pVal, e, n);

    // Xuất kết quả
    document.getElementById("cipherOutput").value = cVal.toString();
    // Tự động điền vào ô bản mã C bên khung Giải mã để test nhanh
    document.getElementById("cipherInput").value = cVal.toString();

    resultBox.innerHTML = `
            🔒 <b>Quá trình Mã hóa hoàn tất:</b><br>
            • Khóa công khai sử dụng: <code>KU = {e = ${e}, n = ${n}}</code><br>
            • Bản rõ đưa vào tính toán: <code>P = ${pVal}</code><br>
            • Công thức thực hiện: <code>C = P^e mod n = (${pVal}^${e}) mod ${n}</code><br>
            • 👉 <b>Bản mã thu được:</b> <code style="font-size:15px; color:#b91c1c;">C = ${cVal}</code>
        `;
    resultBox.style.display = "block";
  } catch (err) {
    showError("Lỗi: Dữ liệu nhập vào e, n hoặc P không hợp lệ!");
  }
}

// =======================================================
// 4. GIẢI MÃ TRỰC TIẾP: P = C^d mod n (DÙNG KR = {d, n})
// =======================================================
function processRSADecrypt() {
  hideError();
  const resultBox = document.getElementById("decryptDetailBox");
  resultBox.style.display = "none";

  const dStr = document.getElementById("rsaD").value.trim();
  const nStr = document.getElementById("rsaN").value.trim();
  const cStr = document.getElementById("cipherInput").value.trim();
  const inputFormat = document.getElementById("dataFormat").value;

  if (!dStr || !nStr) {
    showError("Lỗi: Vui lòng nhập đầy đủ Khóa bí mật KR = {d, n}!");
    return;
  }
  if (!cStr) {
    showError("Lỗi: Bản mã C (Ciphertext) đang để trống!");
    return;
  }

  try {
    const d = BigInt(dStr);
    const n = BigInt(nStr);
    const cVal = BigInt(cStr);

    if (cVal >= n) {
      showError(`Lỗi: Bản mã C (${cVal}) phải nhỏ hơn modulus n (${n})!`);
      return;
    }

    // P = C^d mod n
    const pVal = modPow(cVal, d, n);

    let finalPText;
    if (inputFormat === "number") {
      finalPText = pVal.toString();
    } else if (inputFormat === "hex") {
      finalPText = pVal.toString(16).toUpperCase();
    } else {
      let hex = pVal.toString(16);
      if (hex.length % 2 !== 0) hex = "0" + hex;
      let bytes = [];
      for (let i = 0; i < hex.length; i += 2) {
        bytes.push(parseInt(hex.substr(i, 2), 16));
      }
      finalPText = new TextDecoder().decode(new Uint8Array(bytes));
    }

    document.getElementById("recoverOutput").value = finalPText;

    resultBox.innerHTML = `
            🔓 <b>Quá trình Giải mã hoàn tất:</b><br>
            • Khóa bí mật sử dụng: <code>KR = {d = ${d}, n = ${n}}</code><br>
            • Bản mã nhận vào: <code>C = ${cVal}</code><br>
            • Công thức thực hiện: <code>P = C^d mod n = (${cVal}^${d}) mod ${n}</code><br>
            • 👉 <b>Bản rõ khôi phục:</b> <code style="font-size:15px; color:#15803d;">P = ${finalPText}</code>
        `;
    resultBox.style.display = "block";
  } catch (err) {
    showError("Lỗi: Dữ liệu nhập vào d, n hoặc C không hợp lệ!");
  }
}

// ==========================================
// 5. CÁC ĐỀ BÀI MẪU TRONG THI CỬ ĐỂ NẠP NHANH
// ==========================================
function loadExamSample(sampleId) {
  hideError();
  document.getElementById("dataFormat").value = "number";

  if (sampleId === 1) {
    // Đề bài kinh điển số 1: Cho KU = {7, 33}, KR = {3, 33}, P = 4
    document.getElementById("rsaP").value = "3";
    document.getElementById("rsaQ").value = "11";
    document.getElementById("rsaPhi").value = "20";
    document.getElementById("rsaE").value = "7";
    document.getElementById("rsaD").value = "3";
    document.getElementById("rsaN").value = "33";
    document.getElementById("plainInput").value = "4";
    document.getElementById("cipherInput").value = "";
  } else if (sampleId === 2) {
    // Đề bài kinh điển số 2: p=7, q=17, e=5, P=19
    // n = 119, phi = 96, d = 77
    document.getElementById("rsaP").value = "7";
    document.getElementById("rsaQ").value = "17";
    document.getElementById("rsaPhi").value = "96";
    document.getElementById("rsaE").value = "5";
    document.getElementById("rsaD").value = "77";
    document.getElementById("rsaN").value = "119";
    document.getElementById("plainInput").value = "19";
    document.getElementById("cipherInput").value = "";
  } else if (sampleId === 3) {
    // Đề bài cho sẵn KU={17, 3233}, KR={2753, 3233}, P=1234
    document.getElementById("rsaP").value = "61";
    document.getElementById("rsaQ").value = "53";
    document.getElementById("rsaPhi").value = "3120";
    document.getElementById("rsaE").value = "17";
    document.getElementById("rsaD").value = "2753";
    document.getElementById("rsaN").value = "3233";
    document.getElementById("plainInput").value = "1234";
    document.getElementById("cipherInput").value = "";
  }

  const statusBox = document.getElementById("calcStatus");
  statusBox.innerHTML = `💡 Đã nạp dữ liệu mẫu đề thi số ${sampleId}. Các ô $e, d, n, P$ đã được điền sẵn và bạn có thể chỉnh sửa tùy ý.`;
  statusBox.style.display = "block";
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
  document.getElementById("rsaP").value = "";
  document.getElementById("rsaQ").value = "";
  document.getElementById("rsaPhi").value = "";
  document.getElementById("rsaE").value = "7";
  document.getElementById("rsaD").value = "3";
  document.getElementById("rsaN").value = "33";
  document.getElementById("plainInput").value = "4";
  document.getElementById("cipherOutput").value = "";
  document.getElementById("cipherInput").value = "";
  document.getElementById("recoverOutput").value = "";
  document.getElementById("calcStatus").style.display = "none";
  document.getElementById("encryptDetailBox").style.display = "none";
  document.getElementById("decryptDetailBox").style.display = "none";
  hideError();
}
