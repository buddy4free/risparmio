# App Android · come si crea una nuova versione

L'app sul Play Store è un "guscio" (Trusted Web Activity) che apre il sito
`https://buddy4free.github.io/risparmio/` a schermo intero.
Le modifiche al sito arrivano subito a tutti; un nuovo pacchetto serve solo se cambia qualcosa di Android.

## Nuova versione del pacchetto
1. GitHub → **Actions → App Android → Run workflow**.
2. `version_code`: un numero **più alto** dell'ultimo caricato (ultimo caricato sulla Play Console: **2**). `version_name`: es. `1.0.2`.
3. Dopo ~3 minuti, nella pagina del lavoro: **Artifacts → buddy4free-risparmio-vN-firmato** → dentro c'è `app-release.aab`.
4. Play Console → traccia → **Crea nuova release** → carica l'`.aab` → invia in revisione.

Il workflow firma con la chiave di caricamento presa dai Secrets
(`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`)
e si ferma se l'impronta non è quella registrata sulla Play Console.

## Browser usato
`android/app/src/main/java/com/buddy4free/risparmio/LauncherActivity.java` apre l'app con **Chrome** se è installato e attivo,
altrimenti con il browser predefinito. I dati restano nel browser che apre l'app: cambiando browser servono backup e ripristino.

## Da decidere prima della pubblicazione per tutti
Soluzione definitiva per non dipendere dal browser del telefono (colori con Samsung Internet, notifiche, dati legati al browser):
valutare un pacchetto con motore interno (WebView), con migrazione dei dati tramite backup.

## In attesa del prossimo rilascio Android
- **Icone più nitide** (già nel progetto, versione 3 compilata il 26/10/2026 ma **non caricata**).
  Al prossimo rilascio: avviare il workflow con `version_code` **3** (o più alto) così include tutte le modifiche Android accumulate.
  Il file compilato su GitHub scade dopo 7 giorni: se è scaduto basta rilanciare il workflow.

## Canale prova (preparato il 22/12/2026)
Sul telefono di Lorenzo arrivano le novità prima che a tutti gli altri, nella sua app vera e con i suoi dati.
- Serve la versione Android successiva alla 2.3.4 (parte nativa: `canale()` e `scegliCanale()` in `Aggiornamenti.java`).
- **Attivare**: Impostazioni → Informazioni, 7 tocchi su "Versione installata", poi "Attiva il canale prova". Prima, un backup.
- **Uscire**: stesso posto, "Torna alla versione pubblica": l'app riscarica quella pubblica, anche se più vecchia. I dati restano.
- **Mandare una prova**: il ramo `prova` = `prossima` + il lavoro da provare + `sorgente/prova.yml` copiato in `.github/workflows/prova.yml`.
  Al push girano test, guardiano e firma, poi i file vanno nella cartella `prova/` del sito. Il file del workflow resta solo sul ramo `prova`.
- L'app prende la più recente tra prova e pubblica: dopo una pubblicazione automatica, se la prova è ancora aperta, va rimandata aggiornata.
- Gli elenchi di prova hanno `nativo` aumentato di 1000: le app sul canale pubblico li rifiutano.
