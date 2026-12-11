/**
 * Sales content per masterclass (moved verbatim from the legacy
 * workshop-detail.tsx so server pages can use it).
 */
import type { Workshop } from "./workshops";

export type MasterclassModule = { num: string; title: string; body: string };
export type MasterclassFaq = { q: string; a: string };

export type MasterclassContent = {
  domain: string;
  hook: string;
  trainerHeadline: string;
  trainerPitch: string;
  whatYouLearn: string;
  modules: MasterclassModule[];
  outcomes: string[];
  forWho: string[];
  notFor: string[];
  included: string[];
  faq: MasterclassFaq[];
  finalHook: string;
};

export const CONTENT: Record<string, MasterclassContent> = {
  "master-functional-bulgarian": {
    domain: "Functional × Bulgarian",
    hook: "Il metodo bulgaro non è un esercizio. È un sistema. Chi lo conosce davvero allena diversamente.",
    trainerHeadline: "Ivan Ivanov",
    trainerPitch:
      "Ivan Ivanov, Founder e President di Suples, è uno dei riferimenti internazionali del metodo bulgaro applicato al functional training. Ha codificato il Bulgarian Bag Training System che oggi è standard a livello globale.",
    whatYouLearn:
      "Due giornate intensive in cui Ivan Ivanov smonta il metodo bulgaro e mostra come integrarlo nel functional training avanzato. Niente teoria astratta — solo pattern, protocolli e applicazione pratica.",
    modules: [
      {
        num: "01",
        title: "Filosofia del metodo bulgaro",
        body: "Origini, principi e perché oggi è il riferimento per chi lavora con il carico massimale ad alta frequenza.",
      },
      {
        num: "02",
        title: "Pattern motori e tecnica avanzata",
        body: "I fondamentali della tecnica bulgara: dal massimale quotidiano alla ripetizione perfetta sotto stress.",
      },
      {
        num: "03",
        title: "Macebell + Clubbell",
        body: "Strumenti, progressioni e protocolli con i tool che hanno ridefinito il functional training a livello mondiale.",
      },
      {
        num: "04",
        title: "Programmazione del massimale",
        body: "Come strutturare un programma bulgaro per atleti, clienti avanzati e trasformazione di alto livello.",
      },
      {
        num: "05",
        title: "Adattamento al cliente",
        body: "Modulazione del metodo per livelli diversi: dal principiante motivato all'atleta di prestazione.",
      },
    ],
    outcomes: [
      "Costruire un programma bulgaro completo da zero",
      "Padroneggiare i pattern di Macebell e Clubbell",
      "Modulare il carico massimale ad alta frequenza",
      "Integrare il metodo nel functional training reale",
      "Avere uno strumento d'élite in più nel tuo arsenale",
    ],
    forWho: [
      "Personal trainer che vogliono uno strumento d'élite in più",
      "Atleti di forza e functional che cercano profondità tecnica",
      "Coach che lavorano con clientela motivata e avanzata",
    ],
    notFor: [
      "Chi cerca solo schede pronte all'uso",
      "Chi non ha mai lavorato con carico significativo",
    ],
    included: [
      "1-2 giornate in presenza con Ivan Ivanov",
      "Materiale didattico digitale completo",
      "Schede e protocolli operativi",
      "Attestato di partecipazione Lacertosus Academy",
      "Accesso al network alumni",
    ],
    faq: [
      {
        q: "Servono prerequisiti tecnici?",
        a: "Una buona base di functional training è consigliata. Il master è pensato per professionisti già attivi nel settore.",
      },
      {
        q: "Posso acquistarlo se sono iscritto al pack PRO/ELITE?",
        a: "I pack PRO ed ELITE includono già 2 masterclass a scelta tra le 8. Se sei iscritto, contattaci per la selezione.",
      },
      {
        q: "Il materiale è disponibile dopo l'evento?",
        a: "Sì. Ricevi tutte le slide, schede e protocolli in formato digitale alla fine della masterclass.",
      },
      {
        q: "C'è un attestato?",
        a: "Riceverai un attestato di partecipazione Lacertosus Academy, valido come crediti formativi nel settore.",
      },
    ],
    finalHook:
      "Bulgarian + Functional: la combinazione che separa il PT generico dallo specialista riconoscibile.",
  },
  "master-strength": {
    domain: "Strength Avanzato",
    hook: "Il massimale non è un test. È il risultato di una preparazione invisibile fatta bene.",
    trainerHeadline: "Andrea Quarto",
    trainerPitch:
      "Atleta della Nazionale Italiana di Para Powerlifting, ex Ufficiale Incursore e coach ufficiale di Stato Maggiore Marina Militare. Imprenditore nel fitness con vent'anni sul campo nei massimali tecnici e nella preparazione alla forza ai massimi livelli.",
    whatYouLearn:
      "Una o due giornate dedicate alla forza nel suo significato più operativo: tecnica, programmazione e gestione del massimale. Per chi non vuole improvvisare schede di forza con il proprio cliente top.",
    modules: [
      {
        num: "01",
        title: "Fisiologia della forza",
        body: "Cosa succede nel corpo durante il massimale e come le variabili di programmazione cambiano l'output reale.",
      },
      {
        num: "02",
        title: "Tecnica nei tre fondamentali",
        body: "Squat, panca e stacco: dettagli tecnici che fanno la differenza sotto carico massimale.",
      },
      {
        num: "03",
        title: "Programmazione settimanale",
        body: "Microcicli, macrocicli e periodizzazione dell'atleta di forza dal principiante al gareggiante.",
      },
      {
        num: "04",
        title: "Strategie di gara",
        body: "Tapering, gestione del peak e mental toughness per il giorno della pedana.",
      },
    ],
    outcomes: [
      "Programmare microcicli e macrocicli di forza con padronanza",
      "Gestire la tecnica del cliente nei massimali",
      "Adattare il programma per clientela diversa (PT, sportivo, agonista)",
      "Pianificare un peak week e un tapering efficaci",
      "Allenare la mente oltre al corpo nel massimale",
    ],
    forWho: [
      "PT che lavorano con clientela amante della forza",
      "Allenatori di sport di forza (powerlifting, weightlifting)",
      "Coach S&C che vogliono raffinare i protocolli di massimale",
    ],
    notFor: [
      "Chi non ha mai gestito massimali con un cliente",
      "Chi cerca solo bodybuilding estetico",
    ],
    included: [
      "1-2 giornate con Andrea Quarto",
      "Schede di programmazione e fogli operativi",
      "Materiale didattico completo",
      "Attestato di partecipazione",
      "Accesso al network alumni",
    ],
    faq: [
      {
        q: "Devo essere un atleta di forza?",
        a: "No. Il master è pensato per chi allena, non per chi gareggia. Se gareggi è comunque un'esperienza di alto valore.",
      },
      {
        q: "Posso applicare quanto imparato anche a sport non di forza?",
        a: "Sì. La forza è la base di ogni preparazione fisica avanzata: i protocolli sono trasferibili in moltissimi contesti.",
      },
      {
        q: "Riceverò materiale operativo?",
        a: "Sì. Ti vengono forniti template di programmazione e schede pronte da personalizzare.",
      },
    ],
    finalHook:
      "Smetti di improvvisare i massimali. Programmali come un atleta olimpico.",
  },
  "master-calcio": {
    domain: "Performance Calcio",
    hook: "Cosa fa la differenza tra un campo di Serie A e una squadra qualunque? La cura ossessiva del dettaglio fisico — ogni allenamento, ogni giorno.",
    trainerHeadline: "Luca Collino",
    trainerPitch:
      "Sport Therapist della Juventus, specializzato nella prevenzione, nel recupero e nel ritorno alla massima performance dei calciatori d'élite. Vive ogni giorno la riatletizzazione e la cura del dettaglio fisico nel calcio professionistico.",
    whatYouLearn:
      "Una giornata in cui Luca Collino smonta il modello di prevenzione, recupero e ritorno alla performance del calciatore d'élite, esattamente come si lavora in un top club di Serie A.",
    modules: [
      {
        num: "01",
        title: "Cosa prevenire: gli infortuni più frequenti nel calcio",
        body: "Excursus bibliografico sugli infortuni tipici del calciatore: incidenza, meccanismi, fattori di rischio.",
      },
      {
        num: "02",
        title: "Come prevenire: strategie efficaci",
        body: "Warm-up strutturato, forza, propriocezione, screening, anamnesi. La parte pratica che riduce davvero gli stop.",
      },
      {
        num: "03",
        title: "Riabilitare in palestra: le fasi del percorso",
        body: "Dal controllo del dolore al ritorno alla corsa. Criteri di progressione, non solo tempi fissi.",
      },
      {
        num: "04",
        title: "Gestione del carico nel rientro in squadra",
        body: "Come reinserire il giocatore senza ricadute: RPE, GPS, microcicli, comunicazione con lo staff. Il ponte tra return to play e return to performance.",
      },
      {
        num: "05",
        title: "Esempi pratici ed esperienza sul campo",
        body: "Casi reali dall'esperienza in Juventus FC: cosa funziona, cosa fallisce, cosa replicare nei propri contesti.",
      },
      {
        num: "06",
        title: "Take home message",
        body: "I principi operativi da portare a casa: cosa cambia da lunedì nei tuoi protocolli di prevenzione, riabilitazione e gestione del carico.",
      },
    ],
    outcomes: [
      "Costruire un microciclo settimanale di livello professionistico",
      "Implementare protocolli di prevenzione muscolare e tendinea",
      "Strutturare un percorso di riatletizzazione efficace",
      "Replicare metodologie di un top club nei tuoi contesti",
      "Coordinarsi efficacemente con uno staff tecnico",
    ],
    forWho: [
      "Preparatori atletici di squadre di calcio (giovanili → Serie A)",
      "PT e fisioterapisti che lavorano con calciatori individualmente",
      "Coach S&C che vogliono entrare nel calcio professionistico",
    ],
    notFor: [
      "Chi non ha alcun contatto con il mondo del calcio",
      "Chi cerca esercitazioni tecnico-tattiche",
    ],
    included: [
      "1 giornata con Luca Collino",
      "Template di microciclo settimanale (livello professionistico)",
      "Slide e materiali operativi",
      "Q&A diretto su casi reali",
      "Attestato di partecipazione Lacertosus Academy",
    ],
    faq: [
      {
        q: "Devo lavorare in una squadra professionistica?",
        a: "No. I principi sono trasferibili a tutti i livelli, dal settore giovanile al professionismo.",
      },
      {
        q: "Quanto è pratico vs teorico?",
        a: "Almeno il 60% è pratico/casistica. L'approccio è quello del campo, non quello accademico.",
      },
      {
        q: "Si può chiedere un parere su casi propri?",
        a: "Sì, c'è una sessione Q&A finale dove i partecipanti possono portare casi reali.",
      },
      {
        q: "Va bene anche per chi prepara altri sport di squadra?",
        a: "Molti principi del calcio top sono trasferibili. È un master molto utile anche per chi lavora in basket, pallavolo e rugby di squadra.",
      },
    ],
    finalHook:
      "Una giornata con lo Sport Therapist della Juventus vale anni di letture sulla preparazione fisica del calcio.",
  },
  "master-volley": {
    domain: "S&C Pallavolo",
    hook: "Nella pallavolo di alto livello vince chi programma. Il lavoro atletico giusto, nel momento giusto della stagione.",
    trainerHeadline: "Oscar Berti × Giuseppe Ferruccio",
    trainerPitch:
      "Oscar Berti è Strength & Conditioning Coach di Modena Volley (SuperLega) e della Nazionale Italiana di Pallavolo, uno dei riferimenti italiani della preparazione fisica nella pallavolo di alto livello. Giuseppe Ferruccio è CEO e founder di GF4 Sport Academy, realtà dedicata alla preparazione fisica e allo sviluppo atletico nella pallavolo. Insieme portano in aula il lavoro di campo del vertice e il modello di sviluppo dell’atleta.",
    whatYouLearn:
      "Una giornata a due voci sul lavoro atletico e sulla programmazione nella pallavolo di alto livello: come si costruisce la forza esplosiva, come si distribuisce il carico nella stagione, come si sopravvive a un doppio impegno (club + nazionale) e come si sviluppa l’atleta nel lungo termine.",
    modules: [
      {
        num: "01",
        title: "Modello fisico del pallavolista moderno",
        body: "Demand di salto, rapidità e resistenza alla forza. Profili per ruolo (palleggiatore, opposto, centrale, banda, libero).",
      },
      {
        num: "02",
        title: "Forza esplosiva e potenza",
        body: "Pliometria avanzata, lavoro in catena cinetica e progressioni per la massima espressione di salto.",
      },
      {
        num: "03",
        title: "Tecnica di salto",
        body: "Jump training: fondamentali, errori comuni, progressioni dal lineman al fuoriclasse.",
      },
      {
        num: "04",
        title: "Programmazione stagionale",
        body: "Pre-season, in-season, peaking sui playoff. Come distribuire il carico nelle 40+ settimane.",
      },
      {
        num: "05",
        title: "Gestione del doppio impegno",
        body: "Atleti convocati in nazionale: protocolli di gestione del carico, recupero e prevenzione.",
      },
    ],
    outcomes: [
      "Programmare una stagione completa di pallavolo S&C",
      "Costruire un piano di pliometria e jump training",
      "Gestire il carico su 40+ settimane di stagione",
      "Implementare protocolli di prevenzione articolare",
      "Comunicare con coach tecnico in modo efficace",
    ],
    forWho: [
      "Preparatori atletici di squadre di pallavolo (giovanili → SuperLega)",
      "Coach S&C in sport con componente di salto",
      "PT che lavorano con pallavoliste individualmente",
    ],
    notFor: [
      "Chi cerca esercitazioni di tecnica pallavolistica",
      "Chi non ha contatto con sport di salto",
    ],
    included: [
      "1 giornata con Oscar Berti e Giuseppe Ferruccio",
      "Template di programmazione stagionale",
      "Slide e materiali operativi",
      "Q&A su casi reali dei partecipanti",
      "Attestato di partecipazione",
    ],
    faq: [
      {
        q: "Devo lavorare in pallavolo professionistica?",
        a: "No. I contenuti sono pensati per chi opera dai settori giovanili alle massime categorie.",
      },
      {
        q: "I protocolli sono applicabili al beach volley?",
        a: "Molti principi sono trasferibili al beach. La differenza è soprattutto nelle superfici e nella demand condizionale.",
      },
      {
        q: "Come si concilia salto + forza?",
        a: "Tema centrale del master: come dosare carico massimale e pliometria nella stessa settimana.",
      },
      {
        q: "Vale anche per il basket?",
        a: "Diverse metodologie sono trasferibili. È un master utile anche per S&C di sport con componente di salto verticale.",
      },
    ],
    finalHook:
      "Imparare l'S&C dalla pallavolo italiana di SuperLega è un vantaggio competitivo immediato.",
  },
  "master-tennis": {
    domain: "Performance Tennis",
    hook: "Il tennis moderno si gioca al limite della performance fisica. Forza, esplosività, velocità e recupero fanno la differenza tra Top 100 e Top 10.",
    trainerHeadline: "Dragoljub Kladarin × Leandro Mosconi",
    trainerPitch:
      "Dragoljub Kladarin è il preparatore atletico di Alejandro Davidovich Fokina, Leandro Mosconi quello di Daniil Medvedev. Due professionisti che lavorano ogni settimana sul corpo di tennisti del circuito ATP, dentro la stagione vera: tornei, viaggi, recuperi compressi.",
    whatYouLearn:
      "Una giornata dentro il modello fisico del tennista moderno: forza esplosiva, cambi di direzione, gestione del carico in una stagione che non finisce mai e prevenzione degli infortuni tipici della racchetta.",
    modules: [
      {
        num: "01",
        title: "Modello fisico del tennista moderno",
        body: "Demand condizionale di un match: scambi, recuperi, durata media dei rally. Profilo bioenergetico del tennista d'élite.",
      },
      {
        num: "02",
        title: "Forza, potenza ed esplosività",
        body: "Trasferire forza in racchetta e in spostamento. Pliometria, lavoro elastico-reattivo e potenza specifica.",
      },
      {
        num: "03",
        title: "Agilità e cambi di direzione",
        body: "Sviluppo della reattività multidirezionale e dell'efficienza nei cambi di direzione tipici del tennis.",
      },
      {
        num: "04",
        title: "Programmazione in stagione continua",
        body: "Gestione del carico in un calendario senza vere off-season: blocchi, tapering pre-torneo e recupero post-match.",
      },
      {
        num: "05",
        title: "Prevenzione infortuni del tennista",
        body: "Spalla, gomito, schiena e ginocchio: protocolli di prevenzione e ritorno al campo dopo gli infortuni più tipici.",
      },
    ],
    outcomes: [
      "Profilare la preparazione fisica del tennista per livello e fase",
      "Programmare forza, potenza e cambi di direzione tennis-specifici",
      "Gestire il carico in una stagione senza vere off-season",
      "Implementare protocolli di prevenzione per spalla e gomito",
      "Replicare un modello applicato su tennisti d'élite internazionali",
    ],
    forWho: [
      "Preparatori atletici di tennisti agonisti e pro",
      "Coach tecnici che vogliono integrare S&C nel piano del giocatore",
      "PT che lavorano con tennisti amatori avanzati",
    ],
    notFor: [
      "Chi cerca lezioni di tecnica tennistica",
      "Chi non ha contatto con sport con racchetta",
    ],
    included: [
      "1 giornata con Dragoljub Kladarin e Leandro Mosconi",
      "Template di programmazione stagionale per tennisti",
      "Schede di prevenzione spalla, gomito e ginocchio",
      "Slide e materiali operativi",
      "Attestato di partecipazione",
    ],
    faq: [
      {
        q: "Devo lavorare con tennisti pro per partecipare?",
        a: "No. I contenuti sono pensati per chi opera dal livello agonistico nazionale fino al circuito internazionale.",
      },
      {
        q: "Si parla anche di padel?",
        a: "Molti principi di S&C sono trasferibili al padel. Le differenze specifiche verranno richiamate dove rilevanti.",
      },
      {
        q: "I template sono adattabili al singolo atleta?",
        a: "Sì, sono progettati per essere personalizzati su livello, calendario gare e profilo individuale.",
      },
      {
        q: "Vale anche per i settori giovanili?",
        a: "Assolutamente sì. Una parte del master è dedicata al lavoro di sviluppo nei giovani tennisti.",
      },
    ],
    finalHook:
      "Una giornata con chi prepara fisicamente i tennisti del circuito ATP: un livello di metodo difficile da trovare altrove.",
  },
  "master-running": {
    domain: "Triathlon & Endurance",
    hook: "Tre discipline, un solo atleta. Nella lunga distanza vince chi sa allenarle come un sistema unico.",
    trainerHeadline: "Ivan Pelizzari",
    trainerPitch:
      "Istruttore Triathlon FITRI, Allenatore Triathlon FITRI, Allenatore Specialista lunghe distanze Triathlon FITRI, Tecnico Nazionale Triathlon FITRI (Commissione Nazionale AGE GROUP), Allenatore IRONMAN COACH, Preparatore atletico primo e secondo liv. CONI",
    whatYouLearn:
      "Swim, bike & run nel triathlon di lunga distanza: la fisiologia delle tre discipline, il ruolo della forza nell'endurance e il bike fitting come leva di performance.",
    modules: [
      {
        num: "01",
        title:
          "La fisiologia del nuoto, bike e corsa nel triathlon di lunga distanza",
        body: "Come rispondono i tre gesti sul piano metabolico e neuromuscolare: soglie, zone, costo energetico e gestione dell'intensità sulle lunghe distanze.",
      },
      {
        num: "02",
        title:
          "L'importanza della forza nell'endurance e nel triathlon di lunga distanza",
        body: "Perché la forza non toglie tempo all'endurance ma lo protegge: quando inserirla, con quali carichi e come integrarla nel volume delle tre discipline.",
      },
      {
        num: "03",
        title:
          "Il bike fitting e l'importanza di una corretta posizione in sella",
        body: "Posizione in sella, aerodinamica e comfort sulle lunghe distanze: come una regolazione corretta cambia potenza espressa, economia e capacità di correre dopo la bici.",
      },
    ],
    outcomes: [
      "Leggere la fisiologia di nuoto, bici e corsa come un unico sistema",
      "Dosare intensità e volume nel triathlon di lunga distanza",
      "Inserire la forza nel piano dell'endurance senza interferenze",
      "Riconoscere gli errori di posizione in sella che costano performance",
      "Impostare il lavoro di un atleta verso una gara long distance",
    ],
    forWho: [
      "Coach e preparatori di triatleti e atleti di endurance",
      "PT che seguono atleti su lunghe distanze",
      "Triatleti e atleti endurance avanzati che vogliono capire il metodo",
    ],
    notFor: [
      "Chi cerca workout generici di condizionamento",
      "Chi non lavora con sport di endurance",
    ],
    included: [
      "1 giornata con Ivan Pelizzari",
      "Riferimenti pratici per la programmazione swim/bike/run",
      "Criteri operativi di bike fitting e posizione in sella",
      "Slide e materiali operativi",
      "Attestato di partecipazione",
    ],
    faq: [
      {
        q: "Bisogna essere triatleti per partecipare?",
        a: "No. Il master è pensato anche per coach e preparatori che seguono atleti di endurance senza gareggiare loro stessi.",
      },
      {
        q: "Vale anche per chi lavora solo con la corsa o solo con il nuoto?",
        a: "Sì. La fisiologia e il lavoro di forza vengono trattati disciplina per disciplina, poi integrati nel modello del triathlon.",
      },
      {
        q: "Il bike fitting è teorico o pratico?",
        a: "Si parte dai criteri di valutazione della posizione in sella per arrivare alle correzioni applicabili sull'atleta.",
      },
      {
        q: "Si parla anche di distanze olimpiche e sprint?",
        a: "Il focus è la lunga distanza, ma i principi fisiologici e di forza sono trasferibili alle distanze più brevi.",
      },
    ],
    finalHook:
      "Una giornata con un Tecnico Nazionale Triathlon F.I.T.R.I. e IRONMAN Coach: il metodo con cui si preparano davvero le lunghe distanze.",
  },
  "master-rugby": {
    domain: "S&C Rugby",
    hook: "Il rugby è il gioco fisico più complesso da preparare: forza pesante, contatto, sprint, resistenza. Niente improvvisazione.",
    trainerHeadline: "Faculty in definizione",
    trainerPitch:
      "Stiamo finalizzando la faculty con preparatori atletici di livello internazionale nel rugby. Annunceremo il roster appena confermato.",
    whatYouLearn:
      "Una giornata sul modello fisico del rugbista moderno: forza, sprint, contatto, prevenzione. Per chi lavora già nel rugby o vuole entrarci con metodo.",
    modules: [
      {
        num: "01",
        title: "Modello fisico del rugbista",
        body: "Profili per ruolo (mischia, mediani, ali, full back). Cosa è cambiato negli ultimi 10 anni.",
      },
      {
        num: "02",
        title: "Forza e contatto",
        body: "Programmazione della forza pesante e del lavoro contatto-specifico per i reparti.",
      },
      {
        num: "03",
        title: "Velocità e sprint",
        body: "Sviluppo della velocità in sport con cambi di direzione e contatto ripetuto.",
      },
      {
        num: "04",
        title: "Programmazione stagionale",
        body: "Pre-season, in-season, gestione del carico in una stagione lunga e fisica.",
      },
      {
        num: "05",
        title: "Prevenzione infortuni",
        body: "Protocolli di prevenzione spalla, ginocchio e collo nel rugby moderno.",
      },
    ],
    outcomes: [
      "Profilare la preparazione fisica per ruolo nel rugby",
      "Costruire un microciclo da pre-season a finale stagione",
      "Implementare protocolli di prevenzione contact-sport",
      "Programmare lo sviluppo di forza pesante e velocità",
      "Comunicare con coach tecnico e medico sportivo",
    ],
    forWho: [
      "Preparatori atletici di squadre di rugby",
      "PT che lavorano con rugbisti individualmente",
      "S&C in sport di contatto",
    ],
    notFor: [
      "Chi cerca esercitazioni tecnico-tattiche",
      "Chi non ha familiarità con sport di contatto",
    ],
    included: [
      "Master in presenza con la faculty selezionata",
      "Materiale didattico digitale completo",
      "Schede e protocolli operativi",
      "Attestato di partecipazione",
      "Accesso al network alumni",
    ],
    faq: [
      {
        q: "Quando saranno annunciati i docenti?",
        a: "Stiamo finalizzando la faculty con preparatori atletici di livello internazionale. L'annuncio è previsto nelle prossime settimane.",
      },
      {
        q: "Posso prenotarmi prima del prezzo finale?",
        a: "Sì. Lasciaci il tuo interesse: ti contatteremo appena disponibili date e prezzo definitivo.",
      },
      {
        q: "È incluso nei pack PRO/ELITE?",
        a: "Sì. Sarà tra le 8 masterclass selezionabili nei pack PRO ed ELITE.",
      },
    ],
    finalHook:
      "Iscriviti alla lista interesse: ti contatteremo per primo appena la faculty sarà confermata.",
  },
  "master-nuoto": {
    domain: "S&C Nuoto",
    hook: "Una giornata.",
    trainerHeadline: "Marco Magnani × Riccardo Aimini",
    trainerPitch:
      "Strength & Conditioning Coach specializzati nel nuoto agonistico con atleti di interesse nazionale ed internazionale. Riccardo Aimini ha fatto parte in diverse occasioni dello staff tecnico della Nazionale Italiana di Nuoto lavorando al fianco di Marco Pedoja. Tra gli atleti seguiti: Nicolò Martinenghi (Oro Olimpico Parigi 2024), Matteo Rivolta, Alessandro Pinzuti e Ludovico Viberti. Marco Magnani segue da anni atleti del nuoto agonistico e giovani velocisti emergenti come Francesco Lazzari, Davide Lazzari e Mattia Morello. Il loro approccio integra forza, condizionamento e sviluppo della performance nel lungo termine.",
    whatYouLearn:
      "Una giornata dentro il modello S&C che ha accompagnato atleti della Nazionale Italiana di Nuoto. Forza, potenza, monitoraggio del carico e periodizzazione del nuotatore agonistico.",
    modules: [
      {
        num: "01",
        title: "Modello fisico del nuotatore moderno",
        body: "Demand fisica per stile e distanza. Profilo bioenergetico, rapporto forza/velocità a secco e in vasca.",
      },
      {
        num: "02",
        title: "Forza e potenza specifica",
        body: "Lavoro di forza generale, potenza esplosiva e trasferimento al gesto natatorio. Errori più comuni e progressioni.",
      },
      {
        num: "03",
        title: "Programmazione stagionale",
        body: "Macrociclo verso campionati nazionali e internazionali. Tapering, peaking e gestione del carico nell'élite.",
      },
      {
        num: "04",
        title: "Sviluppo dei giovani talenti",
        body: "Come introdurre i giovani atleti alla preparazione atletica tra logistica, tempo, spazi e gruppi di lavoro per avere una giusta progressione.",
      },
      {
        num: "05",
        title: "Nicolò Martinenghi: il viaggio verso l'oro olimpico",
        body: "Il percorso di preparazione che ha accompagnato Nicolò Martinenghi fino all'Oro Olimpico di Parigi 2024 nei 100m rana. Decisioni operative, scelte di programmazione e gestione delle fasi chiave.",
      },
    ],
    outcomes: [
      "Costruire un programma S&C per nuotatori dalla categoria all'élite",
      "Sviluppare forza e potenza con trasferimento reale al gesto",
      "Pianificare un macrociclo stagionale verso un peaking",
      "Replicare metodologie usate sui medagliati olimpici",
      "Gestire il doppio impegno club + nazionale",
    ],
    forWho: [
      "Preparatori atletici di squadre di nuoto e sport acquatici",
      "Coach S&C che lavorano con nuotatori individualmente",
      "Allenatori tecnici che vogliono comprendere meglio il lavoro a secco",
    ],
    notFor: [
      "Chi cerca esercitazioni tecniche di nuoto",
      "Chi non ha alcun contatto con il mondo del nuoto agonistico",
    ],
    included: [
      "1 giornata con Marco Magnani e Riccardo Aimini",
      "Template di programmazione stagionale (livello professionistico)",
      "Caso studio Nicolò Martinenghi — Oro Olimpico Parigi 2024",
      "Slide e materiali operativi",
      "Attestato di partecipazione Lacertosus Academy",
    ],
    faq: [
      {
        q: "Devo lavorare in una squadra agonistica?",
        a: "No. I principi sono trasferibili a tutti i livelli, dal settore giovanile all'élite.",
      },
      {
        q: "Si parla anche di nuoto in acque libere?",
        a: "I principi base sono gli stessi. Le specificità delle acque libere vengono toccate dove rilevante.",
      },
      {
        q: "Quanto è pratico vs teorico?",
        a: "Almeno il 60% è pratico/casistica. Marco e Riccardo lavorano da anni sul campo con atleti del nuoto agonistico di interesse nazionale e internazionale.",
      },
      {
        q: "Posso portare casi propri?",
        a: "Sì, c'è una sessione Q&A finale dove i partecipanti possono portare casi reali.",
      },
    ],
    finalHook:
      "Una giornata con i preparatori di atleti della nazionale italiana di nuoto.",
  },
  "sostieni-progetto": {
    domain: "Sostegno",
    hook: "Lacertosus Academy nasce dalla volontà di alzare lo standard della formazione fitness in Italia. Ogni euro che riceviamo viene reinvestito in docenti, attrezzature e contenuti formativi.",
    trainerHeadline: "Il team Lacertosus Academy",
    trainerPitch:
      "Un team di professionisti, atleti e formatori che credono in un'idea semplice: la formazione di qualità deve essere accessibile, rigorosa e in continua evoluzione. Se condividi questa visione, il tuo contributo conta.",
    whatYouLearn:
      "Non è un corso. È un gesto. Un contributo simbolico per supportare la crescita del progetto e ricevere in cambio aggiornamenti, ringraziamenti e accesso anticipato alle prossime iniziative.",
    modules: [],
    outcomes: [
      "Sostieni concretamente lo sviluppo del progetto formativo",
      "Ricevi un ringraziamento personalizzato via email",
      "Accesso anticipato alle prossime iniziative e masterclass",
      "Possibilità di entrare nella community Sostenitori",
    ],
    forWho: [],
    notFor: [],
    included: [
      "Contributo simbolico al progetto Lacertosus Academy",
      "Ringraziamento personalizzato via email",
      "Accesso anticipato alle prossime iniziative",
      "Menzione nella community Sostenitori (opzionale, su richiesta)",
    ],
    faq: [
      {
        q: "Posso contribuire con una cifra diversa?",
        a: "Per ora il contributo è fissato a 10€ per semplicità di gestione. Per donazioni di importo diverso scrivici a academy@lacertosus.com.",
      },
      {
        q: "Riceverò una ricevuta?",
        a: "Sì. Riceverai automaticamente la ricevuta del pagamento via email, come per qualsiasi altro acquisto.",
      },
      {
        q: "È deducibile fiscalmente?",
        a: "Si tratta di un acquisto, non di una donazione liberale, quindi non è deducibile. Per progetti specifici di donazione fiscale contattaci.",
      },
    ],
    finalHook:
      "Grazie. Davvero. Ogni contributo, anche piccolo, ci aiuta a continuare il progetto.",
  },
};

/** Content for a masterclass, with the legacy fallback for missing slugs. */
export function getMasterclassContent(workshop: Workshop): MasterclassContent {
  return (
    CONTENT[workshop.slug] ?? {
      domain: "Masterclass",
      hook: workshop.focus,
      trainerHeadline: workshop.trainerLabel,
      trainerPitch: workshop.focus,
      whatYouLearn: workshop.focus,
      modules: [],
      outcomes: [],
      forWho: [],
      notFor: [],
      included: [],
      faq: [],
      finalHook: workshop.title,
    }
  );
}

/** Domain label, unless it would just repeat the title. */
export function masterclassDomain(workshop: Workshop): string {
  const { domain } = getMasterclassContent(workshop);
  return domain !== workshop.title ? domain : "Masterclass";
}
