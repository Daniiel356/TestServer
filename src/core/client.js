const { WebSocket }=require("ws");

const ids=[];

function generateId(){
    let id=0;
    while(ids.includes(id))id++;
    return id;
}

class Client{
    #id=-1;
    /**@type {WebSocket}*/
    #socket;
    /**@type {Room}*/
    _room=null;
    onDisconnect=()=>{};

    /**@param {WebSocket} socket*/
    constructor(socket){
        this.#socket=socket;
        this.#id=generateId();
        ids.push(this.#id);

        socket.on("close", ()=>{
            ids.splice(ids.findIndex(e=>e==this.#id));
            this.onDisconnect();
        });
        socket.on("message", (data)=>{
            this._room.onMsg(this, data);
        })
    }

    send(data){
        if(typeof data=="object")data=JSON.stringify(data);
        this.#socket.send(data);
    }

    get id(){return this.#id};
}


module.exports={Client};