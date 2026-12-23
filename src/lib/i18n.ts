import type { Locale } from '../types/dive-site';

export const UI_STRINGS: Record<
  Locale,
  {
    viewGlobe: string;
    viewList: string;
    help: string;
    settings: string;
    settingsView: string;
    language: string;
    filters: string;
    quickFilters: string;
    filterCertification: string;
    allCertifications: string;
    diveType: string;
    allCountries: string;
    searchSite: string;
    siteNamePlaceholder: string;
    country: string;
    clearFilters: string;
    resetGlobe: string;
    allYear: string;
    monthFilter: string;
    monthGroup: string;
    monthSectionTitle: string;
    monthSectionHint: string;
    moreTypes: string;
    selectedTypes: string;
    monthShort: string[];
    monthFull: string[];
    appTitle: string;
    globeAria: string;
    legend: string;
    legendClose: string;
    legendBeginner: string;
    legendBeginnerSub: string;
    legendIntermediate: string;
    legendIntermediateSub: string;
    legendExpert: string;
    legendExpertSub: string;
    onboardingTitle: string;
    onboardingStep1Title: string;
    onboardingStep1Body: string;
    onboardingStep2Title: string;
    onboardingStep2Body: string;
    onboardingStep3Title: string;
    onboardingStep3Body: string;
    onboardingGotIt: string;
    onboardingNeverShow: string;
    presetBestNow: string;
    presetCalm: string;
    presetPelagic: string;
    presetWrecks: string;
    beforeYouGo: string;
    listViewTitle: string;
    listCountSuffix: string;
    viewSheet: string;
    viewOnGlobe: string;
    emptyTitle: string;
    emptyDesc: string;
    emptyShowAll: string;
    emptyRemoveMonth: string;
    maxDepthShort: string;
  }
> = {
  es: {
    viewGlobe: 'Globo 3D',
    viewList: 'Lista',
    help: 'Ayuda',
    settings: 'Ajustes',
    settingsView: 'Vista',
    language: 'Idioma',
    filters: 'Filtros',
    quickFilters: 'Filtros rápidos',
    filterCertification: 'Certificación mínima',
    allCertifications: 'Todas',
    diveType: 'Tipo de inmersión',
    allCountries: 'Todos los países',
    searchSite: 'Buscar sitio',
    siteNamePlaceholder: 'Nombre del sitio',
    country: 'País',
    clearFilters: 'Limpiar filtros',
    resetGlobe: 'Centrar globo',
    allYear: 'Todo el año',
    monthFilter: 'Filtro por mes',
    monthGroup: 'Mes del año',
    monthSectionTitle: 'Mes de buceo',
    monthSectionHint: 'Destinos en su mejor época del año',
    moreTypes: 'Más tipos',
    selectedTypes: 'seleccionados',
    monthShort: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
    monthFull: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
    appTitle: 'WhereToScuba — Mapa 3D de Sitios de Buceo',
    globeAria: 'Globo 3D interactivo',
    legend: 'Certificación mínima',
    legendClose: 'Ocultar leyenda',
    legendBeginner: 'Principiante (Open Water)',
    legendBeginnerSub: 'Hasta 18 m',
    legendIntermediate: 'Intermedio (Advanced / Deep)',
    legendIntermediateSub: '18–40 m',
    legendExpert: 'Experto / Técnico / Cueva',
    legendExpertSub: '>40 m o entorno bajo techo',
    onboardingTitle: 'Cómo usar el mapa de buceo',
    onboardingStep1Title: 'Explora',
    onboardingStep1Body: 'Gira el globo y acerca el zoom para ver las distintas zonas de buceo.',
    onboardingStep2Title: 'Elige tu mes',
    onboardingStep2Body: 'Usa la barra inferior para ver qué destinos están en su mejor época.',
    onboardingStep3Title: 'Abre una ficha',
    onboardingStep3Body: 'Toca cualquier punto (o cambia a Vista Lista) para ver profundidad, temporada y consejos.',
    onboardingGotIt: 'Entendido',
    onboardingNeverShow: 'No volver a mostrar',
    presetBestNow: 'Mejor ahora',
    presetCalm: 'Aguas calmas (Open Water)',
    presetPelagic: 'Grandes animales',
    presetWrecks: 'Barcos hundidos',
    beforeYouGo: 'Antes de ir',
    listViewTitle: 'Destinos de buceo',
    listCountSuffix: 'sitios encontrados',
    viewSheet: 'Ver ficha',
    viewOnGlobe: 'Ver en el globo',
    emptyTitle: 'No hay sitios que coincidan',
    emptyDesc: 'Prueba ampliando el mes, la certificación o quitando algún filtro.',
    emptyShowAll: 'Mostrar todos los sitios',
    emptyRemoveMonth: 'Quitar filtro de mes',
    maxDepthShort: 'Máx',
  },
  en: {
    viewGlobe: '3D Globe',
    viewList: 'List',
    help: 'Help',
    settings: 'Settings',
    settingsView: 'View',
    language: 'Language',
    filters: 'Filters',
    quickFilters: 'Quick filters',
    filterCertification: 'Minimum certification',
    allCertifications: 'Any',
    diveType: 'Dive type',
    allCountries: 'All countries',
    searchSite: 'Search sites',
    siteNamePlaceholder: 'Site name',
    country: 'Country',
    clearFilters: 'Clear filters',
    resetGlobe: 'Center globe',
    allYear: 'All year',
    monthFilter: 'Filter by month',
    monthGroup: 'Month of year',
    monthSectionTitle: 'Dive month',
    monthSectionHint: 'Destinations in their best season',
    moreTypes: 'More types',
    selectedTypes: 'selected',
    monthShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    monthFull: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    appTitle: 'WhereToScuba — 3D Dive Site Map',
    globeAria: 'Interactive 3D globe',
    legend: 'Minimum certification',
    legendClose: 'Hide legend',
    legendBeginner: 'Beginner (Open Water)',
    legendBeginnerSub: 'Up to 18 m',
    legendIntermediate: 'Intermediate (Advanced / Deep)',
    legendIntermediateSub: '18–40 m',
    legendExpert: 'Expert / Technical / Cave',
    legendExpertSub: '>40 m or overhead',
    onboardingTitle: 'How to use the dive map',
    onboardingStep1Title: 'Explore',
    onboardingStep1Body: 'Spin the globe and zoom in to discover diving regions around the world.',
    onboardingStep2Title: 'Pick your month',
    onboardingStep2Body: 'Use the bottom bar to see which destinations are in their best season.',
    onboardingStep3Title: 'Open a guide',
    onboardingStep3Body: 'Tap any marker (or switch to List view) for depth, season, and dive tips.',
    onboardingGotIt: 'Got it',
    onboardingNeverShow: 'Don’t show again',
    presetBestNow: 'Best now',
    presetCalm: 'Calm waters (Open Water)',
    presetPelagic: 'Big animals',
    presetWrecks: 'Wrecks',
    beforeYouGo: 'Before you go',
    listViewTitle: 'Dive destinations',
    listCountSuffix: 'sites found',
    viewSheet: 'View guide',
    viewOnGlobe: 'Show on globe',
    emptyTitle: 'No matching dive sites',
    emptyDesc: 'Try widening the month, certification level, or removing a filter.',
    emptyShowAll: 'Show all sites',
    emptyRemoveMonth: 'Clear month filter',
    maxDepthShort: 'Max',
  },
};
