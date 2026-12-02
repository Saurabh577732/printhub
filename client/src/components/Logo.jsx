import { Link } from 'react-router-dom';
import { useConfig } from '../context/ConfigContext';
export default function Logo({ to = '/' }) {
  const { settings } = useConfig();
  return (
    <Link to={to} className="flex items-center gap-2 font-display text-xl font-extrabold">
      <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><circle cx="11" cy="11" r="8" fill="#0090BC" /><circle cx="21" cy="11" r="8" fill="#CF1B5E" fillOpacity=".85" /><circle cx="11" cy="21" r="8" fill="#F2B705" fillOpacity=".85" /><circle cx="21" cy="21" r="8" fill="#14181F" fillOpacity=".85" /></svg>
      {settings?.siteName || 'PrintHub'}
    </Link>
  );
}
