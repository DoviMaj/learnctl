// The figures of the drawings: people and AI agents, cut from slanted blocks like the houses. Each stands at x, y and looks
// to the front left, or with `heading="right"` to the front right. Nobody wears anything on their head.
import { createContext, useContext, type CSSProperties, type ReactNode } from 'react';
import { Disc } from '../drawing/shapes.tsx';
import { polygonPoints, toScreen } from '../drawing/projection.ts';
import type { Tone } from '../worlds/town/buildings.tsx';
import { Ball } from './shapes3d.tsx';

export type Pose = 'standing' | 'waiting' | 'working' | 'handing over' | 'problem';
/** Colours that no building or crate has, so that an agent stands out. */
export type RobotTone = 'violet' | 'pink' | 'sky';

interface FigureProps {
  x?: number;
  y?: number;
  z?: number;
  size?: number;
  pose?: Pose;
  heading?: 'left' | 'right';
  /** What stands between the body and the hands, such as a bench. Its top is at 1.05, from y = 0.5 on. */
  children?: ReactNode;
}

type Spot = readonly [x: number, y: number, z: number];
type Size = readonly [width: number, depth: number];

const shades = (top: string, left: string, right: string, edge: string) =>
  ({ '--top': top, '--left': left, '--right': right, '--edge': edge }) as CSSProperties;
const ROBOT_TONES: Record<RobotTone, CSSProperties> = {
  violet: shades('#bba6ff', '#8463e6', '#5b3fb8', '#3f2a88'),
  pink: shades('#ff9fd0', '#d94a97', '#a52c70', '#74194c'),
  sky: shades('#8fe0fb', '#219fd0', '#13759c', '#0b5270'),
};
const METAL = shades(
  'light-dark(#8b90a6, #aab0c6)',
  'light-dark(#5a5e74, #787d96)',
  'light-dark(#3f4256, #585c73)',
  '#262838',
);
const DARK_HAIR = shades(
  'light-dark(#4a4350, #6a6272)',
  'light-dark(#332d38, #4b4452)',
  'light-dark(#241f28, #37313d)',
  '#17131a',
);
const RED_HAIR = shades('#c96f3a', '#a9521f', '#823b12', '#5f290a');
const SHOES = shades(
  'light-dark(#5b5360, #8d8593)',
  'light-dark(#3d3742, #6b6471)',
  'light-dark(#2b262f, #524c58)',
  '#1c181f',
);
const SAND = shades('#f0dfc0', '#d9c096', '#b99d70', '#957a4d');
const WHITE_STRIPE = shades('#fff', '#f1f3f5', '#ccd3da', '#5d6675');
const BLACK_STRIPE = shades('#4d5461', '#2b303a', '#1c2027', '#5d6675');
const MASK = shades('#4d5461', '#262a33', '#171a20', '#0c0e12');
const SKINS = {
  light: shades('#ffe3cb', '#f3c6a2', '#d9a27a', '#ad7a54'),
  brown: shades('#dba87c', '#c08a5c', '#9c6b42', '#754d2b'),
  dark: shades('#9b6a4a', '#7d5135', '#5f3b25', '#432716'),
};
const PLATE = '#1e1b38';
const EYE_LIGHT = '#7df0ff';
const EYE_PROBLEM = '#ff9f7a';

const Heading = createContext<'left' | 'right'>('left');
/** Of the lines around each side. Without it, they are as in every other drawing. */
const LineWidth = createContext<number | undefined>(undefined);
const Side = ({ className, corners }: { className: string; corners: readonly Spot[] }) => (
  <polygon className={className} style={{ strokeWidth: useContext(LineWidth) }} points={polygonPoints(corners)} />
);
function useTurn() {
  const heading = useContext(Heading);
  return ([x, y, z]: Spot): Spot => (heading === 'right' ? [y, x, z] : [x, y, z]);
}

