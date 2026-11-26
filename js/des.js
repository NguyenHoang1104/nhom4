// js/des.js - Chuẩn hóa theo Slide bài giảng DES (UNETI)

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
    document.getElementById("inputText").value = evt.target.result.trim();
    hideError();
  };
  reader.readAsText(file);
});

// ==========================================
// 2. CÁC BẢNG HOÁN VỊ VÀ S-BOX CHUẨN DES (NIST)
// ==========================================
const IP = [
  58, 50, 42, 34, 26, 18, 10, 2, 60, 52, 44, 36, 28, 20, 12, 4, 62, 54, 46, 38,
  30, 22, 14, 6, 64, 56, 48, 40, 32, 24, 16, 8, 57, 49, 41, 33, 25, 17, 9, 1,
  59, 51, 43, 35, 27, 19, 11, 3, 61, 53, 45, 37, 29, 21, 13, 5, 63, 55, 47, 39,
  31, 23, 15, 7,
];

const IP_INV = [
  40, 8, 48, 16, 56, 24, 64, 32, 39, 7, 47, 15, 55, 23, 63, 31, 38, 6, 46, 14,
  54, 22, 62, 30, 37, 5, 45, 13, 53, 21, 61, 29, 36, 4, 44, 12, 52, 20, 60, 28,
  35, 3, 43, 11, 51, 19, 59, 27, 34, 2, 42, 10, 50, 18, 58, 26, 33, 1, 41, 9,
  49, 17, 57, 25,
];

const PC1 = [
  57, 49, 41, 33, 25, 17, 9, 1, 58, 50, 42, 34, 26, 18, 10, 2, 59, 51, 43, 35,
  27, 19, 11, 3, 60, 52, 44, 36, 63, 55, 47, 39, 31, 23, 15, 7, 62, 54, 46, 38,
  30, 22, 14, 6, 61, 53, 45, 37, 29, 21, 13, 5, 28, 20, 12, 4,
];

const PC2 = [
  14, 17, 11, 24, 1, 5, 3, 28, 15, 6, 21, 10, 23, 19, 12, 4, 26, 8, 16, 7, 27,
  20, 13, 2, 41, 52, 31, 37, 47, 55, 30, 40, 51, 45, 33, 48, 44, 49, 39, 56, 34,
  53, 46, 42, 50, 36, 29, 32,
];

const SHIFTS = [1, 1, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 1];

const E_TABLE = [
  32, 1, 2, 3, 4, 5, 4, 5, 6, 7, 8, 9, 8, 9, 10, 11, 12, 13, 12, 13, 14, 15, 16,
  17, 16, 17, 18, 19, 20, 21, 20, 21, 22, 23, 24, 25, 24, 25, 26, 27, 28, 29,
  28, 29, 30, 31, 32, 1,
];

const P_TABLE = [
  16, 7, 20, 21, 29, 12, 28, 17, 1, 15, 23, 26, 5, 18, 31, 10, 2, 8, 24, 14, 32,
  27, 3, 9, 19, 13, 30, 6, 22, 11, 4, 25,
];

