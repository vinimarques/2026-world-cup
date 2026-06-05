import { useLanguage } from '../i18n/LanguageContext';
import { LanguageToggle } from './LanguageToggle';
import { MStripe } from './MStripe';

export function Header() {
  const { t } = useLanguage();
  return (
    <header className="site-header">
      <div className="site-header__bar">
        <div className="site-header__brand">
          <span className="site-header__mark" aria-hidden="true">
            <MStripe className="m-stripe--mark" />
          </span>
          <span className="site-header__kicker">FIFA 2026</span>
        </div>
        <LanguageToggle />
      </div>
      <MStripe />
      <div className="site-header__hero">
        <h1 className="site-header__title">{t('app.title')}</h1>
        <p className="site-header__subtitle">{t('app.subtitle')}</p>
      </div>
    </header>
  );
}
