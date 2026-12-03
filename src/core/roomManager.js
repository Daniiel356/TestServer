const { Client } = require("./client");
const { MainRoom, GameRoom } = require("./room.js");

class RoomManager{
    /**@type {Array<Room>}*/
    #rooms=[];
    onChange=()=>{};

    MAX_ROOMS=15;

    constructor(){
        this.#rooms.push(new MainRoom(this));
    }

    /**@param {Client} client*/
    addToRoom(client, name){
        const room=this.#rooms.find((e)=>e.name==name);
        if(!room){
            return;
        }

        room.add(client);
        this.onChange();
    }
    getRooms(){
        return this.#rooms.map((r)=>{
            return {
                id: r._id,
                name: r.name,
                clients: r._clients.length
            }
        });
    }
    createRoom(name){
        if(this.#rooms.length>this.MAX_ROOMS)return;
        const room=new GameRoom(name, this);
        this.#rooms.push(room);
        this.onChange();
        return room;
    }
    removeRoom(id){
        this.#rooms.splice(this.#rooms.findIndex(e=>e.id==id));
    }
    dataChange(){
        this.onChange();
    }
}

module.exports={RoomManager};