const S_BOXES = [
  [
    [14, 4, 13, 1, 2, 15, 11, 8, 3, 10, 6, 12, 5, 9, 0, 7],
    [0, 15, 7, 4, 14, 2, 13, 1, 10, 6, 12, 11, 9, 5, 3, 8],
    [4, 1, 14, 8, 13, 6, 2, 11, 15, 12, 9, 7, 3, 10, 5, 0],
    [15, 12, 8, 2, 4, 9, 1, 7, 5, 11, 3, 14, 10, 0, 6, 13],
  ],
  [
    [15, 1, 8, 14, 6, 11, 3, 4, 9, 7, 2, 13, 12, 0, 5, 10],
    [3, 13, 4, 7, 15, 2, 8, 14, 12, 0, 1, 10, 6, 9, 11, 5],
    [0, 14, 7, 11, 10, 4, 13, 1, 5, 8, 12, 6, 9, 3, 2, 15],
    [13, 8, 10, 1, 3, 15, 4, 2, 11, 6, 7, 12, 0, 5, 14, 9],
  ],
  [
    [10, 0, 9, 14, 6, 3, 15, 5, 1, 13, 12, 7, 11, 4, 2, 8],
    [13, 7, 0, 9, 3, 4, 6, 10, 2, 8, 5, 14, 12, 11, 15, 1],
    [13, 6, 4, 9, 8, 15, 3, 0, 11, 1, 2, 12, 5, 10, 14, 7],
    [1, 10, 13, 0, 6, 9, 8, 7, 4, 15, 14, 3, 11, 5, 2, 12],
  ],
  [
    [7, 13, 14, 3, 0, 6, 9, 10, 1, 2, 8, 5, 11, 12, 4, 15],
    [13, 8, 11, 5, 6, 15, 0, 3, 4, 7, 2, 12, 1, 10, 14, 9],
    [10, 6, 9, 0, 12, 11, 7, 13, 15, 1, 3, 14, 5, 2, 8, 4],
    [3, 15, 0, 6, 10, 1, 13, 8, 9, 4, 5, 11, 12, 7, 2, 14],
  ],
  [
    [2, 12, 4, 1, 7, 10, 11, 6, 8, 5, 3, 15, 13, 0, 14, 9],
    [14, 11, 2, 12, 4, 7, 13, 1, 5, 0, 15, 10, 3, 9, 8, 6],
    [4, 2, 1, 11, 10, 13, 7, 8, 15, 9, 12, 5, 6, 3, 0, 14],
    [11, 8, 12, 7, 1, 14, 2, 13, 6, 15, 0, 9, 10, 4, 5, 3],
  ],
  [
    [12, 1, 10, 15, 9, 2, 6, 8, 0, 13, 3, 4, 14, 7, 5, 11],
    [10, 15, 4, 2, 7, 12, 9, 5, 6, 1, 13, 14, 0, 11, 3, 8],
    [9, 14, 15, 5, 2, 8, 12, 3, 7, 0, 4, 10, 1, 13, 11, 6],
    [4, 3, 2, 12, 9, 5, 15, 10, 11, 14, 1, 7, 6, 0, 8, 13],
  ],
  [
    [4, 11, 2, 14, 15, 0, 8, 13, 3, 12, 9, 7, 5, 10, 6, 1],
    [13, 0, 11, 7, 4, 9, 1, 10, 14, 3, 5, 12, 2, 15, 8, 6],
    [1, 4, 11, 13, 12, 3, 7, 14, 10, 15, 6, 8, 0, 5, 9, 2],
    [6, 11, 13, 8, 1, 4, 10, 7, 9, 5, 0, 15, 14, 2, 3, 12],
  ],
  [
    [13, 2, 8, 4, 6, 15, 11, 1, 10, 9, 3, 14, 5, 0, 12, 7],
    [1, 15, 13, 8, 10, 3, 7, 4, 12, 5, 6, 11, 0, 14, 9, 2],
    [7, 11, 4, 1, 9, 12, 14, 2, 0, 6, 10, 13, 15, 3, 5, 8],
    [2, 1, 14, 7, 4, 10, 8, 13, 15, 12, 9, 0, 3, 5, 6, 11],
  ],
];

// ==========================================
// 3. CÁC HÀM XỬ LÝ NHỊ PHÂN VÀ HEXADECIMAL
// ==========================================

function hexToBits(hexStr) {
  let clean = hexStr.replace(/[^0-9A-Fa-f]/g, "").toUpperCase();
  let bits = [];
  for (let char of clean) {
    let val = parseInt(char, 16);
    for (let j = 3; j >= 0; j--) {
      bits.push((val >> j) & 1);
    }
  }
  return bits;
}

function bitsToHex(bits) {
  let hex = "";
  for (let i = 0; i < bits.length; i += 4) {
    let val =
      (bits[i] << 3) | (bits[i + 1] << 2) | (bits[i + 2] << 1) | bits[i + 3];
    hex += val.toString(16).toUpperCase();
  }
  return hex;
}

function formatBitString(bits, groupSize = 4) {
  let str = bits.join("");
  let parts = [];
  for (let i = 0; i < str.length; i += groupSize) {
    parts.push(str.slice(i, i + groupSize));
  }
  return parts.join(" ");
}

function permute(bits, table) {
  let out = [];
  for (let i = 0; i < table.length; i++) {
    out.push(bits[table[i] - 1]);
  }
  return out;
}

