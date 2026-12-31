// Nur öffentliche HTTPS-Ziele eintragen. Diese Datei ist für jeden Besucher lesbar.
// Leere Felder lassen die Seite mit den Hinweisen zur geschlossenen Alpha arbeiten.
// Keine persönlichen Einladungen, Serveradressen, Kennwörter oder Zugriffsschlüssel eintragen.
window.REDLIGHT_LINKS = Object.freeze({
  register: "",      // Separate, öffentliche Registrierungsseite
  login: "",         // Separates Kontenportal
  // Download-Links gehören nicht hierher. Sie werden mit Download-Links.py verschlüsselt in assets/zugang.js abgelegt.
  discord: "https://discord.gg/gEYpcujRxZ",       // Öffentliche Community-Einladung
  rules: "",         // Ausführliche Serverregeln
  imprint: "",       // Veröffentlichtes Impressum des Betreibers
  privacy: "",       // Datenschutzhinweise des Betreibers

  // Optionaler, zeitlich begrenzter Stand auf der Startseite. Nur bestätigte Daten eintragen.
  // online: true oder false, players: ganze Zahl oder null, asOf: ISO-Zeit in UTC.
  // Ohne frische Daten erscheint nach 15 Minuten wieder die Einladung zur Alpha.
  status: { online: null, players: null, asOf: "" }
});
