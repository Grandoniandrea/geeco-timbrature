# Geeco Timbrature: messa online con GitHub e Firebase

L'app è una pagina web pubblicata gratis su **GitHub Pages**. I dati e gli accessi con email e password sono su **Firebase** (Google), piano gratuito.

Ci vogliono circa 20 minuti, una volta sola. Segui i passi nell'ordine.

## 1. Crea il progetto Firebase

1. Vai su https://console.firebase.google.com ed entra con il tuo account Google.
2. Premi **Crea un progetto**, chiamalo per esempio `geeco-timbrature`. Google Analytics: puoi disattivarlo.
3. Nel menu a sinistra apri **Build → Authentication**, premi **Inizia**. In **Metodo di accesso** scegli **Email/password**, attiva la prima opzione e premi **Salva**.
4. Apri **Build → Firestore Database** e premi **Crea database**:
   - posizione: una europea, per esempio `eur3 (Europe)`;
   - modalità: **produzione**.
5. Sempre in Firestore apri la scheda **Regole**. Cancella tutto quello che c'è, incolla il contenuto del file `firestore.rules` e premi **Pubblica**.
6. Premi l'ingranaggio in alto a sinistra, poi **Impostazioni progetto**. In basso, in **Le tue app**, premi l'icona **`</>`** (app web). Dai un nome qualsiasi e premi **Registra app** (non serve Firebase Hosting).
7. Firebase mostra un blocco `firebaseConfig` con `apiKey`, `authDomain`, `projectId` e altri valori. Copia questi valori nel file `firebase-config.js`, al posto delle scritte `INSERISCI`, e salva il file.

I valori di `firebase-config.js` non sono segreti: dicono solo quale progetto usare. A proteggere i dati sono le regole del punto 5.

## 2. Pubblica la pagina su GitHub

1. Vai su https://github.com e crea un account se non l'hai.
2. Premi **+** in alto a destra, poi **New repository**:
   - nome: `geeco-timbrature`;
   - visibilità: **Public** (GitHub Pages gratuito lo richiede; nel sito ci sono solo i file dell'app, nessun dato).

   Poi premi **Create repository**.
3. Nella pagina del repository premi **uploading an existing file**. Trascina tutti i file della cartella `DA-CARICARE-SU-GITHUB` e premi **Commit changes**.
4. Apri **Settings → Pages**. In **Branch** scegli `main` e la cartella `/ (root)`, poi premi **Save**.
5. Dopo un minuto o due, in alto compare l'indirizzo del sito, per esempio `https://tuonome.github.io/geeco-timbrature/`.

## 3. Autorizza l'indirizzo del sito in Firebase

In Firebase apri **Authentication → Impostazioni → Domini autorizzati**. Premi **Aggiungi dominio** e scrivi `tuonome.github.io` (senza `https://` e senza `/geeco-timbrature`).

## 4. Primo accesso: diventi il titolare

1. In Firebase apri **Authentication → Users → Aggiungi utente**. Scrivi la tua email e una password.
2. Apri subito l'indirizzo del sito ed entra con quell'email e quella password.

**Chi entra per primo diventa il titolare**, cioè l'amministratore che non si può togliere. Per questo fallo appena il sito è online, prima di dare il link ad altri.

## 5. Porta i dati dalla versione Claude

1. Nel sito apri **Amministrazione → Accessi e amministratori → Importa i dati dalla versione Claude**.
2. Scegli il file `geeco-dati-da-importare.json`: si trova nella cartella `geeco-timbrature/export` del tuo Mac.
3. Premi **Importa adesso**.

Arrivano dipendenti, cantieri, turni, schede, timbrature e malattie. La tua scheda (GRANDONI) viene collegata al tuo nuovo accesso.

**Non caricare mai questo file su GitHub**: contiene dati personali, come codici fiscali e telefoni.

## 6. Crea gli accessi

In **Amministrazione → Accessi e amministratori**:
- **dipendente**: premi **Crea accesso** sulla sua riga. Scrivi la sua email e una password iniziale, poi comunicagliele. Le sue timbrature e i suoi turni passano sul nuovo accesso.
- **presidente o responsabile**: compila **Nuovo amministratore**. Spunta "Timbra anche lui" solo se deve comparire anche nei turni.
- **Rendi amministratore / Togli amministratore**: cambia il ruolo di una persona che ha già un accesso.

Aggiungere o togliere amministratori può farlo **solo il titolare**. Gli altri amministratori, per esempio il presidente o il responsabile, gestiscono dipendenti, turni e timbrature, ma non vedono questi comandi.
- **Email per nuova password**: manda alla persona un link per scegliersi una password nuova. Lo stesso link si ottiene con **Password dimenticata?** nella schermata di accesso.

Chi si crea un account da solo, senza che tu lo abiliti, non vede niente.

## 7. Sul telefono

Apri il sito, poi:
- **iPhone (Safari)**: Condividi → **Aggiungi alla schermata Home**;
- **Android (Chrome)**: menu ⋮ → **Aggiungi a schermata Home**.

L'app si apre come le altre, con l'icona GEECO. Nella pagina **Turni**, **Scarica PDF** apre il menu Condividi del telefono, da cui scegli WhatsApp. Dal computer il PDF finisce nella cartella Download.

## Da sapere

- **Limiti del piano gratuito di Firebase**: 50.000 letture e 20.000 scritture al giorno. Per una squadra di 10–30 persone bastano largamente.
- **Le timbrature usano l'ora del telefono.** Un dipendente esperto potrebbe falsificarla, come nella versione precedente.
- **Per modificare l'app** in futuro: carica di nuovo su GitHub i file cambiati. I dati restano su Firebase.
