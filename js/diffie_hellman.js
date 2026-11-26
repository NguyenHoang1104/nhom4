// js/diffie_hellman.js - Thuật toán Trao đổi khóa Diffie-Hellman (DHKE)

// ==========================================
// 1. CÁC HÀM TOÁN HỌC DIFFIE-HELLMAN (BIGINT)
// ==========================================
function gcd(a, b) {
  while (b !== 0n) {
    let t = b;
    b = a % b;
    a = t;
  }
  return a;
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

// Kiểm tra số nguyên tố
function isPrime(num) {
  if (num <= 1n) return false;
  if (num <= 3n) return true;
  if (num % 2n === 0n || num % 3n === 0n) return false;
  for (let i = 5n; i * i <= num; i += 6n) {
    if (num % i === 0n || num % (i + 2n) === 0n) return false;
  }
  return true;
}

// Phân tích thừa số nguyên tố của n
function getPrimeFactors(n) {
  let factors = new Set();
  let d = 2n;
  while (d * d <= n) {
    if (n % d === 0n) {
      factors.add(d);
      while (n % d === 0n) n /= d;
    }
    d += d === 2n ? 1n : 2n;
  }
  if (n > 1n) factors.add(n);
  return Array.from(factors);
}

// Kiểm tra alpha có phải căn nguyên thủy của q hay không
function isPrimitiveRoot(alpha, q) {
  if (alpha <= 1n || alpha >= q) return false;
  let phi = q - 1n;
  let factors = getPrimeFactors(phi);
  for (let p of factors) {
    if (modPow(alpha, phi / p, q) === 1n) {
      return false;
    }
  }
  return true;
}

function showError(msg) {
  const errorBox = document.getElementById("errorBox");
  errorBox.textContent = msg;
  errorBox.style.display = "block";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function hideError() {
  const errorBox = document.getElementById("errorBox");
  errorBox.textContent = "";
  errorBox.style.display = "none";
}

// ==========================================
// 2. BƯỚC 1: KIỂM TRA THAM SỐ TOÀN CỤC q, α
// ==========================================
function verifyPublicParams() {
  hideError();
  const qStr = document.getElementById("dh_q").value.trim();
  const alphaStr = document.getElementById("dh_alpha").value.trim();
  const box = document.getElementById("publicStatusBox");

  if (!qStr || !alphaStr) {
    showError("Vui lòng nhập đầy đủ cả hai tham số q và α!");
    return;
  }

  try {
    const q = BigInt(qStr);
    const alpha = BigInt(alphaStr);

    if (!isPrime(q)) {
      showError(
        `Lỗi: q = ${q} không phải là số nguyên tố! Vui lòng chọn số nguyên tố q.`,
      );
      return;
    }

    if (alpha >= q || alpha <= 1n) {
      showError(
        `Lỗi: α phải thỏa mãn điều kiện 1 < α < q (Hiện tại α = ${alpha}, q = ${q})!`,
      );
      return;
    }

    const isRoot = isPrimitiveRoot(alpha, q);

    if (isRoot) {
      box.innerHTML = `
                ✅ <b>THAM SỐ CÔNG KHAI HỢP LỆ VÀ AN TOÀN:</b><br>
                • q = <code>${q}</code> là một số nguyên tố hợp lệ.<br>
                • α = <code>${alpha}</code> chính xác là một <b>căn nguyên nguyên thủy</b> (primitive root) của modulo q = ${q}.<br>
                • Chu kỳ sinh của α đạt cực đại: ord_q(α) = q - 1 = <code>${q - 1n}</code>.
            `;
    } else {
      box.innerHTML = `
                ⚠️ <b>CẢNH BÁO TOÁN HỌC:</b><br>
                • q = <code>${q}</code> là số nguyên tố, nhưng α = <code>${alpha}</code> <b>chưa phải là căn nguyên nguyên thủy</b> của q (không sinh đủ toàn bộ nhóm Zq*).<br>
                • Trong bài tập lý thuyết, bạn vẫn có thể tiếp tục tính toán, nhưng trong thực tế nên chọn căn nguyên thủy chuẩn.
            `;
    }
    box.style.display = "block";
  } catch (err) {
    showError("Tham số q hoặc α không hợp lệ!");
  }
}

// ==========================================
// 3. BƯỚC 2: TÍNH KHÓA CÔNG KHAI YA, YB
// ==========================================
function calcAlicePublic() {
  hideError();
  const qStr = document.getElementById("dh_q").value.trim();
  const alphaStr = document.getElementById("dh_alpha").value.trim();
  const xaStr = document.getElementById("dh_XA").value.trim();

  if (!qStr || !alphaStr || !xaStr) {
    showError("Vui lòng nhập đủ q, α và khóa bí mật XA của Alice!");
    return;
  }

  try {
    const q = BigInt(qStr);
    const alpha = BigInt(alphaStr);
    const XA = BigInt(xaStr);

    if (XA >= q || XA <= 0n) {
      showError(`Lỗi: Khóa riêng XA (${XA}) phải thỏa mãn 0 < XA < q (${q})!`);
      return;
    }

    const YA = modPow(alpha, XA, q);
    document.getElementById("dh_YA").value = YA.toString();
    document.getElementById("net_YA").innerText = `YA = ${YA}`;
  } catch (err) {
    showError("Lỗi khi tính khóa công khai của Alice!");
  }
}

function calcBobPublic() {
  hideError();
  const qStr = document.getElementById("dh_q").value.trim();
  const alphaStr = document.getElementById("dh_alpha").value.trim();
  const xbStr = document.getElementById("dh_XB").value.trim();

  if (!qStr || !alphaStr || !xbStr) {
    showError("Vui lòng nhập đủ q, α và khóa bí mật XB của Bob!");
    return;
  }

  try {
    const q = BigInt(qStr);
    const alpha = BigInt(alphaStr);
    const XB = BigInt(xbStr);

    if (XB >= q || XB <= 0n) {
      showError(`Lỗi: Khóa riêng XB (${XB}) phải thỏa mãn 0 < XB < q (${q})!`);
      return;
    }

    const YB = modPow(alpha, XB, q);
    document.getElementById("dh_YB").value = YB.toString();
    document.getElementById("net_YB").innerText = `YB = ${YB}`;
  } catch (err) {
    showError("Lỗi khi tính khóa công khai của Bob!");
  }
}

// ==========================================
// 4. BƯỚC 3: TÍNH TOÁN KHÓA CHUNG BÍ MẬT K
// ==========================================
function computeSharedSecret() {
  hideError();
  calcAlicePublic();
  calcBobPublic();

  const q = BigInt(document.getElementById("dh_q").value.trim());
  const XA = BigInt(document.getElementById("dh_XA").value.trim());
  const XB = BigInt(document.getElementById("dh_XB").value.trim());
  const YA = BigInt(document.getElementById("dh_YA").value.trim());
  const YB = BigInt(document.getElementById("dh_YB").value.trim());
  const alpha = BigInt(document.getElementById("dh_alpha").value.trim());
  const box = document.getElementById("sharedKeyStatusBox");

  try {
    // Alice tính: KA = (YB)^XA mod q
    const KA = modPow(YB, XA, q);
    // Bob tính: KB = (YA)^XB mod q
    const KB = modPow(YA, XB, q);

    document.getElementById("dh_KA").value = KA.toString();
    document.getElementById("dh_KB").value = KB.toString();

    const isMatch = KA === KB;

    box.innerHTML = `
            📌 <b>CÁC BƯỚC TÍNH TOÁN KHÓA BÍ MẬT CHUNG CHI TIẾT:</b><br>
            • <b>Phía Alice:</b> Nhận YB = ${YB} từ Bob. Tính:
            &nbsp;&nbsp;&nbsp;&nbsp;<code>KA = (YB)^XA mod q = (${YB}^${XA}) mod ${q} = ${KA}</code><br>
            • <b>Phía Bob:</b> Nhận YA = ${YA} từ Alice. Tính:
            &nbsp;&nbsp;&nbsp;&nbsp;<code>KB = (YA)^XB mod q = (${YA}^${XB}) mod ${q} = ${KB}</code><br>
            <hr style="margin: 8px 0; border: none; border-top: 1px dashed #cbd5e1;">
            ${
              isMatch
                ? `
                <div style="color: #15803d; font-weight: bold; font-size: 14px;">
                    🎉 THÀNH CÔNG: KHÓA BÍ MẬT CHUNG ĐÃ ĐƯỢC THIẾT LẬP! (KA == KB = \${KA})
                </div>
                <span style="font-size: 12px; color: #475569;">
                    Chứng minh toán học: K = α^(XA × XB) mod q = \${alpha}^(${XA} ×${XB}) mod ${q} =${KA}.<br>
                    Kẻ tấn công nghe lén trên đường truyền chỉ biết q=${q}, α=${alpha}, YA=${YA}, YB=${YB} nhưng không thể tính ra K nếu không giải được bài toán logarit rời rạc.
                </span>
            `
                : `
                <div style="color: #b91c1c; font-weight: bold;">
                    ❌ LỖI: Hai khóa không trùng khớp!
                </div>
            `
            }
        `;
    box.style.display = "block";
  } catch (err) {
    showError("Lỗi trong quá trình tính toán khóa bí mật chung!");
  }
}

// ==========================================
// 5. BƯỚC 4: MÃ HÓA / GIẢI MÃ BẰNG KHÓA K
// ==========================================
function encryptWithSharedKey() {
  hideError();
  const kStr = document.getElementById("dh_KA").value.trim();
  const msg = document.getElementById("app_msg").value.trim();

  if (!kStr) {
    showError("Vui lòng thực hiện tính Khóa chung K ở Bước 3 trước!");
    return;
  }
  if (!msg) {
    showError("Vui lòng nhập thông điệp cần mã hóa!");
    return;
  }

  const K = BigInt(kStr);
  const keyByte = Number(K % 256n);
  const bytes = new TextEncoder().encode(msg);
  const encBytes = Array.from(bytes).map((b) => b ^ keyByte);

  const hexCipher = encBytes
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
  document.getElementById("app_cipher").value = hexCipher;
}

function decryptWithSharedKey() {
  hideError();
  const kStr = document.getElementById("dh_KB").value.trim();
  const hexCipher = document.getElementById("app_cipher").value.trim();

  if (!kStr || !hexCipher) {
    showError("Chưa có khóa K hoặc chưa có bản mã để giải mã!");
    return;
  }

  const K = BigInt(kStr);
  const keyByte = Number(K % 256n);

  let decBytes = [];
  for (let i = 0; i < hexCipher.length; i += 2) {
    let b = parseInt(hexCipher.substr(i, 2), 16);
    decBytes.push(b ^ keyByte);
  }

  const recoveredText = new TextDecoder().decode(new Uint8Array(decBytes));
  document.getElementById("app_recovered").value = recoveredText;
}

// ==========================================
// 6. NẠP ĐỀ THI MẪU NHANH
// ==========================================
function loadSample(id) {
  hideError();
  if (id === 1) {
    document.getElementById("dh_q").value = "353";
    document.getElementById("dh_alpha").value = "3";
    document.getElementById("dh_XA").value = "97";
    document.getElementById("dh_XB").value = "233";
  } else if (id === 2) {
    document.getElementById("dh_q").value = "11";
    document.getElementById("dh_alpha").value = "2";
    document.getElementById("dh_XA").value = "8";
    document.getElementById("dh_XB").value = "4";
  } else if (id === 3) {
    document.getElementById("dh_q").value = "23";
    document.getElementById("dh_alpha").value = "5";
    document.getElementById("dh_XA").value = "6";
    document.getElementById("dh_XB").value = "15";
  }
  verifyPublicParams();
  computeSharedSecret();
  encryptWithSharedKey();
  decryptWithSharedKey();
}

window.addEventListener("DOMContentLoaded", () => {
  loadSample(1);
});
