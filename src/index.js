const { Server }=require("./network/server");
const { RoomManager } = require("./core/roomManager");

const port=process.env.PORT || 4040;

const server=new Server();
const roomManager=new RoomManager();
server.onConnection=(c)=>{
    roomManager.addToRoom(c, "main");
}
roomManager.onChange=()=>write();

server.start(port);
console.log("Server iniciado en "+port);

function write(){
    const data=roomManager.getRooms();
    console.log(
`
----------------------------------
Jugadores: ${server.clientsConnected}
${data.length+1} salas: ${data.map(e=>` | ${e.name}: ID ${e.id}. Jugadores: ${e.clients}\n`)}
`
    );
}
/*
 * SOLO PARA DEBUG
const dic={
    CIAN: "36",
    GREEN: "32",
    BOLD: "1",
    GRAY: "90"
}
function toANSI(str, code){
    return `\x1b[${dic[code]}m${str}\x1b[0m`;
}
let consoleData="";
let cursor=0;
function write(){
    let consoleText=
        consoleData.slice(0, cursor)
        +"\x1b[7m"
        +consoleData.slice(cursor, 1);
        +"\xb1[0m"
        +consoleData.slice(cursor+1);    
    
        let rooms="";
    roomManager.getRooms().forEach(room=>{
        rooms+=
        "\n    "
        +toANSI((room.id<10?" ":"")+room.id, "CIAN")+" |"
        +" ".repeat(Math.ceil((16-room.name.length)/2))
        +room.name+
        " ".repeat(Math.floor((16-room.name.length)/2))
        +"|    "+toANSI(room.clients, "GREEN");
    });


    process.stdout.write(
`\x1Bc
--------------------------------------------------------
  Puerto: ${toANSI(port, "CIAN")}.
  Clientes: ${toANSI(server.clientsConnected, "GREEN")}.
  ${toANSI("Salas:", "BOLD")}
  ${toANSI("| id |     Nombre     | Clientes |", "GRAY")}${rooms}
  
--------------------------------------------------------
${toANSI("Consola:", "GREEN")}
${consoleText}
`
    )
}

write();

const stdin=process.stdin;
stdin.setRawMode(true);
stdin.resume();

let line="";
stdin.on('data', (key)=>{
    if(key === '\u0003') {
        process.exit();
    }else if(key==='\r' || key==='\n'){
        run(line);
        line="";
        consoleData+=key;
    }else{
        consoleData+=key;
        line+=key;
    }
    write();
});

function run(comand){
    if(comand=="close"){
        server.close();
    }else if(comand=="exit"){
        server.close();
        stdin.pause();
        process.exit();
    }
}
*/