function leftShift(bits, n) {
  return bits.slice(n).concat(bits.slice(0, n));
}

function xorBits(a, b) {
  let out = [];
  for (let i = 0; i < a.length; i++) {
    out.push(a[i] ^ b[i]);
  }
  return out;
}

// Chuyển chuỗi ASCII sang bits
function asciiToBits(str) {
  let bytes = new TextEncoder().encode(str);
  let bits = [];
  for (let b of bytes) {
    for (let j = 7; j >= 0; j--) {
      bits.push((b >> j) & 1);
    }
  }
  return bits;
}

function bitsToAscii(bits) {
  let bytes = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) {
      b = (b << 1) | bits[i + j];
    }
    bytes.push(b);
  }
  return new TextDecoder().decode(new Uint8Array(bytes));
}

// ==========================================
// 4. SINH 16 KHÓA CON (KEY SCHEDULE)
// ==========================================

function generateAllSubkeys(keyBits) {
  let permutedKey = permute(keyBits, PC1); // 56 bit
  let c = permutedKey.slice(0, 28);
  let d = permutedKey.slice(28, 56);

  let keySteps = [];
  let subkeys = [];

  for (let round = 0; round < 16; round++) {
    c = leftShift(c, SHIFTS[round]);
    d = leftShift(d, SHIFTS[round]);
    let cd = c.concat(d);
    let k_i = permute(cd, PC2); // 48 bit
    subkeys.push(k_i);

    keySteps.push({
      round: round + 1,
      shift: SHIFTS[round],
      c: c.slice(),
      d: d.slice(),
      subkey: k_i.slice(),
    });
  }

  return {
    c0: permutedKey.slice(0, 28),
    d0: permutedKey.slice(28, 56),
    keySteps,
    subkeys,
  };
}

// ==========================================
// 5. HÀM FEISTEL & XỬ LÝ 1 KHỐI 64-BIT (CHI TIẾT)
// ==========================================

function runDESBlock(blockBits, subkeys, isEncrypt) {
  // Bước 2: Hoán vị khởi đầu IP
  let ipBits = permute(blockBits, IP);
  let l = ipBits.slice(0, 32);
  let r = ipBits.slice(32, 64);

  let roundLog = [];
  let keys = isEncrypt ? subkeys : [...subkeys].reverse();

  for (let round = 0; round < 16; round++) {
    let currentKey = keys[round];
    let keyIndex = isEncrypt ? round + 1 : 16 - round;

    // 1. Mở rộng E: 32 -> 48 bit
    let e_r = permute(r, E_TABLE);

    // 2. XOR với khóa con Ki: 48 bit
    let xorRes = xorBits(e_r, currentKey);

    // 3. Qua 8 hộp S-Box
    let sOut = [];
    for (let s = 0; s < 8; s++) {
      let b = xorRes.slice(s * 6, (s + 1) * 6);
      let row = (b[0] << 1) | b[5];
      let col = (b[1] << 3) | (b[2] << 2) | (b[3] << 1) | b[4];
      let val = S_BOXES[s][row][col];
      for (let j = 3; j >= 0; j--) {
        sOut.push((val >> j) & 1);
      }
    }

    // 4. Hoán vị P: 32 bit
    let f_result = permute(sOut, P_TABLE);

    // 5. Tính L_i = R_{i-1}, R_i = L_{i-1} XOR f
    let nextL = r.slice();
    let nextR = xorBits(l, f_result);

    roundLog.push({
      round: round + 1,
      keyLabel: `K${keyIndex}`,
      l_prev: l.slice(),
      r_prev: r.slice(),
      e_r: e_r.slice(),
      currentKey: currentKey.slice(),
      xorRes: xorRes.slice(),
      sOut: sOut.slice(),
      f_result: f_result.slice(),
      l_next: nextL.slice(),
      r_next: nextR.slice(),
    });

    l = nextL;
    r = nextR;
  }

  // Bước 4: Đổi chỗ R16 L16 (32 bit + 32 bit = 64 bit)
  let preOutput = r.concat(l);

  // Bước 5: Hoán vị kết thúc IP^-1
  let finalBits = permute(preOutput, IP_INV);

  return {
    ipBits,
    l0: ipBits.slice(0, 32),
    r0: ipBits.slice(32, 64),
    roundLog,
    r16: r,
    l16: l,
    preOutput,
    finalBits,
  };
}

