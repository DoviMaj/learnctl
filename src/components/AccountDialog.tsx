import { useState } from 'react';
import { deleteAccount, signOut, useAccount } from '../progress/account.ts';
import { closeDialog } from '../ui.ts';
import { Dialog } from './Dialog.tsx';

export function AccountDialog() {
  const email = useAccount((account) => account.email);
  const [isSure, setIsSure] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [note, setNote] = useState('');

  const run = async (work: () => Promise<void>) => {
    setNote('');
    setIsBusy(true);
    try {
      await work();
      closeDialog();
    } catch {
      setNote('That didn’t work. Check your connection and try again.');
      setIsBusy(false);
    }
  };
  const askOrDelete = () => {
    if (isSure) return run(deleteAccount);
    setIsSure(true);
    setNote('This deletes your account and the progress saved in it. This browser keeps its own copy.');
  };

  return (
    <Dialog
      id="account"
      title="Your account"
      actions={
        <>
          {' '}
          <button className="button-main" type="button" disabled={isBusy} onClick={closeDialog}>
            Done
          </button>
          <button className="button-side" type="button" disabled={isBusy} onClick={() => run(signOut)}>
            Sign out
          </button>
          <button className="button-side" type="button" disabled={isBusy} onClick={askOrDelete}>
            {isSure ? 'Yes, delete it' : 'Delete account'}
          </button>
        </>
      }
    >
      <p className="account-text">
        You’re signed in as <b>{email}</b>. Your progress is the same on every device where you sign in.
      </p>
      <p className="status-note" role="status">
        {note}
      </p>
    </Dialog>
  );
}
