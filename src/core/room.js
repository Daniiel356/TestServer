const { Client }=require("./client.js");
const { RoomManager } = require("./roomManager.js");

const ids=[];

function generateId(){
    let id=0;
    while(ids.includes(id))id++;
    return id;
}

class Room{
    /**@type {Client[]}*/
    _clients=[];
    _state=-1; //0: sin iniciar, 1: iniciando, 2: en juego
    name="unnamed room";
    _id=-1;
    /**@type {RoomManager}*/
    _manager;

    constructor(name, manager){
        this.name=name;
        this._manager=manager;
        this._id=generateId();
        ids.push(this._id); 
    }

    /**@param {Client} client*/
    add(client){
        this._clients.push(client);
        client._room=this;

        client.onDisconnect=()=>this.remove(client.id);
        this._manager.dataChange();
    }

    remove(clientId){
        const i=this._clients.findIndex(e=>e.id==clientId);
        if(i==-1){
            return;
        }
        this._clients.splice(i, 1);

        if(this._clients.length==0){
            this._manager.removeRoom(this._id);
            delete ids[this._id];
        }
        this._manager.dataChange();
    }
    /**@param {import("ws").RawData} data*/
    onMsg(client, data){
        this._clients.forEach(c=>{
            if(c.id!=client.id)c.send(data)
        })
    }
}
class GameRoom extends Room{
    constructor(name, manager){
        super(name, manager);
    }
    /**@param {Client} client*/
    add(client){
        super.add(client);
        client.send({
            type: "server_info",
            data: {
                type: "join_sucess",
                id: client.id,
                host: false,
                name: this.name
            }
        });
    }
}
class MainRoom extends Room{
    roomsCalback=()=>this._manager.getRooms();
    constructor(manager){
        super("main", manager);
    }

    add(client){
        super.add(client);
        client.send({type: "rooms_change", data: this.roomsCalback()});
    }
    roomsChange(){
        this._clients.forEach(c=>c.send({type: "rooms_change", data: this.roomsCalback()}))
    }

    /**@param {Client} client @param {import("ws").RawData} data*/
    onMsg(client, data){
        const msg=JSON.parse(data.toString());
        if(msg.type=="request_create_room"){
            client.send({type: "msg", data: "[Server] Creando sala '"+msg.data.name+"'"});
            this._manager.createRoom(msg.data.name).add(client);
            this.remove(client.id);
        }
    }
}

module.exports={Room, GameRoom, MainRoom}