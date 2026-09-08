class Client{
    #ws;
    id;

    constructor(ws){
        this.#ws=ws;
    }

    send(msg){
        this.#ws.send(JSON.stringify(msg));
    }
}

module.exports={
    Client
}