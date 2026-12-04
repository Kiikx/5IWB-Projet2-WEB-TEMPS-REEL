const socket = io(SERVER_URL, { autoConnect: false });
const $ = (id) => document.getElementById(id);
let salleCourante = null;

$("form-pseudo").addEventListener("submit", (e) => {
  e.preventDefault();
  $("erreur-connexion").textContent = "";
  socket.auth = { pseudo: $("pseudo").value };
  socket.connect();
});

socket.on("connect_error", (err) => {
  $("erreur-connexion").textContent = `Connexion refusée : ${err.message}`;
});

socket.on("welcome", ({ pseudo, rooms }) => {
  salleCourante = null;
  $("connexion").classList.add("cache");
  $("salon").classList.remove("cache");
  $("moi").textContent = pseudo;
  $("salle-courante").textContent = "Aucune salle";
  $("presents").innerHTML = "";
  $("salles").innerHTML = "";
  for (const room of rooms) {
    const btn = document.createElement("button");
    btn.textContent = room;
    btn.onclick = () => rejoindre(room);
    $("salles").append(btn);
  }
});

function rejoindre(room) {
  $("erreur-salle").textContent = "";
  socket.emit("room:join", room, (reply) => {
    if (!reply.ok) {
      $("erreur-salle").textContent = reply.error;
      return;
    }
    salleCourante = room;
    $("salle-courante").textContent = `Salle actuelle : ${room}`;
  });
}

socket.on("room:members", ({ room, members }) => {
  if (room !== salleCourante) return;
  $("presents").innerHTML = "";
  for (const pseudo of members) {
    const li = document.createElement("li");
    li.textContent = pseudo;
    $("presents").append(li);
  }
});