// ==========================================
// 6. ĐIỀU PHỐI VÀ TRỰC QUAN HÓA THEO SLIDE
// ==========================================

function processDES(isEncrypt) {
  hideError();
  const debugBox = document.getElementById("debugBox");
  debugBox.style.display = "none";

  const inputType = document.getElementById("inputType").value; // 'hex' hoặc 'text'
  const inputText = document.getElementById("inputText").value.trim();
  const keyInput = document.getElementById("keyInput").value.trim();

  if (!inputText) {
    showError("Lỗi: Bản tin đầu vào không được để trống!");
    return;
  }

  if (!keyInput) {
    showError("Lỗi: Khóa K không được để trống!");
    return;
  }

  // Kiểm tra và chuẩn bị khóa K (64 bit)
  let keyBits;
  if (inputType === "hex") {
    let cleanKey = keyInput.replace(/[^0-9A-Fa-f]/g, "");
    if (cleanKey.length !== 16) {
      showError(
        `Lỗi Khóa K: Khóa K dạng Hexadecimal bắt buộc có đúng 16 ký tự Hex (64 bit)! Khóa bạn nhập hiện có ${cleanKey.length} ký tự.`,
      );
      return;
    }
    keyBits = hexToBits(cleanKey);
  } else {
    // Text mode: Khóa ASCII 8 ký tự
    let cleanKey = keyInput;
    if (cleanKey.length < 8) {
      showError(`Lỗi Khóa K: Khóa văn bản phải có ít nhất 8 ký tự ASCII!`);
      return;
    }
    keyBits = asciiToBits(cleanKey.slice(0, 8));
  }

  // Sinh 16 khóa con
  const keyData = generateAllSubkeys(keyBits);

  // Xử lý bản tin M
  if (inputType === "hex") {
    let cleanText = inputText.replace(/[^0-9A-Fa-f]/g, "");
    if (cleanText.length !== 16) {
      showError(
        `Lỗi bản tin M: Theo slide bài giảng, bản tin M dạng Hex phải có đúng 16 ký tự Hex (64 bit)! Bản tin hiện có ${cleanText.length} ký tự.`,
      );
      return;
    }

    let mBits = hexToBits(cleanText);
    let execResult = runDESBlock(mBits, keyData.subkeys, isEncrypt);
    let finalHex = bitsToHex(execResult.finalBits);

    document.getElementById("outputText").value = finalHex;

    // Hiển thị chi tiết từng bước bám sát PowerPoint
    renderSlideDebugView(cleanText, keyInput, keyData, execResult, isEncrypt);
  } else {
    // Chế độ văn bản (Text ECB + PKCS#7)
    let textBytes = new TextEncoder().encode(inputText);
    let blocks = [];

    if (isEncrypt) {
      let pad = 8 - (textBytes.length % 8);
      let paddedBytes = new Uint8Array(textBytes.length + pad);
      paddedBytes.set(textBytes);
      for (let i = textBytes.length; i < paddedBytes.length; i++)
        paddedBytes[i] = pad;

      let allOutputBits = [];
      let lastBlockResult = null;

      for (let i = 0; i < paddedBytes.length; i += 8) {
        let blkBits = [];
        for (let j = 0; j < 8; j++) {
          let b = paddedBytes[i + j];
          for (let k = 7; k >= 0; k--) blkBits.push((b >> k) & 1);
        }
        lastBlockResult = runDESBlock(blkBits, keyData.subkeys, true);
        allOutputBits.push(...lastBlockResult.finalBits);
      }

      let finalHex = bitsToHex(allOutputBits);
      document.getElementById("outputText").value = finalHex;
      renderSlideDebugView(
        bitsToHex(allOutputBits.slice(0, 64)),
        keyInput,
        keyData,
        lastBlockResult,
        true,
      );
    } else {
      let cleanHex = inputText.replace(/[^0-9A-Fa-f]/g, "");
      if (cleanHex.length % 16 !== 0) {
        showError(
          "Lỗi giải mã: Bản mã Hex phải có độ dài là bội số của 16 ký tự!",
        );
        return;
      }
      let allDecBits = [];
      for (let i = 0; i < cleanHex.length; i += 16) {
        let blkBits = hexToBits(cleanHex.slice(i, i + 16));
        let res = runDESBlock(blkBits, keyData.subkeys, false);
        allDecBits.push(...res.finalBits);
      }
      let decBytes = [];
      for (let i = 0; i < allDecBits.length; i += 8) {
        let b = 0;
        for (let j = 0; j < 8; j++) b = (b << 1) | allDecBits[i + j];
        decBytes.push(b);
      }
      let pad = decBytes[decBytes.length - 1];
      if (pad >= 1 && pad <= 8)
        decBytes = decBytes.slice(0, decBytes.length - pad);

      let recoveredText = new TextDecoder().decode(new Uint8Array(decBytes));
      document.getElementById("outputText").value = recoveredText;
      debugBox.innerHTML = `🔓 <b>Giải mã thành công:</b> Bản rõ khôi phục: <code>${recoveredText}</code>`;
      debugBox.style.display = "block";
    }
  }
}

