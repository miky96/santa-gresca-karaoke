# Santa Gresca Karaoke

Web d'inscripció al karaoke de la ressaca nadalenca (divendres 25/12/26, de 21:00 a 01:00, a la Pl. Barcelona): un formulari públic (nom, mail, persones, de 1 a 3 cançons amb el seu link de YouTube i 3 adjectius, tot obligatori) i una zona admin per veure les respostes.

- **Frontend:** React 19 + TypeScript + Vite
- **Infra:** Firebase, pla **Spark** (gratuït, sense targeta): Hosting + Firestore + Authentication
- **Sense backend propi:** la validació de servidor són les Security Rules de Firestore (`firestore.rules`)

## Requisits

- Node.js 20 o superior
- Java 11 o superior (només per als emuladors i els tests de les Rules)
- Un compte de Google (per crear el projecte de Firebase)

```bash
npm install
```

## Desenvolupament en local (sense projecte real)

Fes servir els emuladors de Firebase amb un projecte `demo-`, sense tocar res al núvol:

```bash
# Terminal 1
npm run emulators         # Firestore :8080, Auth :9099, UI :4000

# Terminal 2
npm run seed              # crea l'admin noel@santagresca.cat / ressaca123 i 3 inscripcions d'exemple
npm run dev:emu           # http://localhost:5173
```

- Formulari: `http://localhost:5173/`
- Admin: `http://localhost:5173/admin`
- UI dels emuladors (per veure'n les dades): `http://localhost:4000`

## Tests

```bash
npm test                  # domini + UI del formulari (Vitest, adaptadors en memòria)
npm run test:rules        # Security Rules contra l'emulador de Firestore (cal Java)
npm run typecheck
```

Els tests de les Rules són els més importants: sense backend, són l'única barrera entre internet i les dades.

## Posar-ho en marxa a Firebase (una sola vegada)

1. Ves a <https://console.firebase.google.com> i crea un projecte (per exemple `santa-gresca`). Pots desactivar Google Analytics. Queda en el pla Spark per defecte.
2. **Firestore Database** › Crea la base de dades › mode producció › regió `eur3` (Europa) o `europe-west1`.
3. **Authentication** › Comença › Mètode d'inici de sessió › activa **Correu electrònic/contrasenya**.
4. **Authentication › Usuaris** › Afegeix usuari: el teu mail i una contrasenya. Copia'n l'**UID**.
5. **Firestore** › Inicia una col·lecció `admins` › ID del document = l'UID del pas anterior › camp `email` (string) amb el teu mail. Aquest document és el que et fa admin.
6. **Configuració del projecte › Les teves apps** › afegeix una app **Web** (no cal Hosting en aquest pas). Copia `.env.example` a `.env.local` i omple-hi els valors que et dona.
7. Posa l'ID del projecte a `.firebaserc` (substitueix `EL-TEU-PROJECT-ID`).
8. Desplega:

   ```bash
   npx firebase login
   npm run deploy            # build + Hosting + Rules de Firestore
   ```

La web queda a `https://<project-id>.web.app` i l'admin a `/admin`.

Per afegir un altre admin, repeteix els passos 4 i 5.

## Editar dades de l'esdeveniment

La data, l'hora, el lloc i l'edició es configuren a `src/config/event.ts`.

## Arquitectura

```
src/
  domain/      Regles de negoci pures (validació, links de YouTube, CSV, estadístiques) + tests
  ports.ts     Interfícies que la UI necessita: RegistrationRepository, AuthService
  adapters/
    firebase.ts  Implementació amb Firestore + Firebase Auth
    memory.ts    Implementació en memòria per als tests
  app/         Injecció de serveis (React context) i hook de sessió
  ui/
    public/    Formulari d'inscripció
    admin/     Login i Respostes
    decor/     SVG: garlanda trencada, arbre cremat, deixalles
  config/      Dades de l'esdeveniment
firestore.rules  Validació del servidor
tests/rules/     Tests de les Rules contra l'emulador
```

La UI només depèn dels **ports**: per canviar Firebase per un backend propi (Cloud Run, per exemple) n'hi ha prou d'escriure un altre adaptador.

### Dades

| Col·lecció      | Qui hi llegeix  | Qui hi escriu                                  |
| --------------- | --------------- | ---------------------------------------------- |
| `registrations` | admin           | tothom pot **crear** (validat); admin esborra  |
| `admins/{uid}`  | el propi usuari | ningú des del client (es crea a la consola)    |

Cada inscripció és `{ name, email, people, songs: [{ title, youtubeUrl }], adjectives: [3], createdAt }`.

- De 1 a 3 cançons en text lliure, cadascuna amb el seu link de YouTube (obligatori). El link es desa normalitzat (`https://www.youtube.com/watch?v=ID`), de manera que a l'admin només hi poden arribar links de YouTube de veritat.
- Exactament 3 adjectius, de 2 a 30 caràcters cadascun.
- A l'admin, les cançons repetides s'agrupen pel nom ignorant majúscules i accents.

### Limitacions conegudes de l'MVP

- Anti-spam bàsic: un camp trampa per a bots i la validació de les Rules. Si cal més, el pas següent és activar Firebase App Check amb reCAPTCHA.
- No s'envien mails de confirmació (caldria el pla Blaze i una Cloud Function).
