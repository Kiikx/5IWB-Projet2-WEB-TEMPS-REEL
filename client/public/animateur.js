const socket = io(`${SERVER_URL}/animateur`, { autoConnect: false });
const $ = (id) => document.getElementById(id);
const zones = new Map();

$("form-token").addEventListener("submit", (e) => {
  e.preventDefault();
  $("erreur-connexion").textContent = "";
  socket.auth = { token: $("token").value };
  socket.connect();
});

socket.on("connect_error", (err) => {
  $("erreur-connexion").textContent = `Accès refusé : ${err.message}`;
});

socket.on("rooms", (rooms) => {
  $("connexion").classList.add("cache");
  $("espace").classList.remove("cache");
  $("salle").innerHTML = "";
  $("sondages").innerHTML = "";
  zones.clear();
  for (const room of rooms) {
    const option = document.createElement("option");
    option.value = room;
    option.textContent = room;
    $("salle").append(option);

    const bloc = document.createElement("div");
    const titre = document.createElement("h3");
    titre.textContent = room;
    const contenu = document.createElement("div");
    contenu.textContent = "Aucun sondage";
    bloc.append(titre, contenu);
    $("sondages").append(bloc);
    zones.set(room, contenu);
  }
});

function afficher({ poll, results }) {
  const zone = zones.get(poll.room);
  if (!zone) return;
  zone.innerHTML = "";
  const titre = document.createElement("p");
  titre.textContent = `${poll.question} (${poll.open ? "ouvert" : "clos"})`;
  const liste = document.createElement("ul");
  for (const choice of poll.choices) {
    const li = document.createElement("li");
    li.textContent = `${choice} : ${results[choice]}`;
    liste.append(li);
  }
  zone.append(titre, liste);
}

socket.on("poll:results", afficher);

function message(reply, succes) {
  $("message").className = reply.ok ? "succes" : "erreur";
  $("message").textContent = reply.ok ? succes : `Refusé : ${reply.error}`;
  if (reply.ok) afficher(reply);
}

$("form-sondage").addEventListener("submit", (e) => {
  e.preventDefault();
  const choices = [...document.querySelectorAll(".choix")]
    .map((input) => input.value)
    .filter((value) => value.trim() !== "");
  const input = { room: $("salle").value, question: $("question").value, choices };
  socket.emit("poll:open", input, (reply) => message(reply, "Sondage ouvert"));
});

$("clore").addEventListener("click", () => {
  socket.emit("poll:close", $("salle").value, (reply) => message(reply, "Sondage clos"));
});
