const readline = require("readline");

// =======================
// FUNGSI DASAR
// =======================

// XOR
function xor(a, b) {
    let hasil = "";
    for (let i = 0; i < a.length; i++) {
        // Menggunakan modulo jika panjang b lebih pendek dari a (meskipun di CBC ini harusnya sama)
        hasil += String.fromCharCode(a.charCodeAt(i) ^ b.charCodeAt(i % b.length));
    }
    return hasil;
}

// Substitusi (Caesar Cipher sederhana +3)
function substitusi(teks) {
    let hasil = "";
    for (let i = 0; i < teks.length; i++) {
        hasil += String.fromCharCode((teks.charCodeAt(i) + 3) % 65536);
    }
    return hasil;
}

// Desubstitusi (-3)
function desubstitusi(teks) {
    let hasil = "";
    for (let i = 0; i < teks.length; i++) {
        hasil += String.fromCharCode((teks.charCodeAt(i) - 3 + 65536) % 65536);
    }
    return hasil;
}

// Bagi blok
function bagiBlok(teks, ukuran) {
    let blok = [];
    for (let i = 0; i < teks.length; i += ukuran) {
        let bagian = teks.substring(i, i + ukuran);
        while (bagian.length < ukuran) {
            bagian += " "; // Padding spasi
        }
        blok.push(bagian);
    }
    return blok;
}

// Konversi ke Hex agar mudah dibaca di terminal
function toHex(str) {
    let hex = "";
    for (let i = 0; i < str.length; i++) {
        hex += str.charCodeAt(i).toString(16).padStart(4, "0");
    }
    return hex;
}

// Konversi dari Hex
function fromHex(hex) {
    let str = "";
    for (let i = 0; i < hex.length; i += 4) {
        str += String.fromCharCode(parseInt(hex.substring(i, i + 4), 16));
    }
    return str;
}

// =======================
// ENKRIPSI CBC
// =======================
function encryptCBC(plaintext, key) {
    let blok = bagiBlok(plaintext, 8);
    let hasil = [];
    let iv = "12345678"; // Initialization Vector
    let prev = iv;

    for (let i = 0; i < blok.length; i++) {
        let x = xor(blok[i], prev);
        let s = substitusi(x);
        let k = xor(s, key);

        hasil.push(k);
        prev = k;
    }

    return toHex(hasil.join(""));
}

// =======================
// DEKRIPSI CBC
// =======================
function decryptCBC(hexCiphertext, key) {
    let ciphertext = fromHex(hexCiphertext);
    let blok = bagiBlok(ciphertext, 8);
    let hasil = [];
    let iv = "12345678";
    let prev = iv;

    for (let i = 0; i < blok.length; i++) {
        let x = xor(blok[i], key);
        let s = desubstitusi(x);
        let p = xor(s, prev);

        hasil.push(p);
        prev = blok[i];
    }

    return hasil.join("").trim(); // Trim untuk menghapus padding spasi
}

// =======================
// TERMINAL INTERFACE
// =======================

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

console.log("=== Program Kriptografi CBC Sederhana ===");

rl.question("Pilih mode (1 = Enkripsi, 2 = Dekripsi): ", (mode) => {
    if (mode !== "1" && mode !== "2") {
        console.log("Mode tidak valid!");
        rl.close();
        return;
    }

    rl.question(mode === "1" ? "Masukkan teks: " : "Masukkan Hex Ciphertext: ", (teks) => {
        rl.question("Masukkan key (8 karakter): ", (key) => {

            if (key.length < 8) {
                console.log("Key harus minimal 8 karakter!");
                rl.close();
                return;
            }

            key = key.substring(0, 8); // Gunakan 8 karakter pertama

            try {
                if (mode == "1") {
                    let hasil = encryptCBC(teks, key);
                    console.log("\nHasil Enkripsi (Hex):");
                    console.log(hasil);
                } else {
                    let hasil = decryptCBC(teks, key);
                    console.log("\nHasil Dekripsi:");
                    console.log(hasil);
                }
            } catch (err) {
                console.log("Terjadi kesalahan: " + err.message);
            }

            rl.close();
        });
    });
});