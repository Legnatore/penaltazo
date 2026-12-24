/**
 * Catálogo compartido de equipaciones inspiradas en equipos reales (sin dorsales).
 * Funciona tanto en Node.js (require) como en el navegador (window.PENALTAZO_KITS).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PENALTAZO_KITS = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  const TEAM_KITS = {
    merengue: {
      key: 'merengue',
      name: 'Blanco Real',
      colorFamily: 'white',
      primary: '#ffffff',
      secondary: '#f1f5f9',
      sleeves: '#f8fafc',
      accent: '#d97706',
      shorts: '#f1f5f9',
      sockTop: '#d97706',
      sockMain: '#ffffff',
      jerseyPattern: 'linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%)',
      scoreBg: 'linear-gradient(180deg, #ffffff 0%, #e2e8f0 100%)',
      scoreColor: '#0f172a'
    },
    blaugrana: {
      key: 'blaugrana',
      name: 'Blaugrana',
      colorFamily: 'blaugrana',
      primary: '#a50044',
      secondary: '#004d98',
      sleeves: '#004d98',
      accent: '#facc15',
      shorts: '#003b7a',
      sockTop: '#a50044',
      sockMain: '#004d98',
      jerseyPattern: 'repeating-linear-gradient(90deg, #a50044 0px, #a50044 8px, #004d98 8px, #004d98 16px)',
      scoreBg: 'linear-gradient(180deg, #a50044 0%, #004d98 100%)',
      scoreColor: '#facc15'
    },
    rojiblanco: {
      key: 'rojiblanco',
      name: 'Rojiblanco',
      colorFamily: 'red-white',
      primary: '#dc2626',
      secondary: '#ffffff',
      sleeves: '#dc2626',
      accent: '#1e3a8a',
      shorts: '#1e3a8a',
      sockTop: '#1e3a8a',
      sockMain: '#dc2626',
      jerseyPattern: 'repeating-linear-gradient(90deg, #dc2626 0px, #dc2626 7px, #ffffff 7px, #ffffff 14px)',
      scoreBg: 'linear-gradient(180deg, #dc2626 0%, #991b1b 100%)',
      scoreColor: '#ffffff'
    },
    verdiblanco: {
      key: 'verdiblanco',
      name: 'Verdiblanco',
      colorFamily: 'green-white',
      primary: '#16a34a',
      secondary: '#ffffff',
      sleeves: '#16a34a',
      accent: '#facc15',
      shorts: '#ffffff',
      sockTop: '#16a34a',
      sockMain: '#ffffff',
      jerseyPattern: 'repeating-linear-gradient(90deg, #16a34a 0px, #16a34a 7px, #ffffff 7px, #ffffff 14px)',
      scoreBg: 'linear-gradient(180deg, #16a34a 0%, #14532d 100%)',
      scoreColor: '#facc15'
    },
    carbayon: {
      key: 'carbayon',
      name: 'Azul Real',
      colorFamily: 'blue',
      primary: '#0052cc',
      secondary: '#003580',
      sleeves: '#0052cc',
      accent: '#facc15',
      shorts: '#ffffff',
      sockTop: '#facc15',
      sockMain: '#003580',
      jerseyPattern: 'linear-gradient(135deg, #0052cc 0%, #003580 100%)',
      scoreBg: 'linear-gradient(180deg, #0052cc 0%, #003580 100%)',
      scoreColor: '#facc15'
    },
    laroja: {
      key: 'laroja',
      name: 'Roja Clásica',
      colorFamily: 'red',
      primary: '#dc2626',
      secondary: '#991b1b',
      sleeves: '#dc2626',
      accent: '#facc15',
      shorts: '#1e3a8a',
      sockTop: '#facc15',
      sockMain: '#991b1b',
      jerseyPattern: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
      scoreBg: 'linear-gradient(180deg, #dc2626 0%, #991b1b 100%)',
      scoreColor: '#facc15'
    },
    albiceleste: {
      key: 'albiceleste',
      name: 'Albiceleste',
      colorFamily: 'sky-white',
      primary: '#38bdf8',
      secondary: '#ffffff',
      sleeves: '#38bdf8',
      accent: '#facc15',
      shorts: '#0f172a',
      sockTop: '#38bdf8',
      sockMain: '#ffffff',
      jerseyPattern: 'repeating-linear-gradient(90deg, #38bdf8 0px, #38bdf8 7px, #ffffff 7px, #ffffff 14px)',
      scoreBg: 'linear-gradient(180deg, #38bdf8 0%, #0284c7 100%)',
      scoreColor: '#ffffff'
    },
    canarinha: {
      key: 'canarinha',
      name: 'Canarinha',
      colorFamily: 'yellow',
      primary: '#fde047',
      secondary: '#eab308',
      sleeves: '#fde047',
      accent: '#16a34a',
      shorts: '#1d4ed8',
      sockTop: '#16a34a',
      sockMain: '#fde047',
      jerseyPattern: 'linear-gradient(135deg, #fde047 0%, #eab308 100%)',
      scoreBg: 'linear-gradient(180deg, #fde047 0%, #eab308 100%)',
      scoreColor: '#14532d'
    },
    xeneize: {
      key: 'xeneize',
      name: 'Azul y Oro',
      colorFamily: 'navy-gold',
      primary: '#003893',
      secondary: '#facc15',
      sleeves: '#003893',
      accent: '#facc15',
      shorts: '#002b70',
      sockTop: '#facc15',
      sockMain: '#003893',
      jerseyPattern: 'linear-gradient(180deg, #003893 0%, #003893 34%, #facc15 34%, #facc15 66%, #003893 66%, #003893 100%)',
      scoreBg: 'linear-gradient(180deg, #003893 0%, #002b70 100%)',
      scoreColor: '#facc15'
    },
    millonario: {
      key: 'millonario',
      name: 'Banda Roja',
      colorFamily: 'white-sash',
      primary: '#ffffff',
      secondary: '#dc2626',
      sleeves: '#ffffff',
      accent: '#dc2626',
      shorts: '#111827',
      sockTop: '#dc2626',
      sockMain: '#ffffff',
      jerseyPattern: 'linear-gradient(135deg, #ffffff 0%, #ffffff 37%, #dc2626 37%, #dc2626 63%, #ffffff 63%, #ffffff 100%)',
      scoreBg: 'linear-gradient(180deg, #ffffff 0%, #f1f5f9 100%)',
      scoreColor: '#b91c1c'
    },
    aurinegro: {
      key: 'aurinegro',
      name: 'Aurinegro',
      colorFamily: 'yellow',
      primary: '#fde047',
      secondary: '#facc15',
      sleeves: '#111827',
      accent: '#111827',
      shorts: '#111827',
      sockTop: '#111827',
      sockMain: '#fde047',
      jerseyPattern: 'linear-gradient(135deg, #fde047 0%, #facc15 100%)',
      scoreBg: 'linear-gradient(180deg, #fde047 0%, #facc15 100%)',
      scoreColor: '#111827'
    },
    rossonero: {
      key: 'rossonero',
      name: 'Rossonero',
      colorFamily: 'red-black',
      primary: '#dc2626',
      secondary: '#111827',
      sleeves: '#111827',
      accent: '#dc2626',
      shorts: '#111827',
      sockTop: '#dc2626',
      sockMain: '#111827',
      jerseyPattern: 'repeating-linear-gradient(90deg, #dc2626 0px, #dc2626 7px, #111827 7px, #111827 14px)',
      scoreBg: 'linear-gradient(180deg, #dc2626 0%, #111827 100%)',
      scoreColor: '#ffffff'
    },
    nerazzurro: {
      key: 'nerazzurro',
      name: 'Nerazzurro',
      colorFamily: 'blue-black',
      primary: '#1d4ed8',
      secondary: '#111827',
      sleeves: '#111827',
      accent: '#facc15',
      shorts: '#111827',
      sockTop: '#1d4ed8',
      sockMain: '#111827',
      jerseyPattern: 'repeating-linear-gradient(90deg, #1d4ed8 0px, #1d4ed8 7px, #111827 7px, #111827 14px)',
      scoreBg: 'linear-gradient(180deg, #1d4ed8 0%, #111827 100%)',
      scoreColor: '#facc15'
    },
    bianconero: {
      key: 'bianconero',
      name: 'Bianconero',
      colorFamily: 'black-white',
      primary: '#111827',
      secondary: '#ffffff',
      sleeves: '#111827',
      accent: '#facc15',
      shorts: '#111827',
      sockTop: '#facc15',
      sockMain: '#111827',
      jerseyPattern: 'repeating-linear-gradient(90deg, #111827 0px, #111827 7px, #ffffff 7px, #ffffff 14px)',
      scoreBg: 'linear-gradient(180deg, #111827 0%, #374151 100%)',
      scoreColor: '#facc15'
    },
    naranja: {
      key: 'naranja',
      name: 'Naranja Mecánica',
      colorFamily: 'orange',
      primary: '#fb923c',
      secondary: '#ea580c',
      sleeves: '#fb923c',
      accent: '#0f172a',
      shorts: '#0f172a',
      sockTop: '#0f172a',
      sockMain: '#ea580c',
      jerseyPattern: 'linear-gradient(135deg, #fb923c 0%, #ea580c 100%)',
      scoreBg: 'linear-gradient(180deg, #fb923c 0%, #ea580c 100%)',
      scoreColor: '#0f172a'
    },
    parisino: {
      key: 'parisino',
      name: 'Azul París',
      colorFamily: 'navy-red',
      primary: '#0f2557',
      secondary: '#dc2626',
      sleeves: '#0f2557',
      accent: '#dc2626',
      shorts: '#0f2557',
      sockTop: '#dc2626',
      sockMain: '#0f2557',
      jerseyPattern: 'linear-gradient(90deg, #0f2557 0%, #0f2557 32%, #ffffff 32%, #ffffff 37%, #dc2626 37%, #dc2626 63%, #ffffff 63%, #ffffff 68%, #0f2557 68%, #0f2557 100%)',
      scoreBg: 'linear-gradient(180deg, #0f2557 0%, #1e3a8a 100%)',
      scoreColor: '#ffffff'
    },
    violeta: {
      key: 'violeta',
      name: 'Violeta',
      colorFamily: 'purple',
      primary: '#7c3aed',
      secondary: '#ffffff',
      sleeves: '#7c3aed',
      accent: '#facc15',
      shorts: '#2e1065',
      sockTop: '#facc15',
      sockMain: '#7c3aed',
      jerseyPattern: 'repeating-linear-gradient(90deg, #7c3aed 0px, #7c3aed 7px, #ffffff 7px, #ffffff 14px)',
      scoreBg: 'linear-gradient(180deg, #7c3aed 0%, #2e1065 100%)',
      scoreColor: '#facc15'
    },
    gunner: {
      key: 'gunner',
      name: 'Cañonero',
      colorFamily: 'red',
      primary: '#dc2626',
      secondary: '#b91c1c',
      sleeves: '#ffffff',
      accent: '#ffffff',
      shorts: '#f8fafc',
      sockTop: '#dc2626',
      sockMain: '#ffffff',
      jerseyPattern: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
      scoreBg: 'linear-gradient(180deg, #dc2626 0%, #b91c1c 100%)',
      scoreColor: '#ffffff'
    },
    celeste: {
      key: 'celeste',
      name: 'Celeste',
      colorFamily: 'sky',
      primary: '#67d1ff',
      secondary: '#0ea5e9',
      sleeves: '#67d1ff',
      accent: '#ffffff',
      shorts: '#f8fafc',
      sockTop: '#0ea5e9',
      sockMain: '#f8fafc',
      jerseyPattern: 'linear-gradient(135deg, #67d1ff 0%, #0ea5e9 100%)',
      scoreBg: 'linear-gradient(180deg, #67d1ff 0%, #0ea5e9 100%)',
      scoreColor: '#0f172a'
    },
    hoops: {
      key: 'hoops',
      name: 'Aros Verdes',
      colorFamily: 'green-white',
      primary: '#15803d',
      secondary: '#ffffff',
      sleeves: '#15803d',
      accent: '#facc15',
      shorts: '#f8fafc',
      sockTop: '#15803d',
      sockMain: '#ffffff',
      jerseyPattern: 'repeating-linear-gradient(180deg, #15803d 0px, #15803d 7px, #ffffff 7px, #ffffff 14px)',
      scoreBg: 'linear-gradient(180deg, #15803d 0%, #14532d 100%)',
      scoreColor: '#facc15'
    }
  };

  const KIT_KEYS = Object.keys(TEAM_KITS);

  function isValidKitKey(kitKey) {
    return typeof kitKey === 'string' && Object.prototype.hasOwnProperty.call(TEAM_KITS, kitKey);
  }

  function getKit(kitKey) {
    if (isValidKitKey(kitKey)) return TEAM_KITS[kitKey];
    return TEAM_KITS.carbayon;
  }

  function pickDistinctKit(excludeKeys = [], excludeFamilies = []) {
    const excludedKeySet = new Set(Array.isArray(excludeKeys) ? excludeKeys.filter(Boolean) : [excludeKeys].filter(Boolean));
    const excludedFamilySet = new Set(Array.isArray(excludeFamilies) ? excludeFamilies.filter(Boolean) : [excludeFamilies].filter(Boolean));

    const strictCandidates = KIT_KEYS.filter((k) => {
      if (excludedKeySet.has(k)) return false;
      const family = TEAM_KITS[k].colorFamily;
      return !excludedFamilySet.has(family);
    });

    if (strictCandidates.length > 0) {
      return strictCandidates[Math.floor(Math.random() * strictCandidates.length)];
    }

    const keyOnlyCandidates = KIT_KEYS.filter((k) => !excludedKeySet.has(k));
    if (keyOnlyCandidates.length > 0) {
      return keyOnlyCandidates[Math.floor(Math.random() * keyOnlyCandidates.length)];
    }

    return KIT_KEYS[Math.floor(Math.random() * KIT_KEYS.length)];
  }

  function pickRandomKitPair() {
    const first = pickDistinctKit();
    const firstFamily = TEAM_KITS[first].colorFamily;
    const second = pickDistinctKit([first], [firstFamily]);
    return [first, second];
  }

  function getMiniJerseyStyleString(kitKey) {
    const kit = getKit(kitKey);
    return `--mini-pattern:${kit.jerseyPattern};--mini-sleeves:${kit.sleeves};--mini-accent:${kit.accent};`;
  }

  return {
    TEAM_KITS,
    KIT_KEYS,
    getKit,
    isValidKitKey,
    pickDistinctKit,
    pickRandomKitPair,
    getMiniJerseyStyleString
  };
});
