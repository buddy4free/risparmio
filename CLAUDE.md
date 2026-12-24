# Buddy4Free Risparmio · regole di lavoro

## Fase attuale: app pubblica sul Play Store (dal 17/12/2026; test chiuso con tester reali dal 26/10/2026)
L'app è installata dai tester e dagli utenti tramite Play Store (produzione; il test chiuso resta attivo) e usa i loro dati veri.
Ogni modifica pubblicata sul sito arriva **subito** a tutti i tester.

Prima di qualsiasi modifica sostanziale (dati salvati, calcoli, struttura delle schermate, flussi, notifiche, backup, PIN, pacchetto Android):
1. **Valutare e dire a Lorenzo gli impatti sui tester prima di farla**: dati esistenti, backup già fatti, abitudini d'uso, cosa vedranno di diverso.
2. Le modifiche devono restare **compatibili con i dati già salvati** e con i backup vecchi (niente perdita o reinterpretazione silenziosa dei dati).
3. Se cambia qualcosa che i tester notano, proporre un breve messaggio da mandare loro.
4. Le modifiche al pacchetto Android (icona, browser, nome) richiedono una nuova versione sul Play Store: raggrupparle (vedi `store/ANDROID.md`).
5. Prima di pubblicare: test di sicurezza (`sh sorgente/test-sicurezza/esegui.sh`) e prova del flusso toccato.

## Regola di Lorenzo (22/11/2026)
- Non compilare MAI versioni Android se Lorenzo non lo chiede esplicitamente ("compila"). Alle domande si risponde e basta, senza avviare lavori non richiesti.
- Prossima versione Android (da compilare solo su richiesta): impronta sempre chiesta dopo un riavvio del telefono (`riavviato()`, BOOT_COUNT), già su `prossima`.

## Pubblicazioni raggruppate (deciso il 27/10/2026)
- Le modifiche si fanno sul ramo `prossima`, non su `main`: `main` è il sito che arriva subito ai tester.
- L'artifact si aggiorna subito come anteprima per Lorenzo.
- La pubblicazione è automatica: il workflow `.github/workflows/pubblica.yml` alle 06:30 e alle 13:30 (ora italiana d'inverno) unisce `prossima` in `main`, ricostruisce, lancia i test di sicurezza e pubblica solo se passano. Si può lanciare anche a mano quando Lorenzo dice "pubblica".
- Le novità che i tester noteranno si scrivono in `store/NOVITA.md` (una riga "- " per novità): alla pubblicazione diventano una issue con il messaggio pronto per i tester.
- Dal 22/11/2026, per ogni novità visibile si aggiunge anche un fumetto in `NEWS` (in `sorgente/fin-app.html`: chiave unica, data, titolo, testo, schermata `go` ed elemento `el` per "Mostrami"). All'apertura in Home i tester vedono i fumetti non ancora visti (max 3 per apertura, `S.newsSeen`, salvato nei dati); chi installa da zero li ha già tutti "visti". Elenco in Impostazioni → Aiuto → Novità dell'app.
- Eccezione: correzioni urgenti (errori che bloccano l'app o rischi sui dati) si pubblicano subito, dicendolo a Lorenzo.

## Da fare il 28/10/2026 (sicurezza della pubblicazione)
Ordine deciso con Lorenzo: 1) verifica in due passaggi sui suoi account (15 minuti, guidato); 2) tema chiaro (sezione più sotto); 3) guardiano, avviso a ogni pubblicazione e protezione di `main`.
- Guidare Lorenzo ad attivare la verifica in due passaggi (meglio passkey) su GitHub, account Google (Gmail Buddy4Free e Play Console) e Claude, e a controllare le sessioni attive su GitHub.
- FATTO: verifica in due passaggi su Google personale (porta di GitHub, Play Console e Claude), GitHub (Authenticator + codici di recupero + password di riserva) e buddyforfree.
- FATTO: guardiano `sorgente/guardiano.py` nel workflow `pubblica.yml` (blocca se cambiano la CSP, compaiono indirizzi esterni non previsti o codice eseguito al volo, o se cambiano le librerie in `vendor/` e `fonts/`). Se si aggiorna una libreria di proposito: `python3 sorgente/guardiano.py --aggiorna`. Se si aggiunge un link esterno nuovo, aggiungere il sito a `SITI` nel guardiano.
- FATTO: avviso (issue) a ogni pubblicazione con l'elenco delle modifiche e, se c'è, il messaggio per i tester.
- FATTO: protezione del ramo `main` (ruleset "Proteggi main": niente cancellazione né force push), pubblicazione automatica verificata.
- FATTO: Claude blindato: entra con il Google personale; app GitHub di Claude limitata a `risparmio` e `buddy4free.github.io`; connettori in uso GitHub, Trello, Canva.
- Guidare Lorenzo a proteggere il ramo `main` su GitHub (niente force push), verificando che la pubblicazione automatica continui a funzionare.

