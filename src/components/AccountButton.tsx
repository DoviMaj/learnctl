import { useAccount } from '../progress/account.ts';
import { openDialog } from '../ui.ts';

/** Nothing in a copy without accounts. */
export function AccountButton({ className }: { className: string }) {
  const email = useAccount((account) => account.email);
  if (email === undefined) return null;
  const open = () => (email ? openDialog('account') : location.assign('/api/sign-in'));
  return (
    <button className={className} type="button" data-account onClick={open}>
      <span>{email || 'Sign in'}</span>
    </button>
  );
}
