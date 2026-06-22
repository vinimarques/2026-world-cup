import { useLanguage } from '../i18n/LanguageContext';

export type FilterMode = 'all' | 'groups' | 'knockout';

interface FilterBarProps {
  mode: FilterMode;
  onModeChange: (mode: FilterMode) => void;
  group: string | null;
  onGroupChange: (group: string | null) => void;
  query: string;
  onQueryChange: (query: string) => void;
  groupLetters: string[];
}

export function FilterBar({
  mode,
  onModeChange,
  group,
  onGroupChange,
  query,
  onQueryChange,
  groupLetters,
}: FilterBarProps) {
  const { t } = useLanguage();

  const tabs: { id: FilterMode; label: string }[] = [
    { id: 'all', label: t('filter.all') },
    { id: 'groups', label: t('filter.groups') },
    { id: 'knockout', label: t('filter.knockout') },
  ];

  return (
    <div className="filter-bar">
      <nav className="filter-bar__nav" aria-label={t('filter.nav_label')}>
        <div className="filter-bar__tabs" role="tablist">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mode === tab.id}
              className={`filter-tab${mode === tab.id ? ' is-active' : ''}`}
              onClick={() => {
                onModeChange(tab.id);
                if (tab.id !== 'groups') onGroupChange(null);
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <a className="filter-tab filter-tab--link" href="#past-matches">
          {t('filter.past')}
        </a>
      </nav>

      {mode === 'groups' && (
        <div className="filter-bar__groups">
          <button
            type="button"
            className={`group-chip${group === null ? ' is-active' : ''}`}
            aria-pressed={group === null}
            onClick={() => onGroupChange(null)}
          >
            {t('filter.all')}
          </button>
          {groupLetters.map((g) => (
            <button
              key={g}
              type="button"
              className={`group-chip${group === g ? ' is-active' : ''}`}
              aria-pressed={group === g}
              onClick={() => onGroupChange(g)}
            >
              {g}
            </button>
          ))}
        </div>
      )}

      <input
        type="search"
        className="filter-bar__search"
        placeholder={t('filter.search')}
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        aria-label={t('filter.search')}
      />
    </div>
  );
}
