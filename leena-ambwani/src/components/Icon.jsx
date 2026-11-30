import { Ico, iconByConst } from './icons';

// Icons referenced by name from the data files ('faBriefcase', …) — resolved against the SVG set.
export default function Icon({ name, icon, ...rest }) {
  const def = icon || iconByConst[name];
  if (!def) return null;
  return <Ico icon={def} {...rest} />;
}
