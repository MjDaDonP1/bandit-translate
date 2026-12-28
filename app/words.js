/* Bandit Translate - Wortliste für einzelne Wörter und die Vokabelrunde, von Hand gepflegt.
 * Copyright (C) 2026 Marvin Jaenich (ColdFro Games) · SPDX-License-Identifier: GPL-3.0-or-later
 * Reihenfolge: de|en|sw|fr|es|it|ru. Ein Schrägstrich trennt gleich gute Antworten, gefragt wird nach der ersten.
 * Einzelne Wörter ohne Satz übersetzen die Modelle oft falsch. */
"use strict";

const WORDS = `Wasser|water|maji|eau|agua|acqua|вода
Haus|house/home|nyumba|maison|casa|casa|дом
Baum|tree|mti|arbre|árbol|albero|дерево
Freund|friend|rafiki|ami|amigo|amico|друг
Buch|book|kitabu|livre|libro|libro|книга
Stadt|city/town|mji/jiji|ville|ciudad|città|город
Licht|light|mwanga|lumière|luz|luce|свет
Nacht|night|usiku|nuit|noche|notte|ночь
Tag|day|siku|jour/journée|día|giorno|день
Hand|hand|mkono|main|mano|mano|рука
Brot|bread|mkate|pain|pan|pane|хлеб
Milch|milk|maziwa|lait|leche|latte|молоко
Hund|dog|mbwa|chien|perro|cane|собака
Katze|cat|paka|chat|gato|gatto|кошка/кот
Vogel|bird|ndege|oiseau|pájaro/ave|uccello|птица
Fisch|fish|samaki|poisson|pez/pescado|pesce|рыба
Kuh|cow|ng'ombe|vache|vaca|mucca/vacca|корова
Tür|door|mlango|porte|puerta|porta|дверь
Fenster|window|dirisha|fenêtre|ventana|finestra|окно
Tisch|table|meza|table|mesa|tavolo|стол
Stuhl|chair|kiti|chaise|silla|sedia|стул
Straße|street/road|barabara|rue/route|calle|strada/via|улица/дорога
Fluss|river|mto|rivière/fleuve|río|fiume|река
Berg|mountain|mlima|montagne|montaña|montagna|гора
Meer|sea|bahari|mer|mar|mare|море
Sonne|sun|jua|soleil|sol|sole|солнце
Mond|moon|mwezi|lune|luna|luna|луна
Stern|star|nyota|étoile|estrella|stella|звезда
Wolke|cloud|wingu|nuage|nube|nuvola|облако
Regen|rain|mvua|pluie|lluvia|pioggia|дождь
Schnee|snow|theluji|neige|nieve|neve|снег
Wind|wind|upepo|vent|viento|vento|ветер
Feuer|fire|moto|feu|fuego|fuoco|огонь
Erde|earth|ardhi/dunia|terre|tierra|terra|земля
Stein|stone|jiwe|pierre|piedra|pietra|камень
Blume|flower|ua|fleur|flor|fiore|цветок
Gras|grass|nyasi|herbe|hierba|erba|трава
Wald|forest|msitu|forêt|bosque|bosco/foresta|лес
Feld|field|shamba|champ|campo|campo|поле
Brücke|bridge|daraja|pont|puente|ponte|мост
Kirche|church|kanisa|église|iglesia|chiesa|церковь
Schule|school|shule|école|escuela|scuola|школа
Krankenhaus|hospital|hospitali|hôpital|hospital|ospedale|больница
Markt|market|soko|marché|mercado|mercato|рынок
Laden/Geschäft|shop/store|duka|magasin|tienda|negozio|магазин
Geld|money|pesa|argent|dinero|soldi/denaro|деньги
Arbeit|work/job|kazi|travail|trabajo|lavoro|работа
Auto|car|gari|voiture|coche/carro/auto|macchina/auto|машина
Zeit|time|wakati|temps|tiempo|tempo|время
Jahr|year|mwaka|année/an|año|anno|год
Monat|month|mwezi|mois|mes|mese|месяц
Woche|week|wiki|semaine|semana|settimana|неделя
Stunde|hour|saa|heure|hora|ora|час
heute|today|leo|aujourd'hui|hoy|oggi|сегодня
morgen|tomorrow|kesho|demain|mañana|domani|завтра
gestern|yesterday|jana|hier|ayer|ieri|вчера
Kind|child|mtoto|enfant|niño|bambino|ребёнок
Frau|woman|mwanamke|femme|mujer|donna|женщина
Mann|man|mwanaume/mwanamume|homme|hombre|uomo|мужчина
Familie|family|familia|famille|familia|famiglia|семья
Mutter|mother|mama|mère|madre|madre|мать
Vater|father|baba|père|padre|padre|отец
Bruder|brother|kaka|frère|hermano|fratello|брат
Schwester|sister|dada|sœur|hermana|sorella|сестра
Kopf|head|kichwa|tête|cabeza|testa|голова
Herz|heart|moyo|cœur|corazón|cuore|сердце
Auge|eye|jicho|œil|ojo|occhio|глаз
Ohr|ear|sikio|oreille|oreja|orecchio|ухо
Mund|mouth|mdomo/kinywa|bouche|boca|bocca|рот
Körper|body|mwili|corps|cuerpo|corpo|тело
Stimme|voice|sauti|voix|voz|voce|голос
Wort|word|neno|mot|palabra|parola|слово
Name|name|jina|nom|nombre|nome|имя
Sprache|language|lugha|langue|lengua/idioma|lingua|язык
Frage|question|swali|question|pregunta|domanda|вопрос
Antwort|answer|jibu|réponse|respuesta|risposta|ответ
Lied|song|wimbo|chanson|canción|canzone|песня
Musik|music|muziki|musique|música|musica|музыка
Bild|picture/image|picha|image/tableau|imagen/cuadro|immagine/quadro|картина
Farbe|color/colour|rangi|couleur|color|colore|цвет
Tee|tea|chai|thé|té|tè|чай
Kaffee|coffee|kahawa|café|café|caffè|кофе
Ei|egg|yai|œuf|huevo|uovo|яйцо
Obst|fruit|matunda|fruits|fruta|frutta|фрукты
Salz|salt|chumvi|sel|sal|sale|соль
weiß|white|nyeupe|blanc|blanco|bianco|белый
schwarz|black|nyeusi|noir|negro|nero|чёрный
rot|red|nyekundu|rouge|rojo|rosso|красный
grün|green|kijani|vert|verde|verde|зелёный
blau|blue|buluu/bluu|bleu|azul|blu|синий
gelb|yellow|njano/manjano|jaune|amarillo|giallo|жёлтый
groß|big/large|kubwa|grand|grande|grande|большой
klein|small/little|ndogo|petit|pequeño|piccolo|маленький
kurz|short|fupi|court|corto|corto/breve|короткий
neu|new|mpya|nouveau/neuf|nuevo|nuovo|новый
gut|good|nzuri|bon|bueno|buono|хороший
schlecht|bad|mbaya|mauvais|malo|cattivo|плохой
kalt|cold|baridi|froid|frío|freddo|холодный
leicht/einfach|easy|rahisi|facile|fácil|facile|лёгкий
langsam|slowly/slow|polepole|lentement|despacio/lentamente|lentamente/piano|медленно
gehen|go|kwenda|aller|ir|andare|идти
kommen|come|kuja|venir|venir|venire|приходить/прийти
sehen|see|kuona|voir|ver|vedere|видеть
hören|hear|kusikia|entendre|oír|sentire/udire|слышать
sprechen|speak/talk|kusema/kuzungumza|parler|hablar|parlare|говорить
lesen|read|kusoma|lire|leer|leggere|читать
schreiben|write|kuandika|écrire|escribir|scrivere|писать
essen|eat|kula|manger|comer|mangiare|есть/кушать
trinken|drink|kunywa|boire|beber|bere|пить
schlafen|sleep|kulala|dormir|dormir|dormire|спать
arbeiten|work|kufanya kazi|travailler|trabajar|lavorare|работать
spielen|play|kucheza|jouer|jugar|giocare|играть
laufen/rennen|run|kukimbia|courir|correr|correre|бежать/бегать
kaufen|buy|kununua|acheter|comprar|comprare|покупать/купить
verkaufen|sell|kuuza|vendre|vender|vendere|продавать/продать
öffnen|open|kufungua|ouvrir|abrir|aprire|открывать/открыть
schließen|close|kufunga|fermer|cerrar|chiudere|закрывать/закрыть
lieben|love|kupenda|aimer|amar|amare|любить
helfen|help|kusaidia|aider|ayudar|aiutare|помогать/помочь
hallo|hello/hi|jambo/hujambo|salut/bonjour|hola|ciao|привет
danke|thanks/thank you|asante|merci|gracias|grazie|спасибо
ja|yes|ndiyo|oui|sí|sì|да
nein|no|hapana|non|no|no|нет
bitte|please|tafadhali|s'il vous plaît/s'il te plaît|por favor|per favore|пожалуйста`.split("\n").map((z) => z.split("|"));

