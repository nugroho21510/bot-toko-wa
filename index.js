const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const express = require('express');

// --- PENGATURAN AGAR BOT TETAP BANGUN (ANTI-SLEEP) ---
const app = express();
const port = process.env.PORT || 3000;
app.get('/', (req, res) => res.send('Bot WhatsApp Toko sedang berjalan!'));
app.listen(port, () => console.log(`Server web berjalan di port ${port}`));
// -----------------------------------------------------

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        // Pengaturan wajib untuk hosting gratisan agar tidak error/crash
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--no-first-run',
            '--no-zygote',
            '--single-process',
            '--disable-gpu'
        ]
    }
});

const nomorOwner = '081226812689@c.us'; // GANTI DENGAN NOMORMU

client.on('qr', (qr) => {
    qrcode.generate(qr, { small: true });
    console.log('Scan QR Code di atas menggunakan WhatsApp-mu!');
});

client.on('ready', () => {
    console.log('Bot Toko sudah siap dan berjalan!');
});

client.on('message', async msg => {
    const chat = await msg.getChat();

    if (chat.isGroup) {
        const pengirim = msg.author || msg.from;
        const isOwner = pengirim === nomorOwner;
        
        // FITUR BUKA / TUTUP TOKO
        if (msg.body === '!close') {
            if (isOwner) {
                await chat.setMessagesAdminsOnly(true);
                msg.reply('🔒 *Toko Tutup*\nMohon maaf, toko sedang tutup. Anggota grup tidak dapat mengirim pesan untuk sementara.');
            }
        } 
        else if (msg.body === '!open') {
            if (isOwner) {
                await chat.setMessagesAdminsOnly(false);
                msg.reply('🔓 *Toko Buka*\nToko sudah dibuka! Silakan kirim pesan untuk memesan.');
            }
        }

        // FITUR LIST PRODUK
        else if (msg.body === '!list') {
            msg.reply('*Daftar Produk:*\n1. Kaos\n2. Jaket\n\nKetik *!detail <nama_produk>*');
        }

        // FITUR DETAIL PRODUK
        else if (msg.body.startsWith('!detail ')) {
            const produk = msg.body.split(' ')[1].toLowerCase();
            if (produk === 'kaos') msg.reply('*Kaos*\n- Harga: Rp 50.000');
            else if (produk === 'jaket') msg.reply('*Jaket*\n- Harga: Rp 150.000');
            else msg.reply('❌ Produk tidak ditemukan.');
        }
    }
});

client.initialize();