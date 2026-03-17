const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);

// SETUP CORS: Ini bagian terpenting agar Cloudflare tidak diblokir
const io = new Server(server, {
    cors: {
        origin: "*", // Tanda bintang (*) berarti mengizinkan akses dari domain manapun
        methods: ["GET", "POST"]
    }
});

io.on('connection', (socket) => {
    console.log(`Pengguna terhubung dengan ID Socket: ${socket.id}`);

    // 1. Menangani saat user memasukkan username dan masuk ke chat
    socket.on('user_join', (username) => {
        socket.username = username; // Simpan nama di sesi server
        
        // Beri tahu semua orang KECUALI yang baru masuk
        socket.broadcast.emit('system_message', `🟢 ${username} telah bergabung ke dalam obrolan.`);
        console.log(`${username} bergabung.`);
    });

    // 2. Menangani saat user mengirim pesan teks
    socket.on('chat_message', (data) => {
        // Broadcast pesan ke SEMUA ORANG KECUALI si pengirim
        socket.broadcast.emit('chat_message', {
            username: socket.username, // Gunakan nama dari sesi server agar aman
            text: data.text
        });
    });

    // 3. Menangani saat user menutup tab browser / terputus
    socket.on('disconnect', () => {
        if (socket.username) {
            // Beri tahu semua orang yang masih ada di room
            io.emit('system_message', `🔴 ${socket.username} telah meninggalkan obrolan.`);
            console.log(`${socket.username} keluar.`);
        }
    });
});

// Menjalankan server di port yang disediakan oleh hosting (seperti Render) atau 3000
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`🚀 Server Backend berjalan di port ${PORT}`);
});