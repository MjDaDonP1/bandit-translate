/* Bandit Translate - Lautschrift (IPA) für alle sieben Sprachen, komplett auf dem Gerät.
 * Copyright (C) 2026 Marvin Jaenich (ColdFro Games) · SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Deutsch, Englisch, Französisch, Spanisch, Italienisch: eSpeak NG spricht vor, tidy() bringt das Ergebnis
 * in die Schreibweise der Wörterbücher. Russisch: eSpeak kennt nur die Betonung, die Laute folgen aus den
 * Schreibregeln (russianWord). Kiswahili wird gesprochen wie geschrieben (swahiliWord). */
"use strict";

const VOWELS = "aɑæɐeɛəɜɝɚiɪɨoɔɵuʊyʏøœʌ";
const MARKS = "\\u0303\\u0329\\u032fʲː";                       // Tilde, Silbenstrich, Bogen, weich, lang
const UNIT = new RegExp(`(?:tʃ|dʒ|ts|dz|tɕ|dʑ|pf|aɪ|aʊ|ɔʏ|ɔɪ|eɪ|oʊ|[^\\s])[${MARKS}]*`, "gu");
const isNucleus = (u) => (VOWELS.includes(u[0]) && !u.includes("\u032f")) || u.includes("\u0329");
const SONORANT = /^[lɫrɾʁɹjwɥ]/;
const OBSTRUENT = /^(?:tʃ|dʒ|ts|dz|tɕ|dʑ|pf|[pbtdkɡfvszʃʒʂʐxçθðβɣɕ])/;

/* ------------------------------------------------------------ Betonungszeichen */

/** Wie viele Konsonanten vor dem betonten Vokal gehören noch zu dessen Silbe? */
function onsetLength(cons, lang) {
  let n = Math.min(1, cons.length);
  while (n < cons.length) {
    const left = cons[cons.length - n - 1], right = cons[cons.length - n];
    const liquid = n === 1 && (/^[jwɥ]/.test(right) || ((lang === "de" ? /^(?:[pbkɡf]|pf|ʃ)$/.test(left) || (/^[tdv]$/.test(left) && !/^l/.test(right)) : OBSTRUENT.test(left)) && (SONORANT.test(right) || (lang === "ru" && /^[vmn]/.test(right)))));
    const sibilant = /^[szʃʂʐ]/.test(left) && /^[ptkbdɡfvm]/.test(right) && (lang === "ru" || (lang === "de" && left[0] === "ʃ"));
    if (left === right.replace("ʲ", "") || !(liquid || sibilant)) break;
    n++;
  }
  return n;
}

