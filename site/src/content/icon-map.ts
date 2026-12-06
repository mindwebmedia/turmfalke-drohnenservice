/**
 * Icon Namen für Inhalte (benefits, trust, deliverables ...) und für die Oberfläche.
 * Links der Name, den Inhalte verwenden. Rechts das Lucide Icon (ISC Lizenz), aus dem
 * `npm run gen:icons` die Pfade nach src/components/ui/icons.generated.ts schreibt.
 *
 * Neues Icon: in der passenden Gruppe eintragen, dann `npm run gen:icons` und `npm run docs` ausführen.
 */
export const ICON_GROUPS = {
  'Wärmebild und Wetter': {
    thermal: 'ThermometerSun',
    thermometer: 'Thermometer',
    flame: 'Flame',
    snow: 'Snowflake',
    sun: 'Sun',
    wind: 'Wind',
    rain: 'CloudRain',
    droplets: 'Droplets',
  },
  'Objekte und Branchen': {
    solar: 'SolarPanel',
    roof: 'House',
    building: 'Building2',
    factory: 'Factory',
    warehouse: 'Warehouse',
    construction: 'Construction',
    helmet: 'HardHat',
    landmark: 'Landmark',
    leaf: 'Leaf',
    tractor: 'Tractor',
    wheat: 'Wheat',
    trees: 'Trees',
    binoculars: 'Binoculars',
    mountain: 'Mountain',
  },
  'Technik und Verfahren': {
    drone: 'Drone',
    camera: 'Camera',
    video: 'Video',
    film: 'Clapperboard',
    image: 'Image',
    zoom: 'ZoomIn',
    scan: 'ScanSearch',
    eye: 'Eye',
    crosshair: 'Crosshair',
    satellite: 'Satellite',
    ruler: 'Ruler',
    compass: 'DraftingCompass',
    cube: 'Box',
    layers: 'Layers',
    gauge: 'Gauge',
    zap: 'Zap',
    plug: 'PlugZap',
    battery: 'BatteryCharging',
    wrench: 'Wrench',
  },
  'Ergebnis und Unterlagen': {
    report: 'FileText',
    'report-check': 'FileCheck2',
    checklist: 'ListChecks',
    clipboard: 'ClipboardList',
    download: 'Download',
    monitor: 'Monitor',
    target: 'Target',
    idea: 'Lightbulb',
    sparkles: 'Sparkles',
  },
  'Preis und Zeit': {
    euro: 'Euro',
    price: 'BadgeEuro',
    coins: 'HandCoins',
    receipt: 'Receipt',
    tag: 'Tag',
    percent: 'Percent',
    'trending-down': 'TrendingDown',
    calculator: 'Calculator',
    clock: 'Clock',
    timer: 'Timer',
    hourglass: 'Hourglass',
    calendar: 'CalendarDays',
    repeat: 'Repeat',
    history: 'History',
  },
  'Vertrauen und Menschen': {
    shield: 'ShieldCheck',
    lock: 'Lock',
    badge: 'BadgeCheck',
    scale: 'Scale',
    briefcase: 'Briefcase',
    handshake: 'Handshake',
    users: 'Users',
    user: 'UserRound',
  },
  'Ort': {
    map: 'Map',
    pin: 'MapPin',
    route: 'Route',
    globe: 'Globe',
  },
  'Kontakt': {
    phone: 'Phone',
    mail: 'Mail',
    message: 'MessageSquare',
  },
  'Oberfläche': {
    check: 'Check',
    'check-circle': 'CircleCheck',
    alert: 'TriangleAlert',
    info: 'Info',
    help: 'CircleHelp',
    search: 'Search',
    'arrow-right': 'ArrowRight',
    'arrow-up-right': 'ArrowUpRight',
    'chevron-down': 'ChevronDown',
    'chevron-right': 'ChevronRight',
    external: 'ExternalLink',
    menu: 'Menu',
    close: 'X',
    plus: 'Plus',
    minus: 'Minus',
  },
} as const;

type Groups = typeof ICON_GROUPS;
export type IconName = { [Group in keyof Groups]: keyof Groups[Group] }[keyof Groups];

/** Alle Icons in einer Liste: Name in den Inhalten und Name des Lucide Icons. */
export const ICON_MAP = Object.assign({}, ...Object.values(ICON_GROUPS)) as Record<IconName, string>;
export const ICON_NAMES = Object.keys(ICON_MAP) as [IconName, ...IconName[]];