const plus = (a: Spot, b: Spot): Spot => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const times = (a: Spot, factor: number): Spot => [a[0] * factor, a[1] * factor, a[2] * factor];
const cross = (a: Spot, b: Spot): Spot => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unitOf = (a: Spot) => times(a, 1 / Math.hypot(...a));
const middleOf = (corners: readonly Spot[]) =>
  times(
    corners.reduce((sum, corner) => plus(sum, corner), [0, 0, 0] as Spot),
    1 / corners.length,
  );

/** Four corners around a point, flat on the ground. */
const flat = ([x, y, z]: Spot, [width, depth]: Size): Spot[] =>
  [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([side, front]) => [x + (side * width) / 2, y + (front * depth) / 2, z]);

/** The side's shade comes from where it looks. The sides at the back can't be seen. */
function shadeOf(side: readonly Spot[], inside: Spot) {
  const [a, b, c, d] = side;
  const across = cross(plus(c, times(a, -1)), plus(d, times(b, -1)));
  const outward = plus(middleOf(side), times(inside, -1));
  const isInward = across[0] * outward[0] + across[1] * outward[1] + across[2] * outward[2] < 0;
  const [right, left, up] = isInward ? times(across, -1) : across;
  if (right + left + up < 0.0001) return undefined;
  if (up > Math.max(right, left)) return 'is-top';
  return left > right ? 'is-left' : 'is-right';
}

interface SolidProps {
  low: readonly Spot[];
  high: readonly Spot[];
  /** Only the walls, for something that goes around another block. */
  isOpen?: boolean;
}
/** A block between two rings of four corners. */
function Solid({ low, high, isOpen }: SolidProps) {
  const turn = useTurn();
  const [bottom, top] = [low.map(turn), high.map(turn)];
  const inside = middleOf([...bottom, ...top]);
  const walls = [0, 1, 2, 3].map((side) => {
    const next = (side + 1) % 4;
    return [bottom[side], bottom[next], top[next], top[side]];
  });
  return (isOpen ? walls : [bottom, ...walls, top]).map((side, index) => {
    const shade = shadeOf(side, inside);
    return shade && <Side key={index} className={shade} corners={side} />;
  });
}
/** Blocks on top of each other: each ring is where one ends and the next begins. */
const Stack = ({ rings }: { rings: readonly (readonly Spot[])[] }) =>
  rings.slice(1).map((ring, index) => <Solid key={index} low={rings[index]} high={ring} />);

/** A straight bar between two points. */
function Beam({ from, to, thickness }: { from: Spot; to: Spot; thickness: number }) {
  const along = unitOf(plus(to, times(from, -1)));
  const side: Spot = Math.abs(along[2]) > 0.98 ? [1, 0, 0] : unitOf(cross(along, [0, 0, 1]));
  const up = cross(side, along);
  const ringAt = (point: Spot) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([a, b]) => plus(point, plus(times(side, (a * thickness) / 2), times(up, (b * thickness) / 2))));
  return <Solid low={ringAt(from)} high={ringAt(to)} />;
}

function Plate({ color, corners }: { color: string; corners: readonly Spot[] }) {
  const turn = useTurn();
  return <polygon fill={color} points={polygonPoints(corners.map(turn))} />;
}
function Joint({ at, radius }: { at: Spot; radius: number }) {
  const [x, y, z] = useTurn()(at);
  return (
    <g style={METAL}>
      <Ball x={x} y={y} z={z} radius={radius} />
    </g>
  );
}

function Parcel({ y = 0.92, z = 0.95 }) {
  const PARCEL = shades('#fff', '#f3efe6', '#d8d1c1', '#9c947f');
  const top = z + 0.43;
  return (
    <g style={PARCEL} data-part="parcel">
      <Solid low={flat([0, y, z], [0.6, 0.6])} high={flat([0, y, top], [0.6, 0.6])} />
      <Plate color="#e2432e" corners={flat([0, y, top], [0.1, 0.6])} />
    </g>
  );
}

/** Puts a figure at its place, with its body behind the children and its hands before them. */
function Figure(props: FigureProps & { body: ReactNode; hands: ReactNode }) {
  const { x = 0, y = 0, z = 0, size = 1, heading = 'left', body, hands, children } = props;
  const { left, top } = toScreen([x, y, z]);
  return (
    <g transform={`translate(${left} ${top}) scale(${size})`}>
      <Disc className="tree-shade" x={0} y={0} radius={0.6} />
      <Heading value={heading}>{body}</Heading>
      {children}
      <Heading value={heading}>{hands}</Heading>
    </g>
  );
}

