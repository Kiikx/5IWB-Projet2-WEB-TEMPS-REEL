# 5IWB-Projet2-WEB-TEMPS-REEL

Sondages en direct pour un salon de conférences, avec Express 5, TypeScript et socket.io.

Dépôt Git : https://github.com/Kiikx/5IWB-Projet2-WEB-TEMPS-REEL

## Lancement

```bash
docker compose up --build -d
```

- Client participant : http://localhost:3000
- Client animateur : http://localhost:3000/animateur.html
- Serveur socket.io : http://localhost:3001

Token de test de l'animateur : `animateur-secret`

Le token est lu dans la variable d'environnement `ANIMATEUR_TOKEN` (voir `.env.example`). Pour le changer, copier `.env.example` en `.env` et modifier la valeur.

## Structure

- `server/` : serveur Express 5 + socket.io en TypeScript, données en mémoire
- `client/` : application séparée avec son propre serveur Express, en JavaScript simple
  - `index.html` : page des participants
  - `animateur.html` : page de l'animateur

## Événements socket.io

Les réponses directes passent par un accusé de réception (ack) :

- `Reply` : `{ ok: true }` ou `{ ok: false, error: string }`
- `PollState` : `{ poll: Poll, results: Record<string, number> }`
- `PollReply` : `{ ok: true, poll, results }` ou `{ ok: false, error: string }`

### Namespace `/` (participants)

Connexion avec `auth: { pseudo: string }`. Refus via `connect_error` : `pseudo absent ou vide`, `pseudo déjà pris`.

| Événement | Sens | Données |
|---|---|---|
| `welcome` | serveur → participant | `{ pseudo: string, rooms: string[] }` |
| `room:join` | participant → serveur | `room: string`, ack `Reply` |
| `room:members` | serveur → membres de la salle | `{ room: string, members: string[] }` |
| `poll:opened` | serveur → membres de la salle, ou arrivant | `PollState` |
| `vote` | participant → serveur | `{ pollId: number, choice: string }`, ack `Reply` |
| `poll:results` | serveur → membres de la salle | `PollState` |
| `poll:closed` | serveur → membres de la salle | `PollState` |

Refus d'un vote : `sondage inconnu`, `sondage clos`, `choix inconnu`, `participant hors de la salle`, `vote déjà fait`.

### Namespace `/animateur`

Connexion avec `auth: { token: string }`. Refus via `connect_error` : `token animateur absent ou invalide`.

| Événement | Sens | Données |
|---|---|---|
| `rooms` | serveur → animateur | `string[]` |
| `poll:open` | animateur → serveur | `{ room: string, question: string, choices: string[] }`, ack `PollReply` |
| `poll:close` | animateur → serveur | `room: string`, ack `PollReply` |
| `poll:results` | serveur → animateurs | `PollState` |

Refus d'ouverture : `salle inconnue`, `la question est vide`, `il faut entre 2 et 4 choix`, `un choix est vide`, `deux choix sont identiques`, `un sondage est déjà ouvert dans cette salle`.
Refus de clôture : `aucun sondage ouvert dans cette salle`.

## Exigences

| Exigence | État |
|---|---|
| F1. Pseudo contrôlé à la connexion, refus affiché | Terminé |
| F2. 3 salles, une seule salle à la fois | Terminé |
| F3. Liste des présents à jour | Terminé |
| F4. Espace animateur protégé par token | Terminé |
| F5. Ouverture d'un sondage avec confirmation ou refus motivé | Terminé |
| F6. Clôture d'un sondage et résultats finaux | Terminé |
| F7. Sondage reçu par la salle et par les arrivants | Terminé |
| F8. Vote validé par le serveur avec réponse directe | Terminé |
| F9. Résultats en direct pour la salle et l'animateur seulement | Terminé |
| F10. Un vote par pseudo, même après reconnexion | Terminé |

## Bonus

| Bonus | État |
|---|---|
| B1. Retour automatique après coupure réseau | Non fait |
| B2. Durée du sondage et temps restant | Non fait |
| B3. Présents et votants par salle pour l'animateur | Non fait |
| B4. Message privé de l'animateur à un participant | Non fait |
