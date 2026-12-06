const de = {
    common: { today: 'Heute', cancel: 'Abbrechen', confirm: 'Bestätigen' },
    navigation: {
        workspace: 'Arbeitsbereich', calendar: 'Kalender', settings: 'Einstellungen',
        stopwatch: 'Stoppuhr', countdown: 'Countdown', pomodoro: 'Entspanntes Pomodoro',
    },
    workspaceTabs: { tasks: 'Aufgaben', notes: 'Freie Notizen' },
    settings: {
        language: 'Sprache',
        timer: {
            title: 'Timer', hideStopwatch: 'Stoppuhr ausblenden',
            hideCountdown: 'Countdown ausblenden',
            hiddenDescription: 'Beim Ausblenden wird die Schaltfläche aus der Navigation entfernt und der Timer zurückgesetzt.',
        },
        appearance: { title: 'Darstellung', fonts: 'Schriftarten', fontPreview: 'Heute Schritt für Schritt vorankommen.' },
        themes: {
            shaoXiancao: 'Kräutergelee', blackSesame: 'Schwarzer Sesam', blueberry: 'Blaubeere',
            mungBean: 'Mungbohne', mulberry: 'Maulbeere', milk: 'Milch', hojicha: 'Hojicha',
            milkTea: 'Milchtee', matcha: 'Matcha', taro: 'Taro', taiwan: 'Taiwan',
            japan: 'Japan', tainan: 'Tainan', bubbleTea: 'Bubble Tea', capybara: 'Wasserschwein',
        },
        fontNames: {
            system: 'Systemstandard', notoSans: 'Noto Sans', notoSerif: 'Noto Serif',
            openHuninn: 'jf open 粉圓', gensenRounded: 'GenSenRounded', iansui: 'Iansui',
            jasonHandwriting1: 'Jason Handschrift 1', jasonHandwriting6: 'Jason Handschrift 6',
            jasonHandwriting7: 'Jason Handschrift 7', chenyuLuoyan: 'ChenYu Luoyan',
        },
        dailyReset: {
            title: 'Tägliche Zurücksetzungszeit',
            description: 'Jeden Tag um {{hour}}:00 Uhr werden die Häkchen automatisch entfernt. Die Einträge bleiben erhalten.',
        },
        dateTime: {
            title: 'Datum und Uhrzeit', showDateTime: 'Datum und Uhrzeit oben rechts anzeigen',
            displayItems: { title: 'Angezeigte Elemente', year: 'Jahr', monthDay: 'Monat und Tag', week: 'Wochentag', time: 'Uhrzeit' },
            dateFormat: 'Datumsformat',
            dateFormats: { slash: 'Format mit Schrägstrichen', chinese: 'Jahr/Monat/Tag-Format', reverse: 'Tag/Monat/Jahr-Format' },
            weekFormat: 'Wochentagsformat',
            weekFormats: { short: 'Kurz', week: 'Woche', full: 'Vollständig', english: 'Englische Abkürzung', japanese: 'Japanische Wochentage' },
            timeFormat: 'Uhrzeitformat',
            timeFormats: { casual: 'Umgangssprachlich', chinese: 'Vormittag/Nachmittag', english: 'AM / PM', format24: '24-Stunden-Format' },
            padHour: 'Stunden einstellig mit führender Null anzeigen', restoreDefaults: 'Standardeinstellungen wiederherstellen',
            focusPreview: { duration: '50 Minuten', task: 'Daily Workspace entwickeln' },
        },
    },
    pomodoro: {
        minutes: 'Minuten', seconds: 'Sekunden',
        presets: { active: 'Aktiv', classic: 'Klassisch', immersion: 'Vertieft' },
        modes: { focus: 'Fokus', shortBreak: 'Kurze Pause', longBreak: 'Lange Pause' },
        sound: {
            enabled: 'Signalton am Ende des Timers', sound: 'Signalton', volume: 'Lautstärke', alertMode: 'Alarmmodus',
            ringCount: '{{count}}-mal klingeln', ring10Seconds: '10 Sekunden klingeln',
            ring30Seconds: '30 Sekunden klingeln', preview: 'Anhören',
            sounds: {
                soft: 'Sanfte Doppelnote', bell: 'Sanfter Glockenton', beep: 'Klarer elektronischer Ton',
                success: 'Fröhlicher Abschlusston', wood: 'Holzklopfer', chime: 'Windspiel',
                drop: 'Wassertropfen', digital: 'Digitaler Wecker', morning: 'Morgenlicht', zen: 'Zen-Glocke',
            },
        },
        controls: {
            settings: 'Timer-Einstellungen', reset: 'Zurücksetzen', start: 'Starten',
            pause: 'Pausieren', resume: 'Fortsetzen', stopAlert: 'Alarm stoppen', skip: 'Überspringen',
        },
        note: { placeholder: 'Worauf hast du dich diesmal konzentriert?', label: 'Inhalt dieser Fokus-Sitzung' },
        summary: { title: 'Heutiges Fokusergebnis', totalFocus: 'Gesamte Fokuszeit: {{hours}} Std. {{minutes}} Min.' },
    },
    dailyChecklist: {
        title: 'Tägliche Checkliste', add: 'Eintrag hinzufügen',
        deleteConfirm: 'Möchtest du diesen Eintrag wirklich löschen?', dragSort: 'Zum Sortieren ziehen', deleteItem: 'Eintrag löschen',
    },
    workHistory: {
        title: 'Aktivitätsverlauf', todayTitle: 'Heutige Aktivitäten', recordCount: '{{count}} Einträge',
        dailyTitlePlaceholder: 'Fasse deinen Tag in einem Satz zusammen', dailyTitleLabel: 'Tagesüberschrift',
        addFocus: 'Fokus-Eintrag hinzufügen', addEvent: 'Alltagsnotiz', focusTime: 'Startzeit',
        eventTime: 'Zeitpunkt des Eintrags', focusMinutes: 'Fokusminuten',
        focusNotePlaceholder: 'Fokusinhalt (optional)', focusNoteLabel: 'Fokusinhalt',
        eventPlaceholder: 'Was ist passiert?', eventLabel: 'Inhalt der Alltagsnotiz', cancel: 'Abbrechen',
        addRecord: 'Eintrag hinzufügen', empty: 'Noch keine Aktivitäten vorhanden',
        editTime: 'Zeitpunkt des Eintrags ändern', focusDuration: '{{minutes}} Minuten',
        deleteFocus: 'Fokus-Eintrag löschen', recordContent: 'Eintragsinhalt', deleteRecord: 'Eintrag löschen',
        deleteTaskConfirm: 'Möchtest du diese Aufgabe wirklich löschen?',
        deleteEventConfirm: 'Möchtest du diese Alltagsnotiz wirklich löschen?',
        futureTimeError: 'Der Zeitpunkt des Eintrags darf nicht in der Zukunft liegen.',
    },
    kanban: {
        addTask: 'Aufgabe hinzufügen',
        statuses: { todo: 'Offen', inProgress: 'In Bearbeitung', completed: 'Erledigt' },
        deleteConfirm: 'Möchtest du diese Aufgabe wirklich löschen?', deleteTask: 'Aufgabe löschen',
    },
    freeNotes: {
        addNote: 'Notiz hinzufügen', deleteConfirm: 'Möchtest du diese Notiz wirklich löschen?', size: 'Notizgröße',
        sizes: { small: 'Klein', medium: 'Mittel', large: 'Groß' },
        dragSort: 'Notiz gedrückt halten und zum Sortieren ziehen',
        draggable: 'Zum Sortieren verschiebbar', deleteNote: 'Notiz löschen', content: 'Notizinhalt',
    },
    calendar: {
        monthTitle: '{{month}} {{year}}', previousMonth: 'Vorheriger Monat', nextMonth: 'Nächster Monat', today: 'Heute',
        weekdays: { monday: 'Mo', tuesday: 'Di', wednesday: 'Mi', thursday: 'Do', friday: 'Fr', saturday: 'Sa', sunday: 'So' },
    },
    stopwatch: { reset: 'Zurücksetzen', start: 'Starten', pause: 'Pausieren', resume: 'Fortsetzen' },
    countdown: {
        editTime: 'Klicken, um die Zeit zu bearbeiten', editPresets: 'Voreingestellte Zeiten bearbeiten',
        finishEditingPresets: 'Bearbeitung der Voreinstellungen beenden', reset: 'Zurücksetzen',
        start: 'Starten', pause: 'Pausieren', resume: 'Fortsetzen', stopAlert: 'Alarm stoppen',
        deletePreset: 'Löschen', showHours: 'Stunden anzeigen', timerEndSound: 'Signalton am Ende des Timers',
        sound: 'Signalton', volume: 'Lautstärke', alertMode: 'Alarmmodus', ringCount: '{{count}}-mal klingeln',
        ring10Seconds: '10 Sekunden klingeln', ring30Seconds: '30 Sekunden klingeln',
        preview: 'Anhören', addCountdown: 'Countdown hinzufügen', add: 'Hinzufügen', cancel: 'Abbrechen',
        units: { hours: 'Std.', minutes: 'Min.', seconds: 'Sek.' },
        duration: { hours: '{{count}} Std.', minutes: '{{count}} Min.', minutesOnly: '{{count}} Minuten', seconds: '{{count}} Sek.' },
    },
    dateTime: {
        casualPeriods: {
            lateNight: 'Mitten in der Nacht', earlyMorning: 'Frühmorgens', morning: 'Morgens',
            noon: 'Mittags', afternoon: 'Nachmittags', evening: 'Abends',
        },
    },
}

export default de