interface ArmPose {
  elbow: Spot;
  wrist: Spot;
  /** Where the fingers point. */
  reach: Spot;
}
const armDown = (side: number): ArmPose => ({
  elbow: [side * 0.68, 0.06, 0.92],
  wrist: [side * 0.62, 0.24, 0.62],
  reach: [0, 0.1, -1],
});
const armUp = (side: number): ArmPose => ({
  elbow: [side * 0.86, 0.1, 1.08],
  wrist: [side * 0.98, 0.16, 1.5],
  reach: [0, 0, 1],
});
const ROBOT_ARMS: Record<Pose, (side: number) => ArmPose> = {
  standing: armDown,
  waiting: (side) => (side > 0 ? armUp(side) : armDown(side)),
  problem: armUp,
  working: (side) => ({
    elbow: [side * 0.86, 0.3, 1.14],
    wrist: [side * 0.46, 0.84, 1.3],
    reach: [-side * 0.25, 0.25, -1],
  }),
  'handing over': (side) => ({
    elbow: [side * 0.66, 0.3, 0.96],
    wrist: [side * 0.42, 0.62, 1.2],
    reach: [0, 1, 0],
  }),
};

function RobotArm({ side, pose }: { side: number; pose: Pose }) {
  const shoulder: Spot = [side * 0.42, 0, 1.1];
  const { elbow, wrist, reach } = ROBOT_ARMS[pose](side);
  const spread: Spot = pose === 'handing over' ? [0, 0, 1] : [1, 0, 0];
  const finger = (end: number) => {
    const root = plus(wrist, times(spread, end * 0.1));
    return <Beam from={root} to={plus(root, times(unitOf(reach), 0.2))} thickness={0.085} />;
  };
  return (
    <g data-part={side > 0 ? 'near-arm' : 'far-arm'}>
      <Joint at={shoulder} radius={0.14} />
      <Beam from={shoulder} to={elbow} thickness={0.17} />
      <Joint at={elbow} radius={0.14} />
      <Beam from={elbow} to={wrist} thickness={0.17} />
      <g style={METAL}>
        {finger(-1)}
        <Beam from={plus(wrist, times(spread, -0.17))} to={plus(wrist, times(spread, 0.17))} thickness={0.13} />
        {finger(1)}
      </g>
    </g>
  );
}

/** Turns a head: to the side, and down to the work. A point is given from the neck, the front is y. */
const headAt =
  (neck: Spot, aside: number, down: number) =>
  ([x, y, z]: Spot): Spot => {
    const ahead = y * Math.cos(down) + z * Math.sin(down);
    const high = z * Math.cos(down) - y * Math.sin(down);
    return plus(neck, [
      x * Math.cos(aside) + ahead * Math.sin(aside),
      ahead * Math.cos(aside) - x * Math.sin(aside),
      high,
    ]);
  };
/** A little less than 45 degrees, so that the front keeps the shade of the left side. */
const TO_YOU = 0.77;