const WORD_LANGS = ["de", "en", "sw", "fr", "es", "it", "ru"];

/** Ein einzelnes Wort nachschlagen: Dafür ist die Liste zuverlässiger als die Modelle. Steht es nicht darin: null. */
function lookUp(text, src, dst) {
  const from = WORD_LANGS.indexOf(src), to = WORD_LANGS.indexOf(dst);
  const hits = text.length < 40 && src !== dst ? WORDS.filter((r) => answerMatches(text, r[from])) : [];
  return hits.length ? [...new Set(hits.map((r) => r[to].split("/")[0]))].join(" / ") : null;
}

/** n zufällige Wörter. Heißen zwei Wörter gleich (mwezi: Mond und Monat), gelten die Antworten von beiden. */
function drawWords(n, src, dst) {
  const from = WORD_LANGS.indexOf(src), to = WORD_LANGS.indexOf(dst), ask = (row) => row[from].split("/")[0], pool = [...WORDS], out = [];
  while (out.length < n && pool.length) {
    const prompt = ask(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    if (out.some((w) => w.prompt === prompt)) continue;
    const answers = new Set(WORDS.filter((r) => ask(r) === prompt).flatMap((r) => r[to].split("/")));
    out.push({ prompt, answer: [...answers].join(" / ") });
  }
  return out;
}
