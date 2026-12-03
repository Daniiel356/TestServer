const WS=require("ws");
const readline=require('node:readline/promises');
const { stdin, stdout }=require('node:process');

const socket=new WS("wss://testserver-h5lx.onrender.com");
let close=()=>{}
socket.on('open', async ()=>{
    console.log("Conectado al servidor");
    while(true){
        const res=await input("mensage: ");
        if(res==".exit"){
            socket.close();
            break;
        }else if(res.startsWith("json ")){
            socket.send(res.slice(5))
        }else{
            socket.send(JSON.stringify({type: "msg", data: res}))
        }
    }
    
});
socket.on('close', ()=>{
    console.log("Desconectado al servidor");
    close();
});
socket.on('message', (e)=>{
    const msg=JSON.parse(e.toString());
    if(msg.type=="msg")console.log("\nMensage recibido: ", msg.data);
    if(msg.type=="server_info"){
        if(msg.data.type=="join_sucess"){
            console.log("Te uniste a la sala \x1b[36m"+msg.data.name+"\x1b[0m\n  Id: \x1b[32m"+msg.data.id+"\x1b[0m\n  Host: ", msg.data.host);
        }
    }
});


async function input(txt=""){
    const rl=readline.createInterface({ input: stdin, output: stdout });
    close=()=>rl.close();
    const res=await rl.question(txt);
    rl.close();
    close=()=>{};
    return(res)
}