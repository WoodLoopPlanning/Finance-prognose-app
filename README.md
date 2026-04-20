# Wood Loop Finance Prognose

Lokale browser-app voor 5-jaars scenario-analyse van Wood Loop.

## Starten

1. Open een terminal in deze map.
2. Start de app met `npm start`.
3. Standaard is het wachtwoord `MijnCBMenik01!`.
4. Wil je het tijdelijk overschrijven, start dan met `APP_PASSWORD="jouw-wachtwoord" npm start`.
5. Open [http://localhost:4173](http://localhost:4173).

## Wachtwoordbeveiliging

- Standaard gebruikt de app het wachtwoord `MijnCBMenik01!`.
- Stel `APP_PASSWORD` in voordat je de server start als je een ander wachtwoord wilt gebruiken.
- Als `APP_PASSWORD` is ingesteld, toont de app eerst een inlogscherm.
- Na inloggen blijft de sessie maximaal 8 uur actief, of totdat je uitlogt of de server herstart.
- Zonder override via `APP_PASSWORD` blijft het standaardwachtwoord actief.

## Databeveiliging

- Scenario-data wordt versleuteld opgeslagen in `.app-data/finance-state.enc`.
- De data wordt niet langer leesbaar in `localStorage` bewaard; oude browserdata wordt bij eerste start gemigreerd.
- Loginpogingen zijn begrensd om brute-force pogingen lastiger te maken.
- Responses krijgen extra security headers en worden niet gecachet.

## Wat zit in deze eerste versie

- 5-jaars prognose vanaf basisjaar 2026
- Scenario's lokaal opslaan in de browser
- Vergelijking tussen huidig scenario en scenario opties
- Invoer voor kratten, prijs per krat, abonnementen en kg per krat
- Logistieke KPI's zoals kratten per uur, ritten per jaar en kosten per krat
- Handmatige invoer van personeelskosten, sales, administratie en afschrijvingen

## Basisdata uit Excel

De startwaarden zijn handmatig overgenomen uit:

- `/Users/marijnvandenboomgaard/Documents/Wood Loop Marijn 2026/P&L Wood Loop mrt '26.xlsx`

Belangrijke aannames in deze eerste versie:

- Huidig scenario = kratinkomsten + Unilin-omzet
- Scenario opties = huidig scenario + abonnementen - extra actual costs
- Houtmix staat vast op 50% spaanplaat, 25% MDF en 25% AB-hout
- Deelnemers zijn handmatig per jaar aanpasbaar

## Privacy

De app gebruikt geen cloud, geen externe API's en geen database buiten je eigen machine.