## In coda: controllo iPhone (chiesto il 28/10/2026)
- Rivedere i punti delicati su Safari/iOS (tastierina, campi data, fotocamera scontrini, schermo intero, area sicura in basso) e aggiungere i meta per la schermata Home di iOS. Un utente iPhone usa la versione web come tester (non conta per il test chiuso di Google).

## In coda dopo la sicurezza: tema chiaro (scelte di Lorenzo del 27/10/2026)
- FATTO il 28/10/2026. Tema in cima al menu e in Impostazioni → Visualizzazione: Scuro / Chiaro / Automatico; predefinito Automatico (segue il telefono) per i tester esistenti. Dal 19/11/2026 chi installa da zero parte in Chiaro (deciso da Lorenzo).
- Da fare con la prossima versione Android: colore della schermata di avvio chiaro/neutro; immagini della scheda Play Store anche in chiaro.
- Chiaro: sfondo bianco caldo (#F5F4EF), schede bianche con bordo leggero, testo quasi nero; giallo Buddy4Free per pulsanti, + e bordo della scheda principale; verdi/arancioni/rossi un po' più scuri.
- Logo nel tondo nero (cerchio giallo + BUDDY + 4 FREE, come sulla maglietta); "Risparmio" in alto in ambra (#9A6A00); icone in alto nere.
- Barra in basso: voce attiva con icona nera dentro una pillola gialla piena (come il +), scritta nera in grassetto; le altre grigie.
- RIFINITO il 22/12/2026: le scritte colorate passano da `scrC()` (nel chiaro sono più scure, `--tmix`; barre e grafici restano con i loro colori; l'ambra `#C98500` delle uscite NON si scurisce, Lorenzo la preferisce così); test di contrasto su tutte le schermate `14-leggibilita.js`.
- Era da rifinire: grafici, illustrazioni, PDF, immagini della guida anche in versione chiara. Prova di riferimento: script `light.js` nello scratchpad della sessione del 27/10.

## Da fare prima dell'uscita pubblica
- FATTO il 17/12/2026 (app pubblica sul Play Store, produzione approvata il 15/12): inviti al canale riattivati (`SUPPORT_POP = true`); `APP_URL` = pagina Play Store, `WEB_URL` = versione web per iPhone; "Condividi l'app" manda entrambi i link. Testi dell'uscita in `store/USCITA.md`.
- Copia locale (service worker): tenere caratteri, libreria PDF, icone e motore scontrini in una cache stabile, per non riscaricarli a ogni aggiornamento. Rimandato perché tocca il meccanismo degli aggiornamenti: va provato bene, compreso il passaggio dalla versione precedente.
- Soluzione Android definitiva, non legata al browser (vedi `store/ANDROID.md`). DECISO il 28/10/2026: app Android con WebView di sistema che contiene il codice di oggi (niente riscrittura, niente Chrome/Samsung Internet), notifiche native, e aggiornamenti "ibridi": le schermate si aggiornano dal sito come ora ma l'app accetta un aggiornamento solo se firmato da Lorenzo; dal Play Store passano solo le modifiche alla parte nativa. Fasi: 1) pacchetto di prova con nome diverso (convive con l'app dei tester); 2) funzioni native (notifiche, file, fotocamera, barre di sistema, avvio; passi giornalieri letti da Health Connect, solo lettura e solo sul telefono, con dichiarazione dati salute in Play Console e riga nell'informativa: chiesto il 28/10/2026; verificare se Garmin scrive su Health Connect); 3) trasloco guidato dei dati; 4) versione finale con il nome di sempre, solo DOPO la fine del test chiuso e dei suggerimenti dei tester.
- App definitiva, come fare le prove (deciso con Lorenzo il 10/11/2026, si parte la settimana dopo per avere il contatore pieno): fasi 1-3 con un APK di prova (nome e pacchetto diversi, chiave di prova) compilato da un workflow GitHub, scaricato da Lorenzo e installato a mano sul Samsung S23 della compagna (Android recente). Niente Play Store né Play Console in queste fasi; il telefono aziendale di Lorenzo non accetta APK. Prova del trasloco: dati inseriti nel sito aperto in Chrome sul S23, poi trasloco nell'APK. Fase 4 con l'account di Lorenzo: test interno dell'app di sempre, poi test chiuso, poi produzione. Priorità all'app definitiva rispetto alla richiesta di produzione (che si fa a test finito, il 12/11 circa).
- FASE 1 AVVIATA il 16/11/2026 (dopo il rifiuto di Google del 15/11: "servono altri test"; si ripresenterà la domanda dopo aver testato l'app definitiva sul canale del test chiuso): progetto `android-app/` (WebView + WebViewAssetLoader, varianti prova/finale, firma con la chiave di caricamento dai Secrets), workflow `.github/workflows/android-app.yml` che compila l'APK di prova a ogni push su prossima (Artifacts). Nella pagina, `window.B4FNative` attiva: salvataggio file nativo, niente service worker, link = sito. FASE 2a PROVATA da Lorenzo il 16/11/2026 sul S23 (APK 6): notifiche native all'orario scelto (AlarmManager, Promemoria.java/Avvio.java), scontrini con fotocamera e lettore incluso (lingua decompressa nel pacchetto), barre di sistema del tema, salvataggi in Download/Buddy4Free, ripristino con conferma in pop-up. APK solo a mano (workflow_dispatch) quando Lorenzo dice "compila". 16/11: costruiti (da provare sul telefono) passi da Connessione Salute (Passi.kt), avvisi puntuali (SCHEDULE_EXACT_ALARM facoltativo), fase 3 trasloco (schermata #trasloco nel sito + Condividi verso l'app, ACTION_SEND) e fase 2b aggiornamenti firmati: `sorgente/firma_app.py` nel workflow `pubblica.yml` firma `app/aggiornamento.json` con il secret B4F_FIRMA_PRIVATA (chiave creata da Lorenzo nel browser, pagina https://claude.ai/artifact/X2Ej5MePJ4A5ixeqJ5GSKB); la chiave pubblica è in `Aggiornamenti.java` (NATIVO = versione delle funzioni native, da alzare insieme a `sorgente/nativo.txt` quando la pagina richiede funzioni native nuove). Resta: copia di sicurezza della modalità sicura nell'app.
- FASE 4 FATTA il 17/11/2026: AAB v10 (2.0.0) sul test chiuso, approvato. Prossima versione Android v11 (2.1.0), da compilare con "compila" e caricare sul test chiuso quando Lorenzo decide, raggruppando: backup automatico di Android (solo `files/copia/dati.json`, scritto dalla pagina con `B4FNative.copiaSalva`, solo se cifrato; all'avvio con app vuota la pagina propone il ripristino; cancellato con il "PIN dimenticato") e "Salva anche su Google Drive o altro" dopo il backup (`B4FNative.shareFile`, scelto da Lorenzo il 18/11/2026); PDF, CSV e immagini salvati si aprono o condividono subito (`openSaved`/`shareSaved`, chiesto il 18/11); schermata di avvio che segue il tema del telefono (`res/values*/colori.xml`). PROVATA da Lorenzo il 19/11/2026 sul test interno (S25): Drive, PDF, avvio e backup automatico con reinstallazione funzionano; poi "Promuovi al test chiuso". Informativa 1.2 già pronta ("dalla versione 2.1").
- Notifiche vere (programmate, native) con l'app Android definitiva: deciso il 27/10/2026, niente server di notifiche nel frattempo.

## Idee future (concordate con Lorenzo il 28/10/2026)
### Tecniche (costruzione e aggiornamento dell'app)
- Test automatici dei flussi principali nella pubblicazione (aggiungere movimento, backup/ripristino, import CSV, schermate principali): CONCORDATO, da fare per primo.
- Protezione dati: data dell'ultimo backup sempre visibile, avviso sullo spazio di memoria del browser; nell'app definitiva backup automatico cifrato su Google Drive.
- Accessibilità: testo più grande, stati leggibili anche senza colore (daltonismo), etichette per lettore di schermo.
- Voce "Segnala un problema" con dettagli tecnici senza dati finanziari.
### Funzionali
- Etichette/eventi (es. "Vacanza Grecia") che raccolgono spese di categorie diverse: PIACE a Lorenzo.
- Riepilogo dell'anno "il tuo 2026", condivisibile senza cifre: PIACE.
- Scorciatoie dall'icona ("Nuova uscita", "Scontrino") e widget nell'app definitiva: interessante.
- Più conti: solo se lo chiedono i tester (meglio i pilastri).
- DA RIPROPORRE A LORENZO (le ritiene innovative, 28/10/2026):
  - Momenti della vita: guide brevi con elenco di controllo per i grandi passaggi (primo lavoro, convivenza, figlio in arrivo, cambio auto, acquisto casa, pensione): cosa sapere e quali voci prevedere, senza dire cosa scegliere.
  - Nuovi simulatori nello stile di quelli esistenti: quanto costa davvero l'auto (rata, assicurazione, carburante, manutenzione, svalutazione, all'anno e al mese); affitto o acquisto della casa (confronto di numeri, non consiglio); "numero della libertà" (quanto servirebbe per coprire le proprie spese per un certo numero di anni, come concetto educativo).
- COSTRUITO il 01/11/2026 (pubblicazione dedicata): "Il mio stipendio" (fino a due tra stipendi e pensioni; dal 24/11/2026 fino a 6, `PAY_MAX`, categoria a scelta `p.cat`, con nome facoltativo; netto, giorno di accredito, 12/13/14 mensilità, mese della 14ª): previsione del mese prima dell'accredito con tacca sulla barra, conferma con un tocco il giorno dell'accredito (sostituisce la stima, mai somma), confronto previsto/ricevuto in Analisi (mese e anno). Bozze mostrate a Lorenzo; da usare anche per chi ha già lo stipendio ricorrente.
- DA RIPROPORRE A LORENZO (01/11/2026, collegata allo stipendio): parte "Far crescere le entrate" (formazione, corsi, competenze, come prepararsi a chiedere un aumento, feedback), con linguaggio descrittivo: ottimizzate le spese, il tasso di risparmio cresce soprattutto con le entrate.
- Altre idee proposte, da valutare: lista dei desideri con pausa; "quante ore di lavoro costa"; umore dell'acquisto; spese annuali spalmate sui mesi dalle Scadenze; educare i figli ai soldi; video del canale collegati alle lezioni; sfida del mese condivisa.

## Primi passi (deciso con Lorenzo il 19/11/2026, ispirato a Wallet)
- Chi inizia da zero: avvio in 2 passi (saldo del conto, spesa mensile stimata; `renderSetupLight`), tema chiaro, fumetti guida uno alla volta (`TIPS`, attivi con `b4f-guida`=1, visti in `b4f-tips`; "Rivedi i suggerimenti a fumetto" in Impostazioni). Il vecchio avvio in 4 passi resta nel codice ma non si usa.
- Dopo l'avvio: "Ultimi due tocchi" (`lastTouches`: promemoria serale e blocco con PIN/impronta). Impostazioni raggruppate in 7 voci con sottopagine (`R.sec`: profilo, aspetto, sicurezza, dati, aiuto, info, avanzate; notifiche apre `notif`); menu laterale ridotto.
- App Android 2.2 (v13): impronta nativa (`bioStatus`/`bioAuth`, BiometricPrompt di sistema, permesso USE_BIOMETRIC); la pagina la usa se c'è (`S.lock.bio = 'native'`).
- App Android 2.3 (v14, compilata il 22/11/2026 su richiesta di Lorenzo): anche icona senza bordino bianco (sfondo nero dell'icona adattiva).
- App Android 2.3 (v14, preparata il 22/11/2026, da compilare con "compila"): impronta chiesta subito dalla parte nativa all'apertura (`bioSubito`, `bioPre`, `lockState` con tempo "dopo"; la pagina la consuma in `showLock`), schermata con l'icona tenuta finché la pagina è pronta (Android 12+, max 3 s). In "Segnala un problema" il tempo di avvio della pagina.
- In Home per tutti: schede "Scopri l'app" (`DISC`) per le funzioni non ancora usate; si tolgono con la X (`S.discX`). Escluse dallo scorrimento tra schermate.

## Termini e Informativa (regola di Lorenzo del 29/11/2026)
- A ogni modifica che cambia ciò che Termini (`TERMS`, `TERMS_V`, `TERMS_DATE`) o Informativa (`PRIVACY`, `PRIVACY_V`) descrivono, aggiornarli SENZA chiedere a Lorenzo e metterli in coda alla pubblicazione insieme alla modifica: nuova versione e data, testo, riepilogo del popup di nuova accettazione (alzare `TERMS_V` lo chiede a tutti), fumetto NEWS e riga NOVITA. Poi rigenerare `terms.html` e `privacy.html` con `node sorgente/gen_legal.js` (pagina servita su localhost:8765). Termini 1.2 del 29/11/2026: backup automatico cifrato e Drive, tassi BCE, Connessione Salute, aggiornamenti firmati, notifiche native.

## Aggiornamento dell'app Android (29/11/2026)
- `APP_PLAY` in `sorgente/fin-app.html` = ultima versione pubblicata sul test chiuso (oggi 2.3.4). Se l'app installata è più vecchia (`B4FNative.version()`), all'apertura in Home compare una finestra "È disponibile l'app X" (al massimo una volta al giorno, `S.updSnooze`) con il link alla pagina del Play Store (in test chiuso l'app non si trova cercandola); in Impostazioni → Informazioni la versione installata. Alzare `APP_PLAY` ogni volta che Lorenzo promuove una versione nuova al test chiuso.

## Proposte della sera e bacheca Trello (22/11/2026, aggiornato il 27/11/2026)
- L'elenco delle funzioni è la bacheca Trello "App Risparmio – Funzioni future" (https://trello.com/b/aGodCpfx/app-risparmio-funzioni-future), che sostituisce `store/PROPOSTE.md`. Liste: 💡 Idee nuove (scrive Lorenzo) → 📋 In coda (la prima è la prossima; l'ordine lo decide Lorenzo trascinando) → 🔨 In lavorazione → 👀 Da provare → ✅ Fatte; più 🧊 Da valutare / in pausa. Regole nella scheda "📌 Come funziona".
- Lun/mer/ven alle 20:42 l'attività programmata "Proposta della sera" (in questa sessione, con il connettore Trello della sessione): smista le schede nuove di Idee nuove (descrizione, impatto sui tester, posto in coda con un commento sul perché; domanda nei commenti se non è chiara; 🧊 se da rimandare), poi sviluppa la PRIMA scheda della coda su un ramo `proposte/<nome>` (mai su `prossima`), la sposta in In lavorazione e poi in Da provare con il link all'anteprima separata (https://claude.ai/artifact/UjdPaXkEgK8fKwir4JfDNh), impatto e riga per NOVITA. Se una scheda è ancora in Da provare non ne inizia un'altra. Dal 14/12/2026 c'è anche la lista 🐞 Problemi (scrivi qui), prima di Idee nuove: i problemi non gravi scritti da Lorenzo, guardati PRIMA delle idee e corretti con precedenza sulla coda (stesso giro: ramo, anteprima, ok). Dopo l'"ok" di Lorenzo unisce a `prossima` e sposta la scheda in Fatte. Mai compilare Android (schede 📱: solo preparare).

## Spese essenziali ed extra (22/11/2026, scelta di Lorenzo)
- Automatico (predefinito, `S.essMode` 'auto' | 'cat'): extra = quello che va oltre le proprie abitudini. Gruppi casa e finanza (e ricorrenti non di svago) sempre essenziali; tutte le altre voci, svago compreso, con la spesa di base; senza storico (meno di 3 mesi) vale la vecchia regola per categoria (`essOld`). `essBase` = 30° percentile della spesa mensile della voce nei 12 mesi prima (servono 3 mesi, altrimenti tutto essenziale); oltre la base è extra. `essSplit(ym)` dà essenziali/extra per voce; `stats().disc` è l'extra.
- Revisione mensile attiva e facoltativa (`essAskHTML`): spese "fuori dal tuo solito" (`essOutliers`: confronto con la stessa nota, poi sottocategoria, poi categoria; > 1,5× e almeno 5 € in più) → si chiede solo della **parte in più** (es. dolce e amaro nella cena settimanale): "Un extra" salva l'importo in più in `S.ess.tx[id]` (numero), "Normale per me" = 'e'; base della voce → Meno/Giusta/Di più (`S.ess.base`). Deciso con Lorenzo il 22/11/2026: mai classificare la spesa intera.
- Niente classificazione da fare a ogni spesa: Lorenzo la ritiene non sostenibile.

## Cosa ti è aumentato, quanto e quante volte (24/12/2026, al posto de «La tua inflazione»)
- Deciso con Lorenzo dopo aver rifatto più volte l'inflazione personale (ramo `proposte/inflazione`): solo quello che si può verificare e che serve a chi usa l'app. Niente percentuale d'inflazione dell'utente: dagli importi non si separano prezzo e quantità (la spesa media per volta, provata con famiglie simulate, sbaglia di oltre 10 punti).
- Tutte e due le schede seguono SEMPRE i due periodi scelti in Confronta, scritti anche dentro la scheda (Lorenzo: altrimenti non si capisce cosa confrontano). Se non c'è nessun aumento si vedono comunque le spese controllate, con «uguale».
- `aumenti(A, B)`: spese fisse, ultimo prezzo pagato in A contro ultimo pagato in B, con l'effetto in un anno. Mensili con `priceChains` (la stessa di `priceUp`), annuali con l'ultimo pagamento nei 12 mesi fino alla fine di ogni periodo (`AUM_ANNO`). Mai dove conta il consumo (`INFL_NO`, `INFL_NOS`), rispetta `S.priceNo`. Un importo più alto può essere un piano diverso scelto dall'utente: si dice «costa di più», mai «ti hanno aumentato».
- `carrDati`/`carrHTML` (`CARR`): alimentari, carburante, ristoranti: al mese, volte, ogni volta nei due periodi. L'Istat (`ISTATC`, `istatGr`) è solo un paragone, scritto come tale, e compare solo se i periodi sono distanti almeno un anno. Nel PDF i periodi li sceglie `dueP` (12 mesi contro 12, o 6 o 3).
- I numeri della riga `const ISTATC` li scrive solo `python3 sorgente/prezzi.py`, mai a mano. Una routine li aggiorna ogni 3 mesi in silenzio: niente fumetto NEWS, niente riga in NOVITA, nessun messaggio. Test: `13-inflazione.js`.

## Resoconto PDF (19/11/2026)
- Tre livelli: Sintetico (2 pagine), Completo, Approfondito; niente più elenco dei movimenti, solo analisi e considerazioni. `exportPDF(mode, level, opt)` con level 's'|'c'|'a' e opt {from, to, label, anon}; scelta in `pdfPop` (periodo, mese a scelta, cifre nascoste). Dentro `exportPDF` curYM/today indicano la fine del periodo (`_curYM` è la data vera). Impaginazione a più passate: un capitolo va a pagina nuova solo se non entra.
- Confronto (22/11/2026): `exportCompare(A, B, {level, anon})`, scelto in `pdfPop` con "Confronta con un altro periodo"; periodi di lunghezza diversa → medie al mese; le differenze stanno sui grafici (`vpair` sopra le barre verticali, `hpair` accanto alle orizzontali), il testo solo per l'essenziale.

- Rifatto il 22/12/2026 con Lorenzo: verticali per i confronti (`pdfPairs`, usato anche da `exportCompare`, differenza in euro), orizzontali solo per gli elenchi; niente grafici o frasi ripetute (un solo grafico del patrimonio, «Cos'altro dicono i numeri» senza i punti chiave); essenziali = «la tua spesa di sempre»; capitolo «Cosa ti è aumentato» nell'Approfondito. `build(HT, tight)`: prima misura i capitoli, poi impagina; gli spazi stretti si usano solo se risparmiano una pagina. Test: `11-pdf.js`.

## Monte Carlo (22/11/2026)
- Simulatore: `mcRun` (accumulo, 1.000 scenari, rendimenti log-normali con volatilità del profilo `MC_VOL`), `mcDraw` (durata di un capitale con prelievi che crescono con l'inflazione), `mcFan` (ventaglio con i valori p10/p50/p90 scritti sul grafico). Seme fisso per gli stessi dati (`MC_SEED`, "Ripeti con 1.000 scenari nuovi" lo cambia). Spiegazione del metodo nella scheda. Nel PDF Approfondito capitolo "Il futuro in 1.000 scenari".

## Vita virtuale, il gioco (22/12/2026, scelte di Lorenzo)
- Sorgente: `sorgente/vita-virtuale/gioco.js`, inserito nella pagina da `build_pwa.py` e `anteprima.py` al posto di `/*__VITA__*/`. Vive in un riquadro isolato (shadow DOM); partita in `b4f-vita-1` e avviso in `b4f-vita-x`, fuori da `S` e dal backup. Test: `08-vita.js`. Ha una scheda sua: Palestra → Vita virtuale (`renderGame`), chiesta da Lorenzo il 22/12; le ultime 8 vite in `b4f-vita-x`.
- Regole: nessun giudizio sulle scelte; colloqui senza fortuna, con spiegazione; si impara soprattutto lavorando (70-20-10); da Sara con 380 € si può arrivare indipendenti a 30 anni, ma è raro; chi si concede tutto ci arriva anni dopo o mai, dire sempre no abbassa la serenità; stagioni sempre diverse; finale con i perché e il richiamo alla vita vera.
- Risparmio automatico: a ogni stagione si vede comunque dove vanno i soldi e si può cambiare o tornare a dividerli a mano (Lorenzo, 22/12: altrimenti non resta in testa). Solo Giulia ha un figlio (`figlio()`), finché ha 18 anni: mai dedurlo da `G.fi`, che contiene anche il gatto.
- Prima volta (23/12/2026: la compagna di Lorenzo non capiva cosa fare): la persona spiega il gioco mentre si gioca, `G.g` = passo, una volta sola (`b4f-vita-g`). La frase della guida SOSTITUISCE il testo, non si aggiunge: pulsanti e barattoli devono vedersi subito. I numeri in alto compaiono uno alla volta. Niente pagine di istruzioni. La scheda dice cosa si fa e lo scopo (realizzare i sogni, non dipendere più dallo stipendio): mai frasi vaghe come «fin dove riesci a portarla». Test: `17-vita-inizio.js`.
- Musica e suoni (24/12/2026, Lorenzo: «è troppo silenziosa»): oggetto `SO` in `gioco.js`, tutto calcolato con WebAudio, nessun file. La musica cambia con stagione e momento del giorno; un suono per ogni cosa (`SU`), mai due insieme: vince quello con più peso. Parte solo dopo un tocco, si ferma uscendo o cambiando app. Due pulsanti in alto, musica e suoni separati, scelta in `b4f-vita-s` (fuori da `S` e dal backup). Test: `20-vita-suoni.js`.
- Avviso «ti aspetta» solo nell'app Android, solo se chiesto dalla pausa, mai nel giorno in cui si è giocato.

## Registra veloce (22/12/2026, scelte di Lorenzo)
- Nel tasto + (`sayPanel`), sopra le scorciatoie di sempre che non cambiano posto: spese frequenti (`sayFreq`, da categoria e sottocategoria), domande ai propri dati (`askRun`, con Indietro a ogni passo, anche dal tasto del telefono: `DIALB`), «Se lo compro?» (`buyPop`, `buyRows`). Niente si salva senza conferma.
- Tutto sul telefono, niente servizi esterni. Se una domanda non si capisce lo si dice: mai una risposta inventata. Test: `16-registra-veloce.js`.
- Provata e tolta: la spesa scritta o dettata («benzina 40»), per Lorenzo più lenta dell'inserimento normale.
- Scartate da Lorenzo: confronto con il saldo della banca (gli adeguamenti comprendono gli investimenti), «Cosa arriva», «Annulla» dopo l'eliminazione. «Io e il mio lavoro» in pausa (ramo `proposte/skill`): troppo schematico e noioso.

## Quanto mi manca, cambiare vita, senza stipendio, prezzi aumentati (24/12/2026)
- Dentro il Simulatore del futuro (scelta di Lorenzo del 24/12): quattro schede `futTabs`, la prima è `sim`, le altre `futuro` con `R.v` manca, vita, stip. Una sola voce nei Pilastri e nel menu. Conto unico `futPlan`: euro di oggi, soldi fino a 95 anni, rendimento oltre l'inflazione (2%), pensione che scende se si smette prima (contributi). Oltre l'età della pensione niente data: si mostra quanto ci sarebbe al mese. Comprare casa (`futCasa`): di tuo si mette quello che c'è, il resto è mutuo; oltre l'80% del prezzo si dice quanto manca; affitto tolto preso dai movimenti (`futAff`); le rate sono fisse e si sgonfiano con l'inflazione (`FU_INF`). Grafici (24/12, chiesto da Lorenzo): sempre in cima alla scheda, visibili senza scorrere, e si leggono col dito (`futDito`, `futLeggi`) e una ✕ toglie la selezione (`futDico`); in «Quanto manca» un cursore prova un'altra età (`futPlan` con `at`, `fine` = quando finiscono i soldi). La curva arriva sempre all'età finale (`S.fut.fin`, 95) perché il conto cerca la prima età in cui i soldi bastano fino a lì: va sempre spiegato. I cursori ridisegnano solo grafico e testi, mai se stessi. `S.fut` tiene età, pensione e ipotesi; entrate e spese dalla media degli ultimi 12 mesi interi, senza i mesi quasi vuoti (`futBase`).
- `priceUp`: aumento = stesso prezzo almeno 3 volte e poi più alto, senza note, mai dove conta il consumo (`INFL_NO`, `INFL_NOS`); avviso nel coach e in Ricorrenti. `priceAsk`: per le ricorrenti ferme da un anno una domanda all'anno, mai per mutui e rate. Risposte in `S.priceNo`. Test: `18-futuro.js`.

## Grafici da toccare (24/12/2026, chiesto da Lorenzo)
- Le etichette `title` si vedono solo col mouse: sul telefono ogni grafico nel tempo si legge toccandolo, con la cifra sopra (`futDico`) e la ✕ per tornare com'era. Nelle pagine e schede che scorrono di lato solo tocco (`futTocca`, mai trascinamento, altrimenti si perde lo scorrimento); dove non si scorre anche trascinamento (`futDito`). Quando ha senso, un collegamento apre i movimenti (`data-cal`, `data-stm`, `dnp$`). Restano fermi di proposito: barre di avanzamento, indice di benessere, PDF. Test: `19-grafici.js`.

## Confronta (24/12/2026)
- Una scheda di sintesi in due pagine da scorrere, grafici e non frasi (Lorenzo): entrate, uscite e risparmio in colonne con le cifre sopra; poi «Dove sono andate le entrate», una colonna per periodo divisa in essenziali, extra e risparmio; poi «Cosa ti è aumentato» e «Quanto e quante volte» quando hanno i numeri; poi le voci ordinate per quanto sono cambiate (`voci`: destra in più, sinistra in meno, stessa scala), con le due barre e i movimenti solo aprendole. Niente cerchi (tolti con Lorenzo: due cerchi non si confrontano a occhio): aprendo una voce una riga dice se si è speso più volte o di più ogni volta (`volte`), mai per spese fisse, ricorrenti o con rimborsi. La somma delle voci deve dare la differenza totale: nessuna voce sparisce in silenzio. Il PDF di confronto è a parte (`exportCompare`).

## Garanzie e resi (22/12/2026, senza foto per scelta di Lorenzo)
- Elenco a parte `S.gar` (nel backup), collegato alla spesa con `tx` o inserito a mano; schermata `gar` accanto ai Rinnovi. La riga nella spesa compare solo per `garCat` sopra i 50 €. Le date le conferma sempre l'utente. Avvisi in Home (Oggi, coach) 3 giorni prima del reso e 30 prima della garanzia.
- Notifica nella data giusta: serve la prossima versione Android (campo `giorno` in `Promemoria.java`, `remindersDate()`), preparata e non compilata. La pagina la usa solo se c'è: le versioni di prima ripeterebbero l'avviso ogni giorno.

## Abbonamenti da riconoscere (22/12/2026)
- Lorenzo non scrive MAI le note: nessuna funzione può dipendere solo dalla nota. `subFind` lavora su categoria, sottocategoria, importo e giorno (nota facoltativa); 2 mesi per Abbonamenti, 3 per le altre, più gli annuali. L'esito è sempre scritto in Ricorrenti. Test: `12-abbonamenti.js`.

## Linguaggio dei testi (coach, suggerimenti, obiettivi)
- Mai frasi che sembrino consigli finanziari o ordini ("fai questo", "sposta questo", "riduci", "imposta un bonifico"): l'app descrive i dati e le conseguenze ("al ritmo attuale…", "servirebbero…", "con il 30% in meno…"), la scelta resta all'utente.
- Niente budget né regole tipo 50/30/20: Lorenzo lavora con la **capacità di risparmio** (entrate − spese essenziali) e con il confronto con se stessi (mese scorso, propria media, propri record), deciso il 19/11/2026.
- I numeri del mese in corso sono reali a oggi; i movimenti programmati compaiono solo come previsione, dichiarata come tale.

## Dove stanno le cose
- Sorgente unica: `sorgente/fin-app.html` → `python3 sorgente/build_pwa.py` genera `index.html` e `sw.js`.
- Anteprima per Lorenzo (artifact https://claude.ai/artifact/SKGYXcdzEhsYz7Btngm8hq): `python3 sorgente/anteprima.py <file.html>` e poi pubblicare quel file sull'artifact (le immagini della guida `guida/` sono già caricate lì).
- Pacchetto Android e rilasci: `android/`, `store/ANDROID.md`, workflow `.github/workflows/android.yml`.
- Testi Play Store e tester: `store/SCHEDA-PLAY.md`, `store/POST-TESTER.md`.
- Link nei testi pubblici (video, post, descrizioni): sempre sia Play Store (Android) sia versione web (iPhone), vedi `store/LINK.md` (deciso il 17/11/2026).
- Mai inserire nel repository chiavi, keystore o password; non usare l'email personale di Lorenzo (usare buddyforfree@gmail.com).
