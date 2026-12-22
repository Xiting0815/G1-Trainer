/* Rituale, Rufe und Funino-Regeln (wörtlich aus der alten App übernommen) */
export const CHANT_START = 'Alle zusammen:\nEins, zwei, drei –\nHochstadt ist dabei!';
export const CHANT_END = 'Alle zusammen:\n1, 2, 3, 4 – Lila, Weiß, das sind wir!\n5, 6, 7, 8 – jetzt wird aber Schluss gemacht!\n9, 10 – auf Wiedersehen!';
export type RitualKey = 'aufbau' | 'begruessung' | 'trinken' | 'freispiel' | 'verabschiedung';
export const RITUALS: Record<RitualKey, { title: string; text: string; tips: string[] }> = {
    aufbau: {
      title: 'Freies Training & Aufbau',
      text: 'Freies Training: Die Kinder kommen an, laufen und toben – jedes Kind mit Ball. Währenddessen werden die Stationen aufgebaut.',
      tips: ['Eltern beim Aufbau einbinden.', 'Jedes Kind beim Ankommen mit Namen begrüßen.'],
    },
    begruessung: {
      title: 'Begrüßung & Ruf',
      text: 'Kreis bilden, Hände in die Mitte. Kurz die Geschichte des Tages erzählen, dann gemeinsam rufen.',
      tips: ['Auf Augenhöhe gehen (hinknien).', 'Neue Kinder vorstellen.', 'Trinkflaschen an einen festen Platz stellen.'],
    },
    trinken: {
      title: 'Trinkpause',
      text: 'Alle trinken etwas, kurz verschnaufen (DFB: in Spielphasen alle 5–6 Minuten kurz trinken/wechseln). Die Gruppe loben und Vorfreude auf das nächste Spiel wecken.',
      tips: ['Währenddessen nächste Station aufbauen (Eltern einbinden).', 'Kinder fragen, was ihnen bisher am meisten Spaß gemacht hat.'],
    },
    freispiel: {
      title: 'Freispiel / Wunschspiel',
      text: 'Die Kinder dürfen sich ihr Lieblingsspiel des Tages wünschen oder frei mit dem Ball spielen. Der Trainer spielt mit.',
      tips: ['Abstimmen per Handzeichen – Kinder entscheiden mit.', 'Kein Coaching, nur Spaß.'],
    },
    verabschiedung: {
      title: 'Abschlusskreis & Ruf',
      text: 'Kreis bilden: Was war heute toll? Jedes Kind abklatschen, dann gemeinsam rufen.',
      tips: ['Jedes Kind einzeln loben.', 'Gemeinsam Material einsammeln – das macht Kindern Spaß.'],
    },
  };
export const SPREAD_CALLS = ['Mach dich breit!', 'Such dir eine Lücke!', 'Nicht alle zum Ball!', 'Welches Tor ist frei?'];
export const FUNINO_RULES = [
    'Tore zählen nur aus der Schusszone.',
    'Ball im Aus: eindribbeln statt einwerfen.',
    'Nach dem Tor: Wechselkind rein, Neustart von der Grundlinie.',
    'Kein Torwart – alle spielen mit.',
  ];
