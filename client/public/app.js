const socket = io(SERVER_URL, { autoConnect: false });
const $ = (id) => document.getElementById(id);
let salleCourante = null;
let sondageCourant = null;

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
  sondageCourant = null;
  $("sondage").classList.add("cache");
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
    sondageCourant = null;
    $("sondage").classList.add("cache");
  });
}

function afficherResultats(poll, results) {
  $("resultats").innerHTML = "";
  for (const choice of poll.choices) {
    const li = document.createElement("li");
    li.textContent = `${choice} : ${results[choice]}`;
    $("resultats").append(li);
  }
}

function afficherSondage({ poll, results }) {
  if (poll.room !== salleCourante) return;
  sondageCourant = poll.id;
  $("sondage").classList.remove("cache");
  $("question").textContent = `${poll.question} (${poll.open ? "ouvert" : "clos"})`;
  $("message-vote").textContent = "";
  $("choix").innerHTML = "";
  for (const choice of poll.choices) {
    const btn = document.createElement("button");
    btn.textContent = choice;
    btn.disabled = !poll.open;
    btn.onclick = () => voter(poll.id, choice);
    $("choix").append(btn);
  }
  afficherResultats(poll, results);
}

function voter(pollId, choice) {
  socket.emit("vote", { pollId, choice }, (reply) => {
    $("message-vote").className = reply.ok ? "succes" : "erreur";
    $("message-vote").textContent = reply.ok ? `Vote enregistré : ${choice}` : `Vote refusé : ${reply.error}`;
  });
}

socket.on("poll:opened", afficherSondage);

socket.on("poll:closed", (state) => {
  afficherSondage(state);
  $("message-vote").textContent = "Sondage clos : résultats finaux";
});

socket.on("poll:results", ({ poll, results }) => {
  if (poll.id === sondageCourant) afficherResultats(poll, results);
});

socket.on("room:members", ({ room, members }) => {
  if (room !== salleCourante) return;
  $("presents").innerHTML = "";
  for (const pseudo of members) {
    const li = document.createElement("li");
    li.textContent = pseudo;
    $("presents").append(li);
  }
});