/** Wörter, die eSpeak falsch spricht: falsch richtig. Verglichen wird der Wortanfang, * heißt irgendwo im Wort, = das ganze Wort. */
const fixes = (list) => list.normalize("NFD").replace(/c\u0327/g, "ç").split(/[|\n]/).map((x) => x.split(" "));
const DE_WORDS = fixes(`ˈvɛʁd ˈveːɐ̯d|ˈhoːtəl hoˈtɛl|ˈfɛbʁuːˌaːɐ̯ ˈfeːbʁuaːɐ̯|ˈjanuːˌaːɐ̯ ˈjanuaːɐ̯|ˈliːvə laɪf|ˈɛtvaːs ˈɛtvas|aˈpʁiːl aˈpʁɪl|ˈhɛʁʃt ˈheːɐ̯ʃt|*vɛʁt veːɐ̯t|*hœʁt høːɐ̯t|*klɛʁt klɛːɐ̯t|*ˈmasnaː ˈmaːsnaː|*ʃlafts ʃlaːfts
kluːp klʊp|ˈbazɪs ˈbaːzɪs|jaˈpaːn ˈjaːpan|ˈfoːtoːs ˈfoːtos|ˈaʊtoːs ˈaʊtos|ˈviːdeoːs ˈviːdeos|*ɡʁœst ɡʁøːst|*mœklɪç møːklɪç|*mœɡlɪç møːklɪç|=ˈkɔmfɔʁt kɔmˈfoːɐ̯|ˌoːbɐˈflɛç ˈoːbɐˌflɛç|=tʃat tʃɛt|pʁoːf pʁɔf|ˈʃpanjən ˈʃpaːnjən|*ˈaljən ˈaːljən|haːns hans|çɛk tʃɛk|ˈpaːti ˈpaːɐ̯ti|ˈfiːnants fiˈnants
ˈtoːmaːs ˈtoːmas|ˈbʁaʊzə ˈbʁaʊzɐ|*ɡʁʊndl ɡʁʊntl|ˈɪnsɡəˌzamt ɪnsɡəˈzamt|ˈamstɐˌdaːm ˌamstɐˈdam|ˈvɛtbeːvɐp ˈvɛtbəˌvɛʁp|*moːnaːt moːnat|ˈɪnstiːˌtuːt ˌɪnstiˈtuːt|ˈkliːmaːnˌlaːɡə ˈkliːmaˌanlaːɡə|ˈkʊnststɔf ˈkʊnstʃtɔf|maˈdʁiːt maˈdʁɪt|ˈkabəl ˈkaːbəl
ˈʃtattsənˌtʁʊm ˈʃtattsɛntʁʊm|ˈdɛʁtsaɪt ˈdeːɐ̯tsaɪt|naxˈdeːm naːxˈdeːm|ˈaɪnˌtseːl ˈaɪntsəl|ˈtatz ˈtaːtz|tsubəˈhøːɐ̯ ˈtsuːbəhøːɐ̯|ˈkøːnɪˌɡʁaɪç ˈkøːnɪkʁaɪç|*nɛçst nɛːçst|ˈɡʁoːsbʁiːˌtanjən ɡʁoːsbʁiˈtanjən|ˈfeːʁɪən ˈfeːʁjən|*ɔɐ̯ oːɐ̯|bloːk blɔk
ˈʃtatʊs ˈʃtaːtʊs|ˈjeːʁuːˌzaːləm jeˈʁuːzalɛm|ˈʃœn ˈʃøːn|ˈʁeːpuːˌblɪk ʁepuˈbliːk|ˈpaʁɪs paˈʁiːs|ˈblʊmə ˈbluːmə|=mɔnt moːnt|ˈmɔntaːk ˈmoːntaːk|kʁank kʁaŋk|ˈkʁank ˈkʁaŋk|ˈoːliːv oˈliːv|=ˈzoːviːˌzoː zoviˈzoː|=ˈkafeː ˈkafe|ˈlɔndoːn ˈlɔndɔn|ˈbaʁkəlona baʁsəˈloːna|ˈandʁoːˌiːt ˈandʁɔʏt|ˈfakəˌboːk ˈfeɪsbʊk|=ˈɡaːmə ɡeɪm|ʃamˈpjoːn ˈtʃɛmpjən|=ˈfamiːli ˈfɛmɪli|=ˈzɛʁviːkəs ˈsœːɐ̯vɪsɪs|ˌmanaɡeˈmɛnt ˈmɛnɪtʃmənt|=kamp kɛmp|ˈçiːnəsə çiˈneːzə|=daˈviːt ˈdaːvɪt|ˈtʁansfɐ tʁansˈfeːɐ̯|=tʁaːns tʁans|=ˈdoːmaɪn doˈmeɪn|=ˈdaːnɪəl ˈdaːnjɛl|=ɡeɛmbeˈhaː ɡeːɛmbeːˈhaː|ˈtoːiːˌlɛtə toaˈlɛtə|ˈbaʁɡɛlt ˈbaːɐ̯ɡɛlt|ˌɡɛldaʊtoˈmaːt ˈɡɛltaʊtoˌmaːt|ˈkʁeːdɪt kʁeˈdiːt|ˈmɪtaˌɡɛs ˈmɪtaːkˌɛs|ˈaːbənˌdɛs ˈaːbəntˌɛs|ˈknɔblaʊx ˈknoːplaʊx|ˈjɔkhʊʁt ˈjoːɡʊʁt|ʃpakˈhɛti ʃpaˈɡɛti|*ˈkʊxən ˈkuːxən|*ˌkʊxən ˌkuːxən|ˈliːmoːˌnaːdə limoˈnaːdə|ˈmiːnəˌʁalvas mineˈʁaːlˌvas|ˈzɛʁviːtə zɛʁˈvjɛtə|*ʃtʁasən ʃtʁaːsən|ˈaˌpf ˈapˌf|*vɛʁkstat vɛʁkʃtat|*ʃmɐts ʃmɛʁts|ˈalɐɡi alɛʁˈɡiː|ˈalɐˌɡɪʃ aˈlɛʁɡɪʃ|ˈɡaʁdəˌʁoːbə ɡaʁdəˈʁoːbə|ˈtablɛtə taˈblɛtə|ˈtablɛtən taˈblɛtən|*ˈɔnkəl ˈɔŋkəl|ˌbɪblɪo ˌbiblio|ˈbyːʁo byˈʁoː|ˈfʊsb ˈfuːsb|ˈvʏstə ˈvyːstə|ˈɡiːʁafə ɡiˈʁafə|ˌzɔnənˈkʁeːmə ˈzɔnənˌkʁeːm|ˌʊntɐˈvɛʃə ˈʊntɐˌvɛʃə|*hantˌtʊx hantˌtuːx|*byːɐ̯st bʏʁst|ˈtɛʁasə tɛˈʁasə|ˌapaʁtˈmɛnt aˈpaʁtmənt|tsuˈzɛtslɪç ˈtsuːzɛtslɪç|=ˈaʊɡʊst aʊˈɡʊst|ˈtanzania tanzaˈniːa|ˌʊntɐˈkʊnft ˈʊntɐˌkʊnft|ˈfɛsˌtiːvaːl ˈfɛstival|ˈpɔʁtuːˌɡal ˈpɔʁtuɡal|ˈɪsʁaːˌɛl ˈɪsʁaeːl|ˈbadə ˈbaːdə|ˈɪslant ˈiːslant
dɔˈlaːɐ̯ ˈdɔlaʁ|ˈdatuːm ˈdaːtʊm|ˈkiːɐ̯çən ˈkɪʁçən|ˈvaɪhnaxt ˈvaɪnaxt|ˈmɪliːˌaʁd mɪˈljaʁd|ˈdamaːls ˈdaːmaːls|daˈnax daˈnaːx|ˈeːnɔʁm eˈnɔʁm|ˈdaʁʃtɛl ˈdaːɐ̯ʃtɛl|ˈmoːntaːkə mɔnˈtaːʒə|ˈadaːm ˈaːdam|ˈleːdɪˌɡlɪç ˈleːdɪklɪç|ˈzoːbalt zoˈbalt|ˈzoːlaŋə zoˈlaŋə|ˈfoːˌʁan foˈʁan|*hœkst høːçst|=kuːɐ̯s kʊʁs|=ˈkuːɐ̯zə ˈkʊʁzə|=ˈkuːɐ̯zən ˈkʊʁzən|ˈzuːvəˌniːɐ̯ zuvəˈniːɐ̯|ˈʁabat ʁaˈbat|ˈʊmˌzɔnst ʊmˈzɔnst|*ˈtaʁɪʃ ˈtaːʁɪʃ|ˈalɐˌɡɪkɐ aˈlɛʁɡɪkɐ|ɛʁdˈnʏs ˈeːɐ̯tˌnʏs|ˈmɪlçpʁoːˌdʊkt ˈmɪlçpʁoˌdʊkt|dʊʁçˈfal ˈdʊʁçˌfal|ˈnɔtfal ˈnoːtˌfal|ˈnɔtfɛl ˈnoːtˌfɛl|pɛʁˈzoːnaˌlaʊs pɛʁzoˈnaːlˌaʊs|=ˈmœɡlɪkst ˈmøːklɪçst|=lɛt lɛːt|=ɡəˈplant ɡəˈplaːnt|ɡəˈlœst ɡəˈløːst|viːdɐˈhɔlt viːdɐˈhoːlt|ˌʊntɐˈvɛks ˌʊntɐˈveːks|ˈfiːɐ̯təl ˈfɪʁtəl
ˈʊʁʃ ˈuːɐ̯ʃ|ˈʊʁz ˈuːɐ̯z|fɛʁˈʊʁz fɛʁˈuːɐ̯z|ˈzeːmiːˌnaːɐ̯ zemiˈnaːɐ̯|ˈpʊbliːˌkʊm ˈpuːblikʊm|ˌpaʁaˈmeːtɐ paˈʁaːmetɐ|ˌdemoːkʁaˈtiː ˌdemokʁaˈtiː|ˈmaksiːˌmaːl maksiˈmaːl|ˈmiːniːˌmaːl miniˈmaːl|ˈleːɡiːˌtiːm leɡiˈtiːm|ˈliːneːˌaːɐ̯ lineˈaːɐ̯|ˈʁeːfɔʁm ʁeˈfɔʁm|ˈʁoːbʊst ʁoˈbʊst|ˈabənˌtɔʏɐ ˈaːbəntɔʏɐ|ˈaʊsɐˌɡeːvøːnlɪç ˈaʊsɐɡəˌvøːnlɪç|ˌʊntɐˈʁɪçt ˈʊntɐˌʁɪçt|ʃpʁaːxˈkuːɐ̯s ˈʃpʁaːxˌkʊʁs|ˈʁaɪzəbyʁo ˈʁaɪzəbyˌʁoː|ʃtatˈplaːn ˈʃtatˌplaːn|ˈaɪnˌtsɛltsɪmɐ ˈaɪntsəlˌtsɪmɐ|ˈjuːɡənthɐˌbɛʁɡə ˈjuːɡəntˌhɛʁbɛʁɡə|ˈnɔtʁuːf ˈnoːtˌʁuːf|ɡəˈʁadeːˌaʊs ɡəˌʁaːdəˈaʊs|ˈnaːeːˌtsuː ˈnaːəˌtsuː|ˈpʁɛːtsɪsə pʁɛˈtsiːzə|ˈvoːlʊmən voˈluːmən|=ˈakuː ˈaku|ˈnɔʁmalɐ nɔʁˈmaːlɐ|ˈɡʁʊndz ˈɡʁʊntz|ˈɛkskəl ˈɛksəl|=ˈʃəʊ ʃoː|ˈwɪndəʊz ˈvɪndoːs|=ɡɪʁl ɡœʁl|bəˈvʊsʃtz bəˈvʊstz|=ˈplejə ˈpleɪɐ|ˈaliːˌants aˈljants|ˌalkoˈoːl ˈalkohoːl|=maːɐ̯s maʁs|juːɐ̯ˈnaːl ʒʊʁˈnaːl|ˈnaˌtsjoːnalˌpaʁk natsjoˈnaːlˌpaʁk|ɡəˈmɛldə ɡəˈmɛːldə|ˈkʁiːtiːk kʁiˈtiːk|ˈpoːliːəstɐ polyˈɛstɐ|*ɪstiːk ɪstɪk|muˈziːkɐ ˈmuːzikɐ|poliˈtiːkɐ poˈliːtikɐ
ˈʁeːɡiːmə ʁeˈʒiːm|ˈʁoːboːtɐ ˈʁɔbɔtɐ|ˈdiːɛːt diˈɛːt|ˈkɔʃtyːm kɔsˈtyːm|ˈʃtadjʊm ˈʃtaːdjʊm|ˈjakoːp ˈjaːkɔp|fɛˈnoːmən fɛnoˈmeːn|ˈaɪnˌtsiːɡaʁˌtɪç ˈaɪntsɪçˌaːɐ̯tɪç|=ˈmoːnstɐ ˈmɔnstɐ|ˈɡʁatɪs ˈɡʁaːtɪs|ˈkampaɡnə kamˈpanjə|ɛˌfitsɪˈɛnt ɛfiˈtsjɛnt|ˈaʁoma aˈʁoːma|=ˈʃaʁmə ʃaʁm|ˈplatɪn ˈplaːtiːn|ˈhøːeːpʊŋkt ˈhøːəˌpʊŋkt|ˈpʁɛːziːˌdɛnt pʁɛziˈdɛnt|ˈpiːloːt piˈloːt|ˈatəmˌbeːʁaʊbənt ˈaːtəmbəˌʁaʊbənt|=fɛʁp vɛʁp|pʁoˈfiː ˈpʁoːfi|ˈfiːloːˌzoːf filoˈzoːf|teleˈfɔnʊmɐ teleˈfoːnˌnʊmɐ|ˌteleˈfɔnʊmɐ teleˈfoːnˌnʊmɐ|ˈʃtatuːə ˈʃtaːtuə|ˈeːliːˌzabeːt eˈliːzabɛt|ˈmoːtoːʁən moˈtoːʁən|ˈvakuːˌʊm ˈvaːkuʊm|ˈɡala ˈɡaːla|ˈɪndiːˌʁɛkt ˈɪndiʁɛkt|ˈanɡəˌblɪç ˈanɡeːplɪç|bəˈfɛsˌtiːɡʊŋ bəˈfɛstɪɡʊŋ|ˈklɔstɐ ˈkloːstɐ|ˌevaˈŋɛljʊm evaŋˈɡeːljʊm|ˈplastiːk ˈplastɪk|ˈɪnʃtants ɪnˈstants|ˈdɪstaːnts dɪsˈtants|ˈaˌpʁ ˈapˌʁ|ˈaˌbʁ ˈapˌʁ|ˈaˌpl ˈapˌl|ˈaˌbl ˈapˌl|ˈaʊˌfʁ ˈaʊfˌʁ|ˈaʊˌfl ˈaʊfˌl|ˈdyːnaˌmɪk dyˈnaːmɪk|ˌɪnfɔʁˈmatiːk ˌɪnfɔʁˈmaːtɪk|ˈaʁəna aˈʁeːna|fɛʁˈaɪnˌbaʁʊŋ fɛʁˈaɪnˌbaːʁʊŋ|ˈjuːʁi ʒyˈʁiː|ˈnatsi ˈnaːtsi
aʊsˈtʁaljən aʊsˈtʁaːljən|bɛlˈɡiːən ˈbɛlɡjən|=ˈatən aˈteːn|ˈdʁɛsdən ˈdʁeːsdən|ˈbazəl ˈbaːzəl|ˈʊnˌɡaʁn ˈʊŋɡaʁn|bʊlˈɡaʁjən bʊlˈɡaːʁjən|ˈvɪɛtˌnaːm viɛtˈnam|ˈɪstaːnˌbuːl ˈɪstambuːl|ˈveːnəˌdɪç veˈneːdɪç|ˈlɪsaˌboːn ˈlɪsabɔn|ˈpɔtsdaːm ˈpɔtsdam|ˈniːɡəʁia niˈɡeːʁia|ˈzyːdafʁika zyːtˈafʁika|ˈzyːdaˌmeʁika ˈzyːtaˌmeːʁika|ˈnɔʁdaˌmeʁika ˈnɔʁtaˌmeːʁika|ˈkoːʁea koˈʁeːa|ˈpeːʁuː peˈʁuː|ˈpakɪsˌtaːn ˈpaːkɪstaːn|afˈɡanɪsˌtaːn afˈɡaːnɪstaːn|ˈiːʁaːk iˈʁaːk|ˈveːneːtsuːˌeːla venetsuˈeːla|ˈtoːkyo ˈtoːkjo|hɛlˈzɪnki ˈhɛlzɪŋki|moˈnaːko ˈmoːnako|ˈbaŋkoːk ˈbaŋkɔk|=ˈmyːnstɐ ˈmʏnstɐ|ˈnɔʁdɪʁˌlant ˈnɔʁtˌɪʁlant|ˈvashɪŋˌtoːn ˈvɔʃɪŋtɔn|ˈtɛksaːs ˈtɛksas|ˈlʊdvɪç ˈluːtvɪç|ˈɡœtə ˈɡøːtə|mɛʁkeːdəs mɛʁˈtseːdəs|ˈmɛʁkeːdəs mɛʁˈtseːdəs
ˈɪmaːɡə ˈɪmɪtʃ|ˈbaxəˌloːɐ̯ ˈbɛtʃəlɐ|=ˈʁeːviːf ʁiˈvjuː|ˈhaːdvɛːɐ̯ ˈhaːɐ̯tvɛːɐ̯|=ˈjava ˈjaːva|ˈbʊtha ˈbʊda|ˈɪntɐˌviːf ˈɪntɐˌvjuː|ˈbʁançə ˈbʁɑ̃ʃə|ˈbʁançən ˈbʁɑ̃ʃən|ˈbʊdɡət byˈdʒeː|=ˈkveːən kviːn|ˈlaptɔp ˈlɛptɔp|ˈhəʊmpeɪdʒ ˈhoːmpeɪtʃ|ˈlabəl ˈleɪbəl|=kaʃ kɛʃ|=aps ɛps|ˈkɔntaɪnɐ kɔnˈteːnɐ|ˈbaləns baˈlɑ̃s|=dʒɔpz dʒɔps|ˈtablət ˈtɛblət|=ˈklʊstɐ ˈklastɐ|ˈfeːdbak ˈfiːtbɛk|=koˈkiː ˈkʊki|ˌɛŋaɡeˈmɛnt ɑ̃ɡaʒəˈmɑ̃|smaʁtˈfoːnə ˈsmaːɐ̯tfoːn|=ˈpʊtslə ˈpʊzəl
=hɛɐ̯ hɛʁ|*zɛˌçlɪç zɛçlɪç`);
const WORD_FIXES = { de: DE_WORDS,
  fr: fixes("=notʁ nɔtʁ|=votʁ vɔtʁ|=pøv pœv|=sølˈmɑ̃ sœlˈmɑ̃|=dɔz doz|=ʃɔz ʃoz|=fløv flœv|medəˈsɛ̃ medˈsɛ̃|oˈnjɔ̃ ɔˈɲɔ̃|=pɔʁk pɔʁ|nesɛs neses|=ʁɛsˈpɛkt ʁɛsˈpɛ|=ˈkɛlkə kɛlk|=fevʁiˈe fevʁiˈje"),
  it: fixes("=ˈlɔro ˈloro|=laˈvɔro laˈvoro|=aˈvɛr aˈver|=poˈtɛr poˈter|=ˈveŋɡono ˈvɛŋɡono|=ˈfwori ˈfwɔri|ˈmɛze ˈmeze|ˈsɔli ˈsoli|ˈsɔle ˈsole|ˌɔtˈto otˈto|=ˈteknike ˈtɛknike|=ˈvoʎʎo ˈvɔʎʎo|=ˈvoʎʎono ˈvɔʎʎono|=ˈtrovano ˈtrɔvano|ˈɔrdin ˈordin|=ˈkrɛdo ˈkredo|*ˈzolver ˈzɔlver|*ˈteddʒere ˈtɛddʒere|*ˈtʃedere ˈtʃɛdere|=ˈmeteo ˈmɛteo|=ˈsenti ˈsɛnti|*ˈnɛre ˈnere|*ˈvɛre ˈvere|=eˈzɛmpjo eˈzempjo|=ˈnɛve ˈneve|=ˈmɛla ˈmela|=ˈpɛra ˈpera|ˈvɛnder ˈvender") };
