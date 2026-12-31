import { hoursText } from '../content/course-text.ts';
import { levelById, projectOfLevel } from '../content/index.ts';
import { useProgress } from '../progress/progress.ts';
import { markProject, openStart } from '../session.ts';
import { shortcut } from '../shortcuts.ts';
import { speaks } from '../voice/lines.ts';
import { Part } from './Part.tsx';
import { ProgressPart } from './ProgressPieces.tsx';
import { ScreenBar } from './ScreenBar.tsx';

function Buttons({ level, isDone }: { level: number; isDone: boolean }) {
  const toggle = () => markProject(level, !isDone);
  if (isDone) {
    return (
      <>
        <button className="button-side" type="button" onClick={toggle} {...shortcut('D')}>
          Not done yet
        </button>
        <button className="button-main" type="button" onClick={openStart} {...shortcut('Enter', 'ArrowLeft')}>
          Back to the path
        </button>
      </>
    );
  }
  return (
    <>
      <button className="button-side" type="button" onClick={openStart} {...shortcut('ArrowLeft')}>
        Back
      </button>
      <button className="button-main" type="button" onClick={toggle} {...shortcut('D')}>
        Mark as done
      </button>
    </>
  );
}

export function ProjectScreen({ level: id }: { level: number }) {
  const isDone = useProgress((progress) => progress.projects[id]?.isDone ?? false);
  const { number, name } = levelById(id);
  const project = projectOfLevel(id);
  if (!project) return null;
  return (
    <>
      <ScreenBar
        closes="project"
        progress={<ProgressPart label="Project" share={isDone ? 1 : 0} />}
        note={isDone ? 'Done' : ''}
      />
      <div className="screen">
        <p className="kicker">
          Level {number}: {name}. Build it
        </p>
        <h2 ref={speaks(project.title)}>{project.title}</h2>
        <Part title="What you build" text={project.goal} />
        <Part title="What you need" text={project.needs} />
        <Part title="Time" text={hoursText(project)} />
        <h3 ref={speaks('Step by step')}>Step by step</h3>
        <ol className="steps">
          {project.steps.map((step) => (
            <li key={step} ref={speaks(step)}>
              {step}
            </li>
          ))}
        </ol>
        <Part title="Done when" text={project.doneWhen} />
      </div>
      <div className="action-bar">
        <div>
          <Buttons level={id} isDone={isDone} />
        </div>
      </div>
    </>
  );
}
