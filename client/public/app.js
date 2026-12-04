const socket = io(SERVER_URL);

socket.on("connect", () => {
  console.log("Connecté :", socket.id);
});