function correctWord(word, lang) {
  for (const [from, to] of WORD_FIXES[lang] || []) {
    const f = from.replace(/^[*=]/, "");
    if (from[0] === "*" ? word.includes(f) : from[0] === "=" ? word === f : word.startsWith(f)) word = word.replace(f, to);
  }
  return word;
}

/** Deutsch: zu- ist betont (ˈZuschauer, ˈzulassen), außer in zurück, zusammen, zufrieden und ähnlichen. Und nur eine Hauptbetonung je Wort. */
function stressGerman(word) {
  return word.replace(/^tsuˈ(?!ʁ|zam|fʁiː|lɛtst|n[ɛi]|mɪn|ɡʊn|ɡuːt|eː|oːb|f[oɔ]|haʊ|hɔʏ|liːb|viː|zeː|mal|tiːf|meː|maɪst|ɡlaɪç$|ɡʁʊnd)/, "ˈtsuː")
    .replace(/^tsufɛʁˈlɛs/, "ˈtsuːfɛʁˌlɛs").replace(/^ˈtsuːɡ(laɪç|ʁʊndə)$/, "tsuˈɡ$1").replace(/(ˈ.*)ˈ/, "$1ˌ")
    .replace(/ˌ(?=[^ˈˌaeiouyøœɛɪɔʊʏəɐ]*ɪç(?!t))/u, "");                   // -lich und -ig sind immer unbetont
}

