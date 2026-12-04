const socket = io(`${SERVER_URL}/animateur`);

socket.on("connect", () => {
  console.log("Animateur connecté :", socket.id);
});