function RobotHead({ pose }: { pose: Pose }) {
  const isWorking = pose === 'working';
  const isProblem = pose === 'problem';
  const looksAtYou = pose === 'waiting' || isProblem;
  const aside = looksAtYou ? TO_YOU : isWorking ? 0.2 : 0;
  const place = headAt(isWorking ? [0, 0.06, 1.62] : [0, 0, 1.4], aside, isWorking ? 0.14 : 0);
  const ring = (at: Spot, size: Size) => flat(at, size).map(place);
  const onFront = (corners: readonly (readonly [x: number, z: number])[]) =>
    corners.map(([x, z]) => place([x, 0.365 + z * 0.12, z]));
  const [low, high] = isWorking ? [0.11, 0.31] : [0.17, 0.38];
  const eye = (x: number) => {
    // With a problem, the inner ends of the eyes go up
    const rise = isProblem ? Math.sign(x) * 0.06 : 0;
    return (
      <Plate
        color={isProblem ? EYE_PROBLEM : EYE_LIGHT}
        corners={onFront([
          [x - 0.075, low + rise],
          [x + 0.075, low - rise],
          [x + 0.075, high - (isProblem ? 0.08 : 0) - rise],
          [x - 0.075, high - (isProblem ? 0.08 : 0) + rise],
        ])}
      />
    );
  };
  return (
    <g data-part="head">
      <Stack
        rings={[ring([0, 0, 0], [0.82, 0.72]), ring([0, 0, 0.5], [1.02, 0.84]), ring([0, -0.05, 0.8], [0.6, 0.5])]}
      />
      <Plate
        color={PLATE}
        corners={onFront([
          [-0.37, 0.08],
          [0.37, 0.08],
          [0.37, 0.45],
          [-0.37, 0.45],
        ])}
      />
      {eye(-0.18)}
      {eye(0.18)}
    </g>
  );
}

/** An AI agent. Agents in one drawing differ by their tone. */
export function Robot({ tone = 'violet', pose = 'standing', ...place }: FigureProps & { tone?: RobotTone }) {
  const isWorking = pose === 'working';
  const body = (
    <g style={ROBOT_TONES[tone]}>
      <g style={METAL}>
        <Solid low={flat([0, 0, 0], [0.86, 0.74])} high={flat([0, 0, 0.14], [0.86, 0.74])} />
      </g>
      <Solid low={flat([0, 0, 0.14], [0.8, 0.68])} high={flat([0, 0, 0.32], [0.5, 0.44])} />
      <g style={METAL}>
        <Solid low={flat([0, 0, 0.32], [0.26, 0.26])} high={flat([0, 0, 0.48], [0.26, 0.26])} />
      </g>
      <Stack
        rings={[flat([0, 0, 0.46], [0.4, 0.36]), flat([0, 0, 0.98], [0.74, 0.6]), flat([0, 0, 1.26], [0.56, 0.46])]}
      />
      <g style={METAL}>
        <Solid low={flat([0, 0, 1.26], [0.28, 0.28])} high={flat([0, 0, isWorking ? 1.66 : 1.46], [0.28, 0.28])} />
      </g>
    </g>
  );
  const hands = (
    <g style={ROBOT_TONES[tone]}>
      <RobotArm side={-1} pose={pose} />
      <RobotHead pose={pose} />
      {pose === 'handing over' && <Parcel />}
      <RobotArm side={1} pose={pose} />
    </g>
  );
  return <Figure {...place} body={body} hands={hands} />;
}

type Ring = readonly Spot[];
/** A part of the clothes: in one colour, or in stripes from black to white and back. */
function Cloth({ low, high, stripes }: { low: Ring; high: Ring; stripes?: number }) {
  if (!stripes) return <Solid low={low} high={high} />;
  const ringAt = (share: number) =>
    low.map((corner, index) => plus(times(corner, 1 - share), times(high[index], share)));
  return Array.from({ length: stripes }, (_, stripe) => (
    <g key={stripe} style={stripe % 2 ? WHITE_STRIPE : BLACK_STRIPE}>
      <Solid low={ringAt(stripe / stripes)} high={ringAt((stripe + 1) / stripes)} />
    </g>
  ));
}

/** One side alone, with the shade of the left. */
function LeftFace({ corners }: { corners: Ring }) {
  const turn = useTurn();
  return <Side className="is-left" corners={corners.map(turn)} />;
}

/** Thin, so that the small sides of the face stay clear. */
const PERSON_LINES = 0.35;
const HIP = 0.95;
const SHOULDER = 1.87;
const HEAD = 2.07;
/** How far the arms are from the middle. */
const ARM = 0.43;
const TABLE = 1.12;

interface Look {
  skin: CSSProperties;
  hair: CSSProperties;
  /** The colour of the jacket. Without one, the clothes have black and white stripes. */
  jacket?: Tone;
  isMasked?: boolean;
}