/** Deutsch: Offene Silben ohne Betonung sind vor der betonten Silbe und am Wortende kurz: Muˈsik, ˈTaxi. eSpeak spricht sie lang. */
function shortenGerman(word) {
  // Fremdwörter auf a, o, i sind nach der Betonung überall kurz: ˈAuto, ˈRisiko, ˈAmerika. Nicht ebenso, irgendwo, sowie
  const loan = /ˈ.*[aio]ː$/.test(word) && !/(?:zoː|voː|fʁoː|viː|fiː|kniː)$/.test(word);
  const units = (loan ? word.replace(/(ˈ.*)ˌ/, "$1") : word).match(UNIT) || [], main = units.indexOf("ˈ");
  if (main < 0) return word;
  const core = units.findIndex((u, i) => i > main && isNucleus(u));
  return units.map((u, i) => {
    if (!isNucleus(u) || !u.endsWith("ː") || i === core || (i > core && !loan)) return u;
    const a = units[i + 1], b = units[i + 2];
    if (!a) return u.slice(0, -1);
    if (/^(?:yːbɐ|oːbɐ|iːdɐ|eːɡə|eːbə)/.test(units.slice(i, i + 3).join(""))) return u;      // über-, wieder-, gegen-
    return /[ˈˌ]/.test(a) || isNucleus(a) || (b && isNucleus(b)) ? u.slice(0, -1) : u;
  }).join("");
}

/** eSpeak setzt ˈ vor den Vokal, Wörterbücher setzen es vor die Silbe. Einsilbige Wörter brauchen keins. */
function placeStress(word, lang) {
  const units = word.match(UNIT) || [], out = [];
  if (units.filter(isNucleus).length < 2) return word.replace(/[ˈˌ]/g, "");
  let cons = 0;                                             // Konsonanten seit dem letzten Vokal
  units.forEach((u) => {
    if (u[0] === "ˈ" || u[0] === "ˌ") {
      const run = cons ? out.slice(-cons) : [];
      const start = cons === out.length;                    // Wortanfang: alles gehört zur ersten Silbe
      out.splice(out.length - (start ? cons : onsetLength(run, lang)), 0, u);
    } else {
      out.push(u);
      cons = isNucleus(u) ? 0 : cons + 1;
    }
  });
  return out.join("");
}

/* ------------------------------------------ eSpeak → Schreibweise der Wörterbücher */