// 7. Hiển thị bảng chi tiết các bước (Khớp 100% Slide PowerPoint)
function renderSlideDebugView(mHex, kHex, keyData, exec, isEncrypt) {
  const debugBox = document.getElementById("debugBox");
  const firstRound = exec.roundLog[0];
  const lastRound = exec.roundLog[15];

  let html = `
        <div style="line-height: 1.8;">
            <div style="font-size: 15px; font-weight: bold; color: #1e3a8a; margin-bottom: 8px;">
                📋 CHI TIẾT TỪNG BƯỚC THỰC HIỆN THUẬT TOÁN DES (THEO SLIDE BÀI GIẢNG):
            </div>

            <!-- BƯỚC 1 -->
            <div style="background:#fff; border:1px solid #bfdbfe; border-radius:8px; padding:12px; margin-bottom:12px;">
                <b style="color:#2563eb;">Bước 1: Sinh 16 khóa con từ khóa K (PC-1, Dịch trái, PC-2)</b><br>
                • <b>Khóa K (64b):</b> <code>${kHex.toUpperCase()}</code><br>
                • <b>C₀ (28b):</b> <code>${formatBitString(keyData.c0)}</code> | <b>D₀ (28b):</b> <code>${formatBitString(keyData.d0)}</code><br>
                • <b>Khóa K₁ (48b):</b> <code>${formatBitString(keyData.keySteps[0].subkey, 6)}</code><br>
                • <b>Khóa K₁₆ (48b):</b> <code>${formatBitString(keyData.keySteps[15].subkey, 6)}</code>
            </div>

            <!-- BƯỚC 2 -->
            <div style="background:#fff; border:1px solid #bfdbfe; border-radius:8px; padding:12px; margin-bottom:12px;">
                <b style="color:#2563eb;">Bước 2: Hoán vị khởi đầu (IP) trên bản tin M = ${mHex.toUpperCase()}</b><br>
                • <b>L₀ (32b):</b> <code>${formatBitString(exec.l0)}</code><br>
                • <b>R₀ (32b):</b> <code>${formatBitString(exec.r0)}</code>
            </div>

            <!-- BƯỚC 3: CHI TIẾT VÒNG 1 (MINH HỌA SLIDE 6-11) -->
            <div style="background:#fff; border:1px solid #bfdbfe; border-radius:8px; padding:12px; margin-bottom:12px;">
                <b style="color:#2563eb;">Bước 3: Chi tiết vòng 1 (Feistel Round 1)</b><br>
                • <b>E(R₀) (48b):</b> <code>${formatBitString(firstRound.e_r, 6)}</code><br>
                • <b>K₁ ⊕ E(R₀) (B₁...B₈):</b> <code>${formatBitString(firstRound.xorRes, 6)}</code><br>
                • <b>Đầu ra 8 S-Boxes:</b> <code>${formatBitString(firstRound.sOut, 4)}</code><br>
                • <b>f(R₀, K₁) sau hoán vị P:</b> <code>${formatBitString(firstRound.f_result, 4)}</code><br>
                • <b>L₁ = R₀:</b> <code>${formatBitString(firstRound.l_next, 4)}</code><br>
                • <b>R₁ = L₀ ⊕ f(R₀, K₁):</b> <code>${formatBitString(firstRound.r_next, 4)}</code>
            </div>

            <!-- BƯỚC 4 & 5 -->
            <div style="background:#fff; border:1px solid #bfdbfe; border-radius:8px; padding:12px; margin-bottom:12px;">
                <b style="color:#2563eb;">Bước 4 & 5: Đổi chỗ R₁₆L₁₆ và Hoán vị kết thúc (IP⁻¹)</b><br>
                • <b>R₁₆L₁₆ (64b):</b> <code>${formatBitString(exec.preOutput, 4)}</code><br>
                • <b>Bản mã C = IP⁻¹(R₁₆L₁₆):</b> <code style="font-size:15px; color:#b91c1c; font-weight:bold;">${bitsToHex(exec.finalBits)}</code>
            </div>

            <!-- BẢNG TỔNG HỢP 16 VÒNG (GIỐNG SLIDE 12-19) -->
            <details style="margin-top:10px; cursor:pointer;">
                <summary style="font-weight:bold; color:#1d4ed8;">📊 Xem bảng kết quả đầy đủ 16 vòng (Slide Bảng 3.21 / Excel)</summary>
                <div style="overflow-x:auto; margin-top:8px;">
                    <table style="width:100%; border-collapse:collapse; font-size:11px; text-align:center; font-family:'JetBrains Mono',monospace;">
                        <tr style="background:#eff6ff; color:#1e40af;">
                            <th style="border:1px solid #cbd5e1; padding:6px;">Vòng i</th>
                            <th style="border:1px solid #cbd5e1; padding:6px;">Khóa</th>
                            <th style="border:1px solid #cbd5e1; padding:6px;">L_i (Hex)</th>
                            <th style="border:1px solid #cbd5e1; padding:6px;">R_i (Hex)</th>
                            <th style="border:1px solid #cbd5e1; padding:6px;">f(R_{i-1}, K_i) (Hex)</th>
                        </tr>
                        ${exec.roundLog
                          .map(
                            (r) => `
                            <tr>
                                <td style="border:1px solid #cbd5e1; padding:5px;"><b>${r.round}</b></td>
                                <td style="border:1px solid #cbd5e1; padding:5px;">${r.keyLabel}</td>
                                <td style="border:1px solid #cbd5e1; padding:5px;">${bitsToHex(r.l_next)}</td>
                                <td style="border:1px solid #cbd5e1; padding:5px;">${bitsToHex(r.r_next)}</td>
                                <td style="border:1px solid #cbd5e1; padding:5px;">${bitsToHex(r.f_result)}</td>
                            </tr>
                        `,
                          )
                          .join("")}
                    </table>
                </div>
            </details>
        </div>
    `;

  debugBox.innerHTML = html;
  debugBox.style.display = "block";
}

