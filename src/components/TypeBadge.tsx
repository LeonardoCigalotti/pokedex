import { TYPES } from '../constants';
import { useLang } from '../i18n';

export function TypeBadge({ type, small }: { type: string; small?: boolean }) {
  const lang = useLang();
  return (
    <span className={small ? 'type-badge small' : 'type-badge'} style={{ background: TYPES[type]?.color }}>
      {TYPES[type]?.label[lang] ?? type}
    </span>
  );
}