const V = `[${VOWELS}]`, S = "[ˈˌ]?";
const rx = (s) => new RegExp(s, "gu");
const TIDY = {
  // eSpeak gibt deutsches ur vor einem Konsonanten als ?? aus: durch, kurz, Hamburg
  de: [[rx("ˈiː fˈoːnə"), "ˈaɪfoːn"], [rx("jˈuː tˈuːbə"), "jˈuːtjuːp"], [rx("(?<=\\S(?:[nɜptkfəɛlɾr]|eː))st(?=ˌ?(?:at(?!s)|ant(?:s|\\s|$)|ɛnd|ɔf|ɛl|ʏk|ʊnd|aɾk|[rɾ]ˌ?ɑːs))"), "·ʃt"], [rx("n(?=k(?:əl|i))"), "ŋ"], [rx("ɡˌeːˌɛmbˈeː hˈɑː"), "ɡeːɛmbeːhˈɑː"], [/\?\?/g, "ʊɾ"], [rx("ɡəbˈʊɾ(?=t)"), "ɡəbˈuːɾ"], [rx("(^|\\s)vˈuːɾ(?=st)"), "$1vˈʊɾ"], [rx("(^|\\s)dɑːd(?=ʊɾç)"), "$1dɑːdˈ"],
    [rx("(^|\\s)nˈaxhɜ"), "$1nɑːxhˈeːɾ"], [rx("(^|\\s)nˈɑːx(?=b)"), "$1nˈax"], [rx("(^|\\s)nˈax(?!t(?!aɪl|ɪʃ))(?=\\S)(?!bɑːɾ)"), "$1nˈɑːx"],
    [rx("(^|\\s)ɛɾ[dt]([kɡb])ˈ"), "$1ˈeːɾt$2ˌ"], [rx("ˈeːɾtɡˌɛ"), "ˈeːɾtɡə"], [rx("(^|\\s)bˌyːçɜreːɡˈɑːl"), "$1bˈyːçɜreɡˌɑːl"], [rx("r(ˈ?)ad(?=vˌ?eːk)"), "r$1ɑːt"],
    [rx("ˌ?ɪndʒənj"), "ɪnʒenj"], [rx("(^|\\s)aktˈiː(?=n?(?:\\s|$))"), "$1ˈaktsɪə"], [rx("kˈoːloːnˌɪən"), "koːloːnˈiːən"], [rx("ˈ?ɒnlaɪn"), "ˈɔnlaɪn"], [rx("weə"), "vɛːɾ"], [rx("rˈɑdɪˌoː"), "rˈɑːdjo"], [rx("ˌ?ɪɾɡˈ?[ɛə]ndvˈ?(?=[oi]ː)"), "ˌɪɾɡəntvˈ"], [rx("ɒ"), "ɔ"],
    [rx("(?<=[ʊaɔ])xz(?=ə)"), "ks"], [rx("b(?=z)"), "p"], [rx("ɪɡ(?=s?t)"), "ɪç"], [rx(`b(?=nɪs|${S}[ptkfsʃçxh])`), "p"], [rx(`d(?=nɪs|${S}[ptkfsʃçxh])`), "t"], [rx(`ɡ(?=nɪs|${S}[ptkfsʃçxh])`), "k"],
    [rx("eːˌoː(?=\\s|$)"), "eo"], [rx("ɪˌoː(?=\\s|$)"), "jo"], [rx("(?<=[^ˈˌ\\sa])(?:iːə|ɪə)(?=[nsm]?(?:\\s|$))"), "jə"],
    [rx("(^|\\s)tsuːkˈʊnft"), "$1tsˈuːkʊnft"], [rx("(?<=[^\\sʃ])hˈɛɾ(?=\\s|$)"), "hˈeːɾ"], [rx("ɪnsbeːz"), "ɪnsbəz"], [rx(`(zˈamən)ˌ(?=${V})`), "$1·ˌ"],
    [rx(`(^|\\s)(f?)ɛ[rɾ](?=ˈ${V})(?!ˈɑːriː)`), "$1$2ɛɾ·"], [rx("(?<=[^\\s])ˌ(?=aɾbaɪt)"), "·ˌ"], [rx("ɜː"), "œːɾ"], [rx("(?:iː|ɪ)ˌ?ʊm(?=s?(?:\\s|$))"), "jʊm"],
    [rx("ɡˈ[aɑ][rɾ]ɑːɡə"), "ɡaʁˈaːʒə"], [rx("ˈeːtɑːɡə"), "etˈaːʒə"], [rx("ˈoːraŋə"), "oʁˈɑ\u0303ʒə"], [rx("ɑ(?!\\u0303)"), "a"], [rx("(?<=[ʊaɔ])xs"), "ks"], [rx("y(?!ː)"), "ʏ"], [rx("ɜ"), "ɐ"], [rx("ɔø"), "ɔʏ"], [rx("[ɾrɹ]"), "ʁ"], [rx("(^|\\s)jˌuːʁnal"), "$1ʒʊʁnal"], [rx("dç"), "tç"],
    [rx("(^|\\s)v(ˈ[oø]ːɡəl)"), "$1f$2"], [rx("ˌ(?=ʊŋ)"), ""], [rx("(^|\\s)ɛntʃ"), "$1ɛnt·ʃ"],
    [rx(`ː?ʁ(?=ː?(?:\\s|$))|(?<=ː)ʁ(?!${S}(?:${V}|j))`), (m) => (m[0] === "ː" ? "ːɐ\u032f" : "ɐ\u032f")],
    [rx("(ˈ\\S*[aeiouyøœɛɪɔʊʏ]ː?[^\\saeiouyøœɛɪɔʊʏəɐˈˌː]+)(?<!kaf)(?:eː|ɛ)(?=(?:[^\\sˌaeiouyøœɛɪɔʊʏəɐ]|ʃ[ptmnlvʁ]ʁ?|st|ts|[pbtdkɡf][ʁl]|pf|kv|tsv)ˌ[aeiouyøœɛɪɔʊʏ])"), "$1ə"], [rx("(?<=\\S)tʃ(?=ʁ?ˌ)"), "t·ʃ"], [rx("(^|\\s)([dvm]?)ˈ?ɛɐ\\u032f(?=\\s|$)"), "$1$2eːɐ\u032f"]],
  en: [[rx("ɜːɹ?"), "ɝ"], [rx("ɐ"), "ə"], [rx("ᵻ"), "ɪ"], [rx("oːɹ"), "ɔːɹ"], [rx("n(?=[kɡ])"), "ŋ"], [rx("r"), "ɹ"]],
  fr: [[rx("ɒ"), "ɔ"], [rx("ɜː?"), "œ"], [rx("-"), ""], [rx("w(?=\\s|$)"), "u"], [rx("(^|\\s)ʒˈøn(?=\\s|$)"), "$1ʒˈœn"], [rx(`(^|\\s|[bdfɡklmnpʁstvzʃʒ])y(${S})(?=i|ɛ\\u0303)`), "$1ɥ$2"]],
  es: [[rx("ː"), ""], [rx("m(?=f)"), "n"], [rx("n(?=[kɡx])"), "ŋ"], [rx("ʊ"), "w"], [rx("ʎ"), "ʝ"], [rx("ˌ"), ""], [rx("ɛ"), "e"], [rx("ɔ"), "o"], [rx("ɪ"), "j"], [rx("d(?=\\s|$)"), "ð"], [rx("liŋɡˈue"), "lˈiŋɡwe"], [rx(`(?<=[ɡɣ])u(${S})(?=[ie])`), "w$1"]],
  it: [[rx("\u032a"), ""], [rx("ɒ"), "ɔ"], [rx("ɜ+"), "ɛ"], [rx(`(?<=${V})ː`), ""], [rx("ɾ"), "r"], [rx("ɪ"), "i"], [rx(`(?<=[aeɛoɔuʊ])i(${S})(?=[aeɛoɔ])`), "j$1"], [rx(`ʊ(${S})(?=[aeɛioɔ])`), "w$1"], [rx("ʊ"), "u"], [rx(`(?<=[bdfɡklmnprstvzʃʒː])i(${S})(?=[aeɛoɔ])`), "j$1"],
    [rx("(tʃ|dʒ|ts|dz)ː"), (m, a) => a[0] + a], [rx("([tdk])ː(ʃ|ʒ|s|z)?"), (m, a, b) => a + a + (b || "")], [rx("(.)ː"), "$1$1"], [rx("n(?=[kɡ])"), "ŋ"],
    [rx(`(?<=${V}${S})(ts|dz|ʎ|ɲ|ʃ)(?=${S}(?:${V}|j))`), (m) => (m.length > 1 ? m[0] : m) + m], [rx("(dʒˈ)ɔ(?=rn)"), "$1o"], [rx("(ɲˈ)o(?=kk)"), "$1ɔ"]],
};