function Human({ look, pose = 'standing', ...place }: FigureProps & { look: Look }) {
  const { skin, hair, jacket, isMasked } = look;
  const isAtWork = pose === 'working' || pose === 'handing over';
  const stripes = (count: number) => (jacket ? undefined : count);

  const leg = (x: number, ahead: number) => (
    <>
      <g style={SAND}>
        <Cloth
          low={flat([x, ahead, 0.08], [0.2, 0.24])}
          high={flat([x, ahead, HIP], [0.27, 0.34])}
          stripes={stripes(5)}
        />
      </g>
      <g style={SHOES}>
        <Solid low={flat([x, ahead + 0.07, 0], [0.22, 0.42])} high={flat([x, ahead + 0.02, 0.11], [0.2, 0.3])} />
      </g>
    </>
  );
  const loweredArm = (side: number, ahead: number) => {
    const [x, handX] = [side * ARM * 1.17, side * ARM * 1.2];
    return (
      <>
        <g style={skin}>
          <Solid
            low={flat([handX, ahead * 1.5, SHOULDER - 0.86], [0.12, 0.15])}
            high={flat([handX, ahead * 1.5, SHOULDER - 0.7], [0.12, 0.15])}
          />
        </g>
        <g className={jacket}>
          <Cloth
            low={flat([x, ahead, SHOULDER - 0.72], [0.17, 0.2])}
            high={flat([x, ahead, SHOULDER - 0.02], [0.2, 0.26])}
            stripes={stripes(4)}
          />
        </g>
      </>
    );
  };
  /** The upper arm goes to the side and the lower arm goes up. */
  const raisedArm = (side: number) => {
    const x = side * ARM * 2.05;
    return (
      <>
        <g className={jacket} style={jacket ? undefined : BLACK_STRIPE}>
          <Beam from={[side * ARM, 0, SHOULDER - 0.16]} to={[x + side * 0.08, 0, SHOULDER - 0.24]} thickness={0.21} />
        </g>
        <g className={jacket}>
          <Cloth
            low={flat([x, 0, SHOULDER - 0.18], [0.2, 0.22])}
            high={flat([x + side * 0.05, 0, SHOULDER + 0.28], [0.17, 0.19])}
            stripes={stripes(3)}
          />
        </g>
        <g style={skin}>
          <Solid
            low={flat([x + side * 0.05, 0, SHOULDER + 0.28], [0.13, 0.15])}
            high={flat([x + side * 0.05, 0, SHOULDER + 0.45], [0.13, 0.15])}
          />
        </g>
      </>
    );
  };
  const upperArm = (side: number) => (
    <g className={jacket}>
      <Cloth
        low={flat([side * ARM * 1.12, 0.12, SHOULDER - 0.5], [0.18, 0.3])}
        high={flat([side * ARM * 1.12, 0.02, SHOULDER - 0.04], [0.2, 0.26])}
        stripes={stripes(3)}
      />
    </g>
  );
  const lowerArm = (side: number) => {
    const [x, handX] = [side * ARM * 1.02, side * ARM * 0.96];
    // From the elbow to the hand, so that the stripes go around the arm
    const across = (y: number): Spot[] => [
      [x - 0.08, y, TABLE],
      [x + 0.08, y, TABLE],
      [x + 0.08, y, TABLE + 0.17],
      [x - 0.08, y, TABLE + 0.17],
    ];
    return (
      <g data-part={side > 0 ? 'near-arm' : 'far-arm'}>
        <g className={jacket}>
          <Cloth low={across(0.17)} high={across(0.67)} stripes={stripes(3)} />
        </g>
        <g style={skin}>
          <Solid
            low={flat([handX, 0.75, TABLE + 0.01], [0.14, 0.17])}
            high={flat([handX, 0.75, TABLE + 0.14], [0.14, 0.17])}
          />
        </g>
      </g>
    );
  };
  const arm = (side: number, ahead: number) => {
    if (isAtWork) return upperArm(side);
    const isUp = pose === 'problem' || (pose === 'waiting' && side > 0);
    return <g data-part={side > 0 ? 'near-arm' : 'far-arm'}>{isUp ? raisedArm(side) : loweredArm(side, ahead)}</g>;
  };

  const shirtFront: Spot[] = [
    [0.06, 0.25, SHOULDER],
    [0.24, 0.25, SHOULDER],
    [0.2, 0.24, SHOULDER - 0.42],
    [0.08, 0.24, SHOULDER - 0.42],
  ];
  const shirt = (
    <g className={jacket === 'gold' ? 'teal' : 'gold'}>
      <Solid low={flat([0, 0.02, SHOULDER], [0.46, 0.46])} high={flat([0, 0.02, SHOULDER + 0.15], [0.36, 0.38])} />
      <LeftFace corners={shirtFront} />
    </g>
  );
  const eye = (x: number) => (
    <Plate
      color={skin === SKINS.dark ? '#fff6ea' : '#241f28'}
      corners={[
        [x, 0.214, HEAD + 0.17],
        [x + 0.045, 0.214, HEAD + 0.17],
        [x + 0.045, 0.214, HEAD + 0.255],
        [x, 0.214, HEAD + 0.255],
      ]}
    />
  );
  const head = (
    <g data-part="head">
      <g style={skin}>
        <Stack
          rings={[
            flat([0, 0, HEAD], [0.34, 0.36]),
            flat([0, 0, HEAD + 0.14], [0.42, 0.42]),
            flat([0, 0, HEAD + 0.38], [0.42, 0.42]),
          ]}
        />
      </g>
      {isMasked && (
        <g style={MASK}>
          <Solid low={flat([0, 0, HEAD - 0.01], [0.35, 0.37])} high={flat([0, 0, HEAD + 0.15], [0.43, 0.43])} isOpen />
        </g>
      )}
      {eye(-0.13)}
      {eye(0.07)}
      <g style={hair}>
        <Solid low={flat([0, -0.15, HEAD + 0.2], [0.45, 0.16])} high={flat([0, -0.15, HEAD + 0.4], [0.46, 0.18])} />
        {isMasked ? (
          // Short, or it would look like a cap above the mask
          <Solid low={flat([0, 0, HEAD + 0.33], [0.45, 0.45])} high={flat([0, 0, HEAD + 0.44], [0.38, 0.38])} />
        ) : (
          <Solid low={flat([0, 0, HEAD + 0.36], [0.46, 0.46])} high={flat([0, 0.05, HEAD + 0.6], [0.54, 0.56])} />
        )}
      </g>
    </g>
  );
  const stride = isAtWork ? 0 : 0.05;
  const body = (
    <>
      {leg(-0.17, -stride)}
      {leg(0.17, stride)}
      {arm(-1, 0.05)}
      <g className={jacket}>
        <Cloth low={flat([0, 0, HIP], [0.56, 0.42])} high={flat([0, 0, SHOULDER], [0.86, 0.5])} stripes={stripes(5)} />
      </g>
      {jacket && shirt}
      {arm(1, -0.03)}
      <g style={skin}>
        <Solid low={flat([0, 0, SHOULDER], [0.2, 0.2])} high={flat([0, 0, HEAD], [0.2, 0.2])} />
      </g>
      {head}
    </>
  );
  const hands = isAtWork && (
    <>
      {lowerArm(-1)}
      {pose === 'handing over' && <Parcel y={0.86} z={TABLE - 0.1} />}
      {lowerArm(1)}
    </>
  );
  return (
    <LineWidth value={PERSON_LINES}>
      <Figure {...place} body={body} hands={hands} />
    </LineWidth>
  );
}

/** `tone` is the colour of the jacket. */
export const Person = ({
  tone = 'teal',
  skin = 'dark',
  ...props
}: FigureProps & { tone?: Tone; skin?: keyof typeof SKINS }) => (
  <Human {...props} look={{ skin: SKINS[skin], hair: DARK_HAIR, jacket: tone }} />
);

/** Someone who breaks in: a mask over the mouth and nose, and striped prison clothes. */
export const Attacker = (props: FigureProps) => (
  <Human {...props} look={{ skin: SKINS.light, hair: RED_HAIR, isMasked: true }} />
);