// 8. Nạp dữ liệu mẫu nhanh từ Slide bài giảng
function loadSlideExample(exampleNum) {
  if (exampleNum === 1) {
    // Slide 2: M = 0123456789ABCDEF, K = 133457799BBCDFF1
    document.getElementById("inputType").value = "hex";
    document.getElementById("inputText").value = "0123456789ABCDEF";
    document.getElementById("keyInput").value = "133457799BBCDFF1";
    updateInputPlaceholder();
  } else if (exampleNum === 2) {
    // Slide 21: M = A1B2C3D4E5F60978, K = 10012334455EFA67
    document.getElementById("inputType").value = "hex";
    document.getElementById("inputText").value = "A1B2C3D4E5F60978";
    document.getElementById("keyInput").value = "10012334455EFA67";
    updateInputPlaceholder();
  }
  hideError();
}

function updateInputPlaceholder() {
  const type = document.getElementById("inputType").value;
  const inputTextArea = document.getElementById("inputText");
  const keyInput = document.getElementById("keyInput");

  if (type === "hex") {
    inputTextArea.placeholder =
      "Nhập 16 ký tự Hex (Ví dụ: 0123456789ABCDEF)...";
    keyInput.placeholder = "Nhập 16 ký tự Hex (Ví dụ: 133457799BBCDFF1)...";
  } else {
    inputTextArea.placeholder = "Nhập văn bản cần mã hóa/giải mã...";
    keyInput.placeholder = "Nhập khóa đúng 8 ký tự ASCII (Ví dụ: SECURITY)...";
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
  document.getElementById("debugBox").style.display = "none";
  hideError();
}
