const http = require('http');
const { WebSocketServer, WebSocket } = require('ws'); 

const PORT = process.env.PORT || 3000;

// Servidor HTTP básico
const server = http.createServer((req, res) => {
    if (req.url === '/simular-dormir') {
        res.writeHead(200, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' });
        res.end('Servidor apagándose...');
        console.log('Cerrando el servidor voluntariamente para pruebas...');
        wss.close(() => { process.exit(0); });
        return;
    }
    res.writeHead(200, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' });
    res.end('Servidor WebSocket activo');
});

// Control de Estado del Juego
let host = null;
const clients = [];

const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
    // 1. Registrar y agregar el nuevo cliente
    const conn = add(ws);

    // 2. Manejo de Mensajes (Lógica de Reenvío)
    ws.on('message', (message) => {
        const msgText = message.toString();
        send(conn, msgText);
    });

    // 3. Manejo de Desconexiones (Host Migration)
    ws.on('close', () => {
        const index = clients.findIndex((item) => item.id === conn.id);
        if (index === -1) return;
        
        clients.splice(index, 1);
        console.log(`Cliente ${conn.id} desconectado`);

        if (clients.length === 0) {
            host = null;
            console.log("No quedan clientes. Servidor vacío.");
            return;
        }

        // Si el que se desconectó era el Host, asignamos uno nuevo (Host Migration)
        if (host && host.id === conn.id) {
            host = clients[0]; 
            sendJSON(host, { type: "hostChange", data: {host: true} });
            console.log(`Host Migration activa: El nuevo host es el Cliente ${host.id}`);
        } else {
            // Si se fue un cliente normal, notificamos al host actual (si existe)
            if (host && host.ws.readyState === WebSocket.OPEN) {
                sendJSON(host, { type: "player_left", id: conn.id });
            }
        }
        console.log("Host actual:", host?.id);
    });

    // 4. Configuración inicial del cliente recién conectado
    sendJSON(conn, { first: true, id: conn.id, host: host?.id === conn.id });
    console.log(`Cliente conectado con la ID: ${conn.id}. ¿Es Host?: ${host?.id === conn.id}`);
});

// Levantar Servidor
server.listen(PORT, () => {
    console.log(`Servidor escuchando en el puerto ${PORT}`);
});

/**
 * Gestiona el reenvío de mensajes según los roles
 */
function send(client, msg) {
    if (!host) return;

    let parsedMsg;
    try {
        parsedMsg = JSON.parse(msg);
    } catch {
        parsedMsg = msg; // Mantiene texto plano si no es JSON válido
    }

    // SI EL EMISOR ES EL HOST: Reenviar a todos los demás clientes
    if (host.id === client.id) {
        clients.forEach((c) => {
            if (c.id !== client.id) {
                sendJSON(c, parsedMsg);
            }
        });
    } 
    // SI EL EMISOR ES UN CLIENTE: Enviar únicamente al Host
    else {
        sendJSON(host, parsedMsg);
    }
}

/**
 * Envía datos serializados en JSON de forma segura
 */
function sendJSON(dest, obj) {
    if (dest && dest.ws && dest.ws.readyState === WebSocket.OPEN) {
        // Si el objeto ya es un string, lo envía directo; si no, lo serializa
        const dataToSend = typeof obj === 'string' ? obj : JSON.stringify(obj);
        dest.ws.send(dataToSend);
    }
}

/**
 * Agrega un cliente a la lista asignándole una ID incremental libre
 */
function add(ws) {
    let nextId = 0;
    while (clients.some(c => c.id === nextId)) {
        nextId++;
    }

    const client = { ws, id: nextId };
    clients.push(client);

    // Asignación inicial de Host si el servidor estaba vacío
    if (host === null) {
        host = client;
    } else {
        // Notificar al host que un nuevo jugador se ha unido
        sendJSON(host, { type: "player_join", id: nextId });
    }

    return client;
}
