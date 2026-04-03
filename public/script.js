const socket = io();

let username = prompt("Enter your name");

document.getElementById("welcome").innerText =
"Welcome " + username;

socket.emit("join", username);

const messageInput = document.getElementById("messageInput");
const messages = document.getElementById("messages");
messageInput.addEventListener("blur",()=>{

socket.emit("stopTyping");

});
messageInput.addEventListener("keypress", (e) => {

  socket.emit("typing", username);

  if (e.key === "Enter") {

    const msg = {
      username,
      profilePic: `https://i.pravatar.cc/150?u=${username}`,
      message: messageInput.value,
      time: new Date()
    };

    socket.emit("chatMessage", msg);

    messageInput.value = "";
    socket.emit("stopTyping");

  }

});
const sendBtn = document.getElementById("sendBtn");

sendBtn.addEventListener("click", sendMessage);

function sendMessage(){

const text = messageInput.value;

if(!text) return;

const msg = {
username,
profilePic:`https://i.pravatar.cc/150?u=${username}`,
message:text,
time:new Date()
};

socket.emit("chatMessage",msg);

messageInput.value="";
}
socket.on("message", (msg) => {

const div = document.createElement("div");

div.classList.add("message");

div.innerHTML = `
<img src="${msg.profilePic}" />

<div class="message-content">
<strong>${msg.username}</strong>
<p>${msg.message}</p>
<small>${new Date(msg.time).toLocaleTimeString()}</small>
</div>
`;

messages.appendChild(div);

messages.scrollTop = messages.scrollHeight;

});

socket.on("chatHistory", (history) => {

  history.forEach(msg => {
    socket.emit("message", msg);
  });

});

socket.on("typing", (user) => {
  document.getElementById("typing").innerText =
  user + " typing...";
});

socket.on("stopTyping", () => {
  document.getElementById("typing").innerText = "";
});

socket.on("usersList",(users)=>{

const list=document.getElementById("userList");

list.innerHTML="";

document.querySelector(".users-panel h3")
.innerText=`Online Users (${users.length})`;

users.forEach(u=>{

const li=document.createElement("li");

li.innerHTML=`${u.username}`;

list.appendChild(li);

});

});
socket.on("join", (username) => {

const user = {
id: socket.id,
username,
profilePic:`https://i.pravatar.cc/150?u=${username}`
};

users.push(user);

io.emit("usersList", users);

io.emit("notification", `${username} joined the chat`);

});
socket.on("disconnect", () => {

const user = users.find(u => u.id === socket.id);

if(user){

users = users.filter(u => u.id !== socket.id);

io.emit("usersList", users);

io.emit("notification", `${user.username} left the chat`);

}

});
socket.on("notification", (text)=>{

const div=document.createElement("div");

div.style.textAlign="center";
div.style.color="gray";
div.style.margin="10px";

div.innerText=text;

messages.appendChild(div);

});