function tidy(raw, lang) {
  let t = raw.replace(/\([a-z-]+\)/g, "").replace(/["_]/g, "").normalize("NFD").replace(/c\u0327/g, "ç");
  for (const [from, to] of TIDY[lang] || []) t = t.replace(from, to);
  return t.split(/\s+/).filter(Boolean).map((w) => placeStress(w, lang).replace(/·/g, "")).map((w) => (lang === "de" ? stressGerman(shortenGerman(w.replace(/ˈ(?=.*ˈtɛːt)/g, ""))) : w)).map((w) => correctWord(lang === "fr" ? w.replace(/ˈ(?=.*ˈ)/g, "") : w, lang)).join(" ");
}

/* ------------------------------------------------------------------- Kiswahili */

const SW_SOUNDS = { "ng'": "ŋ", ng: "ŋɡ", nj: "ndʒ", ny: "ɲ", ch: "tʃ", sh: "ʃ", th: "θ", dh: "ð", gh: "ɣ", kh: "x",
  a: "a", e: "ɛ", i: "i", o: "ɔ", u: "u", j: "dʒ", y: "j", r: "ɾ", g: "ɡ", c: "k", q: "k", x: "ks" };

function swahiliWord(word) {
  const parts = word.match(/ng'|ng|nj|ny|ch|sh|th|dh|gh|kh|[a-z]/g) || [];
  const sounds = parts.map((p) => SW_SOUNDS[p] || p);
  const vowel = parts.map((p) => /^[aeiou]$/.test(p));
  const single = vowel.filter(Boolean).length === 1;
  // m vor einem Konsonanten ist eine eigene Silbe (m-toto). Einsilber wie nchi oder mbwa stützen sich auf ihr m oder n.
  parts.forEach((p, i) => {
    const next = parts[i + 1];
    if (!next || vowel[i + 1] || (i && !vowel[i - 1])) return;
    if ((p === "m" && !/^[bvwy]/.test(next)) || (single && i === 0 && /^[mn]$/.test(p) && !/^[wy]/.test(next))) {
      sounds[i] += "\u0329"; vowel[i] = true;
    }
  });
  if (single && vowel.filter(Boolean).length === 1 && /^n[gj]$/.test(parts[0]) && parts.length === 2) sounds[0] = `n\u0329${sounds[0].slice(1)}`.replace("n\u0329ɡ", "ŋ\u0329ɡ");
  const nuclei = vowel.flatMap((v, i) => (v ? [i] : []));
  if (nuclei.length > 1) {                                  // Betont ist immer die vorletzte Silbe
    let at = nuclei[nuclei.length - 2];
    const end = at;
    while (at > 0 && !vowel[at - 1]) at--;                  // Silben sind offen: a-sa-nte
    if (at > 0 && end - at > 1 && !/^[mn]/.test(parts[at]) && !/^[wy]$/.test(parts[end - 1])) at = end - 1;   // Lehnwörter: dak-tari
    sounds.splice(at, 0, "ˈ");
  }
  return sounds.join("");
}

/* -------------------------------------------------------------------- Russisch */

const RU_CONS = { б: "b", в: "v", г: "ɡ", д: "d", ж: "ʐ", з: "z", й: "j", к: "k", л: "l", м: "m", н: "n", п: "p", р: "r",
  с: "s", т: "t", ф: "f", х: "x", ц: "ts", ч: "tɕ", ш: "ʂ", щ: "ɕː" };
const RU_VOWELS = { а: "a", о: "o", у: "u", ы: "ɨ", э: "ɛ", и: "i", е: "e", ё: "o", ю: "u", я: "a" };
const RU_VOICELESS = { b: "p", v: "f", ɡ: "k", d: "t", ʐ: "ʂ", z: "s" };
const RU_VOICED = { p: "b", f: "v", k: "ɡ", t: "d", ʂ: "ʐ", s: "z", x: "ɣ", ts: "dz", tɕ: "dʑ" };
/** Wörter, die anders klingen, als sie geschrieben werden. Die Zahl der Vokale bleibt immer gleich. */
const RU_RESPELL = [
  [/здравству/g, "здраству"], [/чувств/g, "чуств"], [/пожалуйста/g, "пожалуста"], [/солнц/g, "сонц"], [/сердц/g, "серц"],
  [/(^|_|-|(?:^|_)ни)что/g, "$1што"], [/конечно/g, "конешно"], [/сейчас/g, "сечас"], [/скучн/g, "скушн"], [/нарочно/g, "нарошно"], [/яичниц/g, "яишниц"],
  [/(^|_)сегодня/g, "$1севодня"], [/(^|_)бог$/g, "$1бох"], [/л([её])г(?=[кч])/g, "л$1х"], [/мягк/g, "мяхк"],
  [/(^|_)(?!(?:не|на)?(?:много|дорого)$|строго$|ого$)(.*[ео])го(ся|то|нибудь|либо)?$/g, "$1$2во$3"],
  [/дцать(?=ю?$)/g, "ццыть"], [/стн/g, "сн"], [/здн/g, "зн"], [/стл/g, "сл"], [/[тд]ск/g, "цк"], [/ться$|тся$/g, "цца"],
  [/чш/g, "тш"], [/сожал/g, "сожыл"], [/пациент/g, "пациэнт"], [/сс?ч|[зж]ч/g, "щ"], [/[сз]ш/g, "шш"], [/[сз]ж/g, "жж"], [/[тд]ч/g, "чч"], [/[тд]ц/g, "цц"],
  [/компьютер/g, "компьютэр"], [/интернет/g, "интэрнэт"], [/отел/g, "отэл"], [/кафе/g, "кафэ"], [/тест/g, "тэст"],
  [/теннис/g, "тэннис"], [/шоссе/g, "шоссэ"], [/модел/g, "модэл"], [/бизнес/g, "бизнэс"], [/проект/g, "проэкт"],
];
// Anhängsel wie in что-нибудь oder кто-то sind unbetont, im Text steht dafür ein = (siehe russian)
/** Kurze Wörter ohne eigene Betonung: Sie hängen sich an das nächste Wort. */
const RU_CLITICS = new Set("в во с со к ко о об обо у на по за из от до для без под над при про через перед не ни и а".split(" "));

/** Laute eines russischen Wortes. word: klein geschrieben, _ trennt ein angehängtes kurzes Wort; stress: Nummer des betonten Vokals. */
function russianWord(word, stress) {
  let spelled = word;
  for (const [from, to] of RU_RESPELL) spelled = spelled.replace(from, to);
  const seg = [];                                           // { s: Laut, soft, vowel, letter, gap }
  let sign = "", gap = false;
  for (const ch of spelled) {
    const prev = seg[seg.length - 1];
    if (ch === "_") { gap = true; sign = ""; continue; }
    if (ch === "ь" || ch === "ъ") {
      if (ch === "ь" && prev && /^[bvɡdzklmnprstfx]$/.test(prev.s)) prev.soft = true;
      sign = ch;
      continue;
    }
    if (RU_CONS[ch]) {
      seg.push({ s: RU_CONS[ch], soft: "йчщ".includes(ch), gap });
    } else if (RU_VOWELS[ch]) {
      const after = prev && !prev.vowel && !sign && !gap;
      const hard = after && /^(ʐ|ʂ|ts)$/.test(prev.s);
      if ("еёюя".includes(ch) && !after) seg.push({ s: "j", soft: true, gap });
      else if (sign === "ь" && "ио".includes(ch)) seg.push({ s: "j", soft: true });
      if ("еёюяи".includes(ch) && after && !hard) prev.soft = true;
      const left = seg[seg.length - 1];
      seg.push({ s: RU_VOWELS[ch], vowel: true, letter: ch, gap: gap && left?.s !== "j",
        soft: !!left && !left.vowel && left.soft && !(gap && left.s !== "j"), hard: hard || (gap && !!prev && !prev.vowel && !prev.soft && ch === "и") });
    } else continue;
    sign = ""; gap = false;
  }

  // Stimmhaft oder stimmlos entscheidet der letzte Laut der Gruppe, am Wortende ist alles stimmlos
  const paired = (s) => RU_VOICELESS[s] || RU_VOICED[s];
  for (let i = seg.length - 1; i >= 0; i--) {
    const a = seg[i], b = seg[i + 1];
    if (a.vowel || !(paired(a.s) || a.s === "ɕː")) continue;
    if (!b || (!b.vowel && (RU_VOICED[b.s] || b.s === "ɕː"))) a.s = RU_VOICELESS[a.s] || a.s;
    else if (!b.vowel && RU_VOICELESS[b.s] && b.s !== "v" || (b && !b.vowel && /^(ɣ|dz|dʑ)$/.test(b.s))) a.s = RU_VOICED[a.s] || a.s;
  }
  // Weiche Zahnlaute machen den Zahnlaut davor weich
  for (let i = seg.length - 2; i >= 0; i--) {
    const a = seg[i], b = seg[i + 1];
    if (a.vowel || b.vowel || b.gap || !b.soft) continue;
    if ((/^[sz]$/.test(a.s) && /^[tdnszl]$/.test(b.s)) || (/^[td]$/.test(a.s) && /^[tdn]$/.test(b.s)) || (a.s === "n" && /^([tdnsz]|tɕ|ɕː)$/.test(b.s))) a.soft = true;
  }

  const last = seg.length - 1;
  let n = -1;
  const out = [];
  seg.forEach((x, i) => {
    const prev = seg[i - 1], next = seg[i + 1];
    let s = x.s;
    if (x.vowel) {
      n++;
      const pre = n === stress - 1, first = !prev, end = i === last;
      if (n === stress) {
        if (s === "e") s = x.soft ? "e" : "ɛ";
        if (s === "i" && x.hard) s = "ɨ";
      } else if (s === "u") s = "ʊ";
      else if (s === "i") s = x.hard ? "ɨ" : "ɪ";
      else if (s === "ɛ") s = first ? "ɪ" : "ɛ";
      else if (s === "e" && end) s = x.hard ? (prev.s === "ts" ? "ə" : "ɨ") : prev?.s === "j" && seg[i - 2]?.letter === "о" ? "ə" : "e";
      else if (s === "e") s = x.hard ? "ɨ" : "ɪ";
      else if (s === "a" || s === "o") {
        if (x.soft) s = (end && x.letter !== "ё") || (n > stress && /^[яа](т|х|м|ми)$/.test(spelled.slice(-(last - i + 1)))) ? "ə" : "ɪ";
        else if (end && prev?.vowel && x.letter === "о") s = "o";                // радио, видео
        else s = pre || first || prev.vowel || (next && next.vowel && /^[ao]$/.test(next.s)) ? "ɐ" : "ə";
      }
      out.push({ t: s, vowel: true, stress: n === stress, gap: x.gap });
      return;
    }
    if (s === "l" && !x.soft) s = "ɫ";
    if (x.soft && /^[bvɡdzklmnprstfxɣ]$/.test(s)) s += "ʲ";
    const before = out[out.length - 1];
    const bare = (z) => z.replace(/[ʲː]/g, "").replace("ɫ", "l");
    if (before && !before.vowel && !x.gap && bare(before.t) === bare(s)) {   // Doppelte Laute
      before.t = s;
      if (/^(ʐ|ʂ|ts|tɕ)$/.test(s) || (/^nʲ?$/.test(s) && next && next.vowel && out[out.length - 2]?.vowel)) before.t = `${s}ː`;
      return;
    }
    out.push({ t: s, gap: x.gap });
  });

  const at = out.findIndex((x) => x.stress);
  if (at >= 0 && out.filter((x) => x.vowel).length > 1) {
    let from = at;
    while (from > 0 && !out[from - 1].vowel && !out[from].gap) from--;
    const run = out.slice(from, at).map((x) => x.t);
    const start = from === 0 || out[from].gap ? run.length : onsetLength(run, "ru");
    out[at - start].mark = true;
  }
  return out.map((x) => (x.gap ? " " : "") + (x.mark ? "ˈ" : "") + x.t).join("");
}

/** Wörter, die eSpeak falsch betont. Die Zahl ist der betonte Vokal, gezählt ab 0. Mehrdeutige stehen in der häufigeren Form. */
const RU_STRESS = Object.fromEntries("уже1 сорок0 дорогой2 глаза1 цвета1 леса1 края1 мастера2 повара2 учителя3 профессора3 директора3 голоса2 катера2 поезда2 паспорта2 воды1 саду1 лесу1 году1 полу1 углу1 мосту1 порту1 шкафу1 берегу2 снегу1 часу1 краю1 еды1 потом1 стоит0 дела1 слова1 мука1 города0 стороны0 перед0 поводу0 машин1 сектора0 номера0 острова0 договора2 авто1 судей1 экосистем3 карьеру1 карьеры1 применим1 берег0 берега0 лагеря0 озера0 сахара0 стекла1 корпуса0 вечера0 темно1 светло1 доктора0 образа0 адреса0 жены1 сестры1 зубов1 самому2 отпуска0 облака2 временной2 зерна1 хаос0 биткойн1 противоречив3 тенге1".split(" ").map((x) => [x.slice(0, -1), +x.slice(-1)]));
const RU_LETTER_VOWELS = /[аоуыэиеёюя]/g;
/** ё wird im Alltag meist als е geschrieben, klingt aber anders und ist immer betont: еще → ещё. Eindeutige Wörter, dann Wortteile. */
const RU_YO = new Map(("ещё её неё моё твоё своё моём твоём своём чьё жильё бельё сырьё боёв звёзды звёзд колёса озёр сёла счёт счёте счётом насчёт путём днём огнём рулём рублём дождём четырёх трёх двумястами вперёд " +
  "мёд мёда мёдом лёд ёлка ёлки ёлку берёт берёте берём идёт идём идёте даёт даём даёте живёт живём живёте поёт поём поёте пьёт пьём пьёте бьёт льёт ждёт ждём ждёте зовёт зовём растёт растём несёт несём везёт везём ведёт ведём ведёте шлёт врёт " +
  "шёл пошёл пришёл нашёл ушёл прошёл зашёл дошёл подошёл перешёл сошёл обошёл вёл вёз учёба учёбы учёбу учёбе приём приёма приёме приёмы объём объёма объёме объёмы подъём подъёма разъём причём почём нипочём вдвоём втроём семьёй землёй статьёй " +
  "партнёр актёр режиссёр шофёр волонтёр монтёр боксёр дирижёр ковёр костёр чёткий чётко твёрдо жёстко мёртв лёгок тяжёл дёшев дёшево серьёзно надёжно определённо неопределённо всерьёз неподалёку серьёзны учёт учётом учёта учёту зачёт взлёт пчёлы пчёл щёки жёсткий пёс молодёжь молодёжи молодёжью рубёж чертёж платёж " +
  "имён времён племён стёр тёр мёртвый причёска причёску причёски тётя тёти тётю тёте тётей клён утёс осёл козёл орёл котёл посёлок посёлка посёлке кошелёк чёрт ёж ёмкость шёлк шёпот шёпотом щётка щётку щётки плёнка плёнку плёнки разделён подчинён введён убеждён напряжён потрясён влюблён искажён сокращён возбуждён приобрёл изобрёл произвёл провёл привёл перевёл привлёк произнёс принёс унёс лёг туберкулёз нёс произошёл распространён лишён определённы твёрд жён колёс слоёв гнёзд секретарём словарём вратарём напряжённость напряжённости договорённости договорённость осведомлённости протяжённость отчётность отчётности подотчётности развёртывания подчёркивает заёмщик заём займёт начнём начнёт начнёте начнётся пётр фёдор семён артём алёна алёша").split(" ").map((w) => [w.replace("ё", "е"), w]));
const RU_YO_PARTS = [
  // Eigenschaftswörter mit allen Endungen: зелёный, зелёная, зелёного ...
  ...("(?:по|не|полу)?зелён чёрн жёлт тёпл тёмн мёртв твёрд (?:не)?надёжн (?:не)?серьёзн жёстк лёгк нелёгк дешёв недешёв тяжёл нетяжёл солён копчён варён кручён печён тушён четвёрт чётк нечётк весёл " +
    "(?:не)?определённ учён влюблённ напряжённ заключённ подчинённ приёмн самолётн вертолётн расчётн отчётн учётн партнёрск актёрск режиссёрск берёзов слёзн пёстр жёлтеньк зелёненьк чёрненьк шёлков счётн").split(" ")
    .filter((x) => x.includes("ё")).map((x) => `^${x}(?=(?:(?:ы|(?<=к)и)(?:[йемх]|ми)|ая|ую|ое|ого|ому|ой|ом)$)`),
  // Hauptwörter und Zusammensetzungen
  ...("самолёт вертолёт звездолёт перелёт полёт прилёт отлёт налёт пролёт взлёт расчёт отчёт зачёт счёт учёт объём приём подъём партнёр актёр режиссёр экспортёр импортёр волонтёр монтёр шофёр тренажёр").split(" ")
    .map((x) => `^${x}(?=(?:а|у|е|ы|ом|ов|ам|ами|ах|ик|ика|ики|иков|чик|чика|чики|чиков|ство|ства|стве|ством|ша|ши)?$)`),
  "^ребён(?=ок$|к[ауе]$|ком$)", "^берёз(?=[аыуе]$|ой$|к|$)", "^трёх(?=[а-я])", "^четырёх(?=[а-я])", "^(?:не)?(?:над|сер)ёжно(?=ст)", "^(?:не)?серьёзно(?=ст)",
  // Zeitwörter, deren Endung betont ist
  "^придё(?=т$|м$|те$)", "^(?:при|по|у|за|на|пере|до|про|со|об|раз|произо|подо|обо|изо|во|взо|ото|сни)?йдё(?=т$|м$|те$)", "^(?:при|пере|от|у|про|раз|по|за|об)(?:ве[дз]|нес)ё(?=т$|м$|те$)",
  "^(?:пере|из|от|раз|про|при|у|с|со|вос)?(?:да|созда|переда|изда|отда|прода|разда|оста|уста|доста|вста|призна)ё(?=т$|м$|те$)", "^(?:по|за|на|у|пере|до|про)(?:жив|зов|бер|рв|жд|раст|пь|бь|ль|шь)ё(?=т$|м$|те$)",
].map((x) => { const i = x.indexOf("ё"); return [new RegExp(`(${x.slice(0, i)})е(?=${x.slice(i + 1)})`), "$1ё"]; });
function restoreYo(word) {
  if (!word.includes("е") || /[ё\u0301]/.test(word) || word === "теплом" || word === "ульем") return word;
  if (RU_YO.has(word)) return RU_YO.get(word);
  const hit = RU_YO_PARTS.find(([rule]) => rule.test(word));
  return hit ? word.replace(...hit) : word;
}
/** Betonter Vokal laut eSpeak, ё und ein gesetztes Betonungszeichen gehen vor. */
function russianStress(word, spoken) {
  const plain = word.replace(/\u0301/g, ""), count = (plain.match(RU_LETTER_VOWELS) || []).length;
  if (count < 2) return 0;
  if (plain in RU_STRESS) return RU_STRESS[plain];
  const marked = word.indexOf("\u0301"), yo = plain.lastIndexOf("ё");
  const vowelsIn = (t) => (t.match(RU_LETTER_VOWELS) || []).length;
  if (marked > 0) return vowelsIn(word.slice(0, marked)) - 1;
  if (yo >= 0) return vowelsIn(plain.slice(0, yo));
  const before = spoken.includes("ˈ") ? spoken.slice(0, spoken.indexOf("ˈ")) : "";
  return Math.min((before.replace(/ɪ\^/g, "").match(/[aɑeɛəɪiɨɔoɵuʊyʌæɐ]/g) || []).length, count - 1);
}
/** Für Abkürzungen und Zahlen: eSpeak-Ausgabe nur in unsere Zeichen übersetzen. */
const russianSpoken = (t) => t.replace(/"/g, "").replace(/ɭʲ/g, "lʲ").replace(/ɭ/g, "ɫ").replace(/tʃʲ?/g, "tɕ").replace(/ʃ/g, "ʂ").replace(/ʒ/g, "ʐ")
  .replace(/ɕ(?!ː)/g, "ɕː").replace(/tɕː/g, "tɕ").replace(/y/g, "ɨ").replace(/ɑ/g, "a").replace(/ʌ/g, "ə").replace(/ɔ/g, "ə").replace(/ɵ/g, "o").replace(/jj+/g, "j")
  .split(/\s+/).map((w) => placeStress(w, "ru")).join(" ");

/* ------------------------------------------------------------------ Schnittstelle */

const Phonetics = {
  WORDS: 30, // eine ganze Seite in Lautschrift hilft keinem
  VOICES: { de: "de", en: "en-us", sw: "sw", fr: "fr", es: "es", it: "it", ru: "ru" },
  worker: null,

  async speak(text, lang) {
    this.worker ??= startWorker("worker-phonetics.js", "vendor/espeak-ng.js", "vendor/espeak-ng.wasm");
    return (await this.worker).call("ipa", { text, voice: this.VOICES[lang] });
  },

  async russian(words) {
    const parts = words.flatMap((w) => w.toLowerCase().replace(/(?<=[а-яё])-(?=(?:то|нибудь|либо)(?![а-яё]))/g, "=").match(/[а-яё\u0301=]+|[^а-яё\u0301]*[\da-z][^а-яё\u0301]*/g)?.map((t) => ({ t: restoreYo(t), raw: w })) || []);
    if (!parts.length) return "";
    const lines = (await this.speak(parts.map(({ t }) => `${t.replace(/=.*/, "").replace(/\u0301/g, "").replace(/[.,;:!?…]+/g, " ")}.\n`).join(""), "ru")).split("\n");
    if (lines.length !== parts.length) return russianSpoken(lines.join(" "));
    const out = [];
    let held = "";                                          // wartendes kurzes Wort: в, на, не ...
    parts.forEach(({ t, raw }, i) => {
      const vowels = (t.match(RU_LETTER_VOWELS) || []).length;
      const letters = raw.replace(/[^А-ЯЁа-яё]/g, "");
      if (!/[а-яё]/.test(t) || (letters.length > 1 && letters.length < 6 && letters === letters.toUpperCase() && !vowels)) {
        if (held) out.push(russianWord(held, -1));
        held = "";
        out.push(russianSpoken(lines[i]));
      } else if (!held && RU_CLITICS.has(t) && parts[i + 1] && /[а-яё]/.test(parts[i + 1].t) && !/[.,;:!?]$/.test(raw)) held = t;
      else {
        const extra = (held.match(RU_LETTER_VOWELS) || []).length;
        const stress = russianStress(t.replace("=", ""), lines[i]);
        // Betontes -ешь, -ется, -емся, -етесь ist immer ё: живёшь, придётся
        const yo = t.match(/^(.*)е(шь|тся|мся|тесь)$/), spelled = yo && vowels > 1 && (yo[1].match(RU_LETTER_VOWELS) || []).length === stress ? `${yo[1]}ё${yo[2]}` : t;
        out.push(russianWord((held ? `${held}_` : "") + spelled.replace(/[\u0301=]/g, ""), extra + stress));
        held = "";
      }
    });
    return out.join(" ");
  },

  async swahili(words) {
    const out = [];
    for (const w of words) {
      const t = w.toLowerCase().replace(/[’‘`´]/g, "'").replace(/[^a-z\d'-]/g, "");
      if (/\d/.test(t)) out.push((await this.speak(t, "sw")).replace(/r/g, "ɾ").replace(/e/g, "ɛ").replace(/o/g, "ɔ").split(/\s+/).map((x) => placeStress(x, "sw")).join(" "));
      else out.push(t.split("-").map(swahiliWord).join("-"));
    }
    return out.filter(Boolean).join(" ");
  },

  async ipa(text, lang) {
    const words = text.split(/\s+/).filter(Boolean);
    if (!this.VOICES[lang] || !words.length) return "";
    const some = words.slice(0, this.WORDS);
    try {
      const res = lang === "ru" ? await this.russian(some) : lang === "sw" ? await this.swahili(some)
        : tidy(await this.speak(some.join(" "), lang), lang);
      return res && words.length > this.WORDS ? `${res} …` : res;
    } catch {
      this.worker = null;
      return ""; // Lautschrift ist Zugabe, die Übersetzung geht auch ohne
    }
  },
};
