// api.js
// Handles AJAX and SocketIO requests to backend

const API_BASE = 'http://192.168.0.20:5000'; // Adjust if needed

function apiGet(path) {
    return fetch(API_BASE + path).then(res => res.json());
}

function apiPost(path, data) {
    return fetch(API_BASE + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }).then(res => res.json());
}

// SocketIO setup (if needed)
// let socket = io(API_BASE);
// socket.on('get_info', (data) => { /* handle info */ });
