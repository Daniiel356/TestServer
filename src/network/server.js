const { WebSocketServer, WebSocket } = require('ws');
const { Client }=require("../core/client.js");

class Server{
    /** @type {WebSocketServer | null} */
    #wss;
    /**@param {Client} client */
    onConnection=(client)=>{};
    onChange=()=>{};

    start(port){
        this.#wss=new WebSocketServer({port});
        this.#wss.on('connection', (socket)=>this.#onConnection(socket));
    }

    /**@param {WebSocket} socket  */
    #onConnection(socket){
        socket.on('close', (code)=>this.#onClose(socket, code));
        socket.on('error', (s, err)=>this.#onError(socket, err));

        this.onConnection(new Client(socket));
        this.onChange();
    }

    /**@param {WebSocket} socket  */
    #onClose(socket){
        this.onChange();
    }
    /**@param {WebSocket} socket  */
    #onError(socket, err){
        this.onChange();
    }
    close(){
        this.#wss.close();
    }

    get clientsConnected(){return this.#wss.clients.size};
}

module.exports={Server}