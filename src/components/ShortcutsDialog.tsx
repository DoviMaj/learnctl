import { Fragment } from 'react';
import { closeDialog } from '../ui.ts';
import { Dialog } from './Dialog.tsx';

const SHORTCUTS: [keys: string[], action: string][] = [
  [['Enter'], 'Main button: start, check, continue'],
  [['←', '→'], 'Previous or next screen. In a quiz, ← opens the lesson'],
  [['1', '9'], 'Answer, or pick a path on the start page'],
  [['↑', '↓'], 'Move between the answers'],
  [['Backspace'], 'Take back the last word'],
  [['Space', ',', '.'], 'Animation: play, back, step'],
  [['L'], 'Voice on or off'],
  [['C'], 'Choose a voice'],
  [['−', '+'], 'Read slower or faster'],
  [['J', 'K'], 'Move down or up the list of lessons'],
  [['P', 'V', 'M'], 'Path, review, mixed test'],
  [['D'], 'Day or night'],
  [['B'], 'Menu'],
  [['R'], 'Retake a quiz you passed'],
  [['T'], 'Sound on or off'],
  [['Esc'], 'Leave, back to the path'],
];

export function ShortcutsDialog() {
  return (
    <Dialog
      id="keys"
      title="Keyboard shortcuts"
      actions={
        <button className="button-main" type="button" data-first-focus onClick={closeDialog}>
          Close
        </button>
      }
    >
      <dl>
        {SHORTCUTS.map(([keys, action]) => (
          <Fragment key={action}>
            <dt>
              {keys.map((key, index) => (
                <Fragment key={key}>
                  {index > 0 && (keys[0] === '1' ? ' to ' : ' ')}
                  <kbd>{key}</kbd>
                </Fragment>
              ))}
            </dt>
            <dd>{action}</dd>
          </Fragment>
        ))}
      </dl>
    </Dialog>
  );
}
