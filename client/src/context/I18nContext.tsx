import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type Language = 'EN' | 'ES';

const TRANSLATIONS: Record<Language, Record<string, string>> = {
  EN: {
    'nav.dashboard': 'Dashboard',
    'nav.settings': 'Settings',
    'nav.docs': 'Docs',
    'nav.support': 'Support',
    'nav.logout': 'Logout',
    'dashboard.welcome': 'Welcome',
    'dashboard.overview': 'Your Financial Overview',
    'dashboard.balance': 'Overall Balance',
    'dashboard.spending': 'Spending by Category',
    'dashboard.cashflow': 'Cashflow Analytics',
    'dashboard.savingsRate': 'Savings Rate',
    'dashboard.addTx': 'Add New Transaction',
    'dashboard.quickActions': 'Quick Actions',
    'dashboard.recentTx': 'Recent Transactions',
    'dashboard.goals': 'Your Financial Goals',
    'dashboard.budgets': 'Monthly Budgets',
    'dashboard.recurring': 'Upcoming Bills & Income',
    'dashboard.showForm': 'Show Form',
    'dashboard.hideForm': 'Hide Form',
    'dashboard.exportCsv': 'Export CSV',
    'dashboard.importCsv': 'Import CSV',
    'dashboard.manageCategories': 'Manage Categories',
    'budget.onTrack': 'On Track',
    'budget.warning': '80% Warning',
    'budget.over': 'Over Budget',
    'settings.title': 'Account Settings',
    'settings.profile': 'Profile & Currency',
    'settings.password': 'Change Password',
    'settings.preferences': 'Appearance & Language',
    'auth.signInTitle': 'Sign in to Financial Manager',
    'auth.signInBtn': 'Sign in',
    'auth.signUpTitle': 'Create account',
    'auth.signUpBtn': 'Sign up',
  },
  ES: {
    'nav.dashboard': 'Panel',
    'nav.settings': 'Ajustes',
    'nav.docs': 'Docs',
    'nav.support': 'Soporte',
    'nav.logout': 'Cerrar sesión',
    'dashboard.welcome': 'Bienvenido',
    'dashboard.overview': 'Tu Resumen Financiero',
    'dashboard.balance': 'Balance General',
    'dashboard.spending': 'Gastos por Categoría',
    'dashboard.cashflow': 'Análisis de Flujo',
    'dashboard.savingsRate': 'Tasa de Ahorro',
    'dashboard.addTx': 'Nueva Transacción',
    'dashboard.quickActions': 'Acciones Rápidas',
    'dashboard.recentTx': 'Transacciones Recientes',
    'dashboard.goals': 'Tus Metas Financieras',
    'dashboard.budgets': 'Presupuestos Mensuales',
    'dashboard.recurring': 'Pagos e Ingresos Recurrentes',
    'dashboard.showForm': 'Mostrar Formulario',
    'dashboard.hideForm': 'Ocultar Formulario',
    'dashboard.exportCsv': 'Exportar CSV',
    'dashboard.importCsv': 'Importar CSV',
    'dashboard.manageCategories': 'Gestionar Categorías',
    'budget.onTrack': 'En Camino',
    'budget.warning': 'Alerta 80%',
    'budget.over': 'Presupuesto Excedido',
    'settings.title': 'Configuración de Cuenta',
    'settings.profile': 'Perfil y Moneda',
    'settings.password': 'Cambiar Contraseña',
    'settings.preferences': 'Apariencia e Idioma',
    'auth.signInTitle': 'Iniciar sesión en Financial Manager',
    'auth.signInBtn': 'Iniciar sesión',
    'auth.signUpTitle': 'Crear cuenta',
    'auth.signUpBtn': 'Registrarse',
  },
};

const LANG_KEY = 'fm_lang';

interface I18nContextValue {
  lang: Language;
  setLang: (next: Language) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function getInitialLang(): Language {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'EN' || saved === 'ES') {
      return saved;
    }
  } catch {
    // ignore storage error
  }
  return 'EN';
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(getInitialLang);

  useEffect(() => {
    document.documentElement.lang = lang.toLowerCase();
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore storage error
    }
  }, [lang]);

  const setLang = useCallback((next: Language) => setLangState(next), []);
  const t = useCallback((key: string) => TRANSLATIONS[lang][key] ?? key, [lang]);

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return ctx;
}
