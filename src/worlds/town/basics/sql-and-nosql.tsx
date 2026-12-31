// SQL and NoSQL: two tables whose rows are all alike and point to each other, and folders that each hold something else.
import type { ReactNode } from 'react';
import { groundAt, type Point } from '../../../drawing/projection.ts';
import { Box, Drum, Line, OnTop, Prism } from '../../../drawing/shapes.tsx';
import { Standing } from '../../../diagram/shapes3d.tsx';
import { SIGNS } from '../../../diagram/signs.ts';
import { Placed } from '../../../things/Placed.tsx';
import { Appearing } from '../../../things/states.tsx';
import { THING_TONES } from '../../../things/things.tsx';
import type { Scene } from '../../world.ts';
import type { Tone } from '../buildings.tsx';
import { GroundSign } from './GroundSign.tsx';

/** The frames in which something changes. */
const JOIN = 1;
const REFUSED = 2;
const ONE_FOLDER = 3;
const NEW_QUESTION = 4;

// Each customer has a colour, which stands for their ID
const [ANA, BEN, EVE]: Tone[] = ['blue', 'gold', 'teal'];
type Goods = 'shoes' | 'hat' | 'bag';

const Shoe = ({ y }: { y: number }) => (
  <>
    <Box x={-0.5} y={y} width={0.95} depth={0.32} height={0.22} />
    <Box x={-0.5} y={y} z={0.22} width={0.42} depth={0.32} height={0.34} />
  </>
);
const GOODS: Record<Goods, ReactNode> = {
  shoes: (
    <>
      <Shoe y={-0.42} />
      <Shoe y={0.08} />
    </>
  ),
  hat: (
    <>
      <Drum x={0} y={0} radius={0.48} height={0.1} />
      <Drum x={0} y={0} z={0.1} radius={0.27} height={0.42} />
    </>
  ),
  bag: (
    <>
      <Line
        className="bag-handle"
        stops={[
          [-0.2, 0, 0.6],
          [-0.2, 0, 1],
          [0.2, 0, 1],
          [0.2, 0, 0.6],
        ]}
      />
      <Box x={-0.42} y={-0.24} width={0.84} depth={0.48} height={0.68} />
    </>
  ),
};
const Item = ({ goods, at, size }: { goods: Goods; at: Point; size?: number }) => (
  <g className={THING_TONES.content}>
    <Placed at={at} size={size}>
      {GOODS[goods]}
    </Placed>
  </g>
);

const ROW_DEPTH = 1.35;
const ROW_HEIGHT = 0.3;
const TABLE_WIDTH = 3.4;
const ID_WIDTH = 1.35;

/** One row of a table: who it's about, and one more field. */
function Row({ who, children }: { who: Tone; children?: ReactNode }) {
  return (
    <>
      <Box x={0} y={0} width={TABLE_WIDTH} depth={ROW_DEPTH - 0.12} height={ROW_HEIGHT} />
      <OnTop className="field" x={0.12} y={0.12} z={ROW_HEIGHT} width={ID_WIDTH - 0.2} depth={ROW_DEPTH - 0.36} />
      <OnTop
        className="field"
        x={ID_WIDTH + 0.05}
        y={0.12}
        z={ROW_HEIGHT}
        width={TABLE_WIDTH - ID_WIDTH - 0.17}
        depth={ROW_DEPTH - 0.36}
      />
      <g className={who}>
        <Drum x={ID_WIDTH / 2 + 0.02} y={ROW_DEPTH / 2 - 0.06} z={ROW_HEIGHT} radius={0.36} height={0.2} />
      </g>
      {children}
    </>
  );
}
const NameLines = () => (
  <>
    <OnTop className="written" x={ID_WIDTH + 0.3} y={0.32} z={ROW_HEIGHT} width={1.4} depth={0.2} />
    <OnTop className="written" x={ID_WIDTH + 0.3} y={0.7} z={ROW_HEIGHT} width={0.9} depth={0.2} />
  </>
);

const LIFT = 'translateY(-13px)';
interface LiftedProps {
  isUp: boolean;
  /** Something else is up, so this one steps back. */
  isBack?: boolean;
  delay?: number;
  children: ReactNode;
}
const Lifted = ({ isUp, isBack, delay = 0, children }: LiftedProps) => (
  <g
    className="moving"
    style={{ transform: isUp ? LIFT : 'none', opacity: isBack ? 0.45 : 1, transitionDelay: `${isUp ? delay : 0}ms` }}
  >
    {children}
  </g>
);

const TABLES_Y = 1;
const CUSTOMERS: Point = [-7.6, TABLES_Y];
const ORDERS: Point = [-1.8, TABLES_Y];
const rowY = (row: number) => TABLES_Y + row * ROW_DEPTH;
const rowMiddle = (row: number) => rowY(row) + ROW_DEPTH / 2 - 0.06;

const customers = [ANA, BEN, EVE];
const orders: { who: Tone; goods: Goods }[] = [
  { who: ANA, goods: 'shoes' },
  { who: BEN, goods: 'hat' },
  { who: ANA, goods: 'bag' },
  { who: EVE, goods: 'shoes' },
];
const LAST_ROW = 3;

const LINK_X = { start: CUSTOMERS[0] + TABLE_WIDTH, turn: -3, end: ORDERS[0] };
/** From each order of Ana to her row in the other table. */
const Link = ({ row }: { row: number }) => {
  const stops: Point[] = [
    [LINK_X.end, rowMiddle(row), 0.75],
    [LINK_X.turn, rowMiddle(row), 0.75],
    [LINK_X.turn, rowMiddle(0), 0.75],
    [LINK_X.start, rowMiddle(0), 0.75],
  ];
  return (
    <>
      <Line className="link-edge" stops={stops} />
      <Line className="link" stops={stops} />
    </>
  );
};

interface Folder {
  who: Tone;
  at: Point;
  items: { goods: Goods; at: Point }[];
}
const FOLDER = { width: 3.1, depth: 2.3, height: 0.75 };
const folders: Folder[] = [
  { who: BEN, at: groundAt(11, -1.2), items: [{ goods: 'hat', at: [0, 0] }] },
  {
    who: ANA,
    at: groundAt(5.3, -1.2),
    items: [
      { goods: 'shoes', at: [-0.75, 0] },
      { goods: 'bag', at: [0.65, 0] },
    ],
  },
  {
    who: EVE,
    at: groundAt(8.2, 2.7),
    items: [
      { goods: 'bag', at: [-0.95, -0.35] },
      { goods: 'hat', at: [0, 0] },
      { goods: 'shoes', at: [0.95, 0.35] },
    ],
  },
];
const FolderDrawing = ({ who, items }: Folder) => {
  const [left, back] = [-FOLDER.width / 2, -FOLDER.depth / 2];
  return (
    <>
      {/* Open at the top: the two walls at the back, what is in it, and the two at the front */}
      <Box x={left} y={back} width={FOLDER.width} depth={FOLDER.depth} height={0.12} />
      <Box x={left} y={back} width={FOLDER.width} depth={0.12} height={FOLDER.height} />
      <Box x={left} y={back} width={0.12} depth={FOLDER.depth} height={FOLDER.height} />
      {items.map(({ goods, at: [x, y] }) => (
        <Item key={goods} goods={goods} at={[x, y, 0.2]} size={1.2} />
      ))}
      <Box x={-left - 0.12} y={back} width={0.12} depth={FOLDER.depth} height={0.45} />
      <Box x={left} y={-back - 0.12} width={FOLDER.width} depth={0.12} height={0.45} />
      <g className={who}>
        <Box x={left} y={-back} width={1.2} depth={0.12} height={0.75} />
      </g>
    </>
  );
};

const LAND_HEIGHT = 0.7;
const TABLE_LAND = [
  groundAt(1.4, -0.6),
  groundAt(1.4, 4.2),
  groundAt(-3.6, 5.2),
  groundAt(-12.9, 0.6),
  groundAt(-12.9, -1.2),
  groundAt(-7, -4.1),
];
const FOLDER_LAND = [
  groundAt(14, -1.6),
  groundAt(14, 2),
  groundAt(8.6, 5.2),
  groundAt(2.2, 2.4),
  groundAt(2.2, -1.6),
  groundAt(8.2, -4.1),
];

export const sqlAndNosql: Scene = {
  view: [-13.4, -7.4, 27.8, 13.27],
  Ground: () => (
    <>
      <g className="ground">
        <Prism outline={TABLE_LAND} z={-LAND_HEIGHT} height={LAND_HEIGHT} />
        <Prism outline={FOLDER_LAND} z={-LAND_HEIGHT} height={LAND_HEIGHT} />
      </g>
      <GroundSign text="SQL" at={groundAt(-9.6, 2.5)} />
      <GroundSign text="NoSQL" at={groundAt(9.2, 4.7)} along="y" />
    </>
  ),
  nodes: {
    customers: {
      Drawing: ({ moment }) => {
        const isJoining = moment.isDone(JOIN) && !moment.isDone(REFUSED);
        const isRefusing = moment.isDone(REFUSED) && !moment.isDone(ONE_FOLDER);
        return (
          <>
            {customers.map((who, row) => (
              <Placed key={who} at={[CUSTOMERS[0], rowY(row)]}>
                <Lifted
                  isUp={(isJoining || isRefusing) && who === ANA}
                  isBack={(isJoining || isRefusing) && who !== ANA}
                >
                  <Row who={who}>
                    <NameLines />
                  </Row>
                </Lifted>
              </Placed>
            ))}
            <Placed at={[CUSTOMERS[0], rowY(LAST_ROW)]}>
              <g className="is-missing">
                <Box x={0} y={0} width={TABLE_WIDTH} depth={ROW_DEPTH - 0.12} height={ROW_HEIGHT} />
              </g>
            </Placed>
            <Appearing isThere={isRefusing} from={{ left: -30, top: -60 }}>
              <Placed at={[CUSTOMERS[0] - 0.3, rowY(LAST_ROW) + 0.3, 1.5]}>
                <g className="is-refused">
                  <Row who={ANA}>
                    <NameLines />
                  </Row>
                </g>
                <g className="alert">
                  <Placed at={[TABLE_WIDTH - 1.5, -0.6, 0.35]} size={0.75}>
                    <Standing {...SIGNS.cross} />
                  </Placed>
                </g>
              </Placed>
            </Appearing>
          </>
        );
      },
      label: [CUSTOMERS[0] + TABLE_WIDTH / 2, TABLES_Y, 1.7],
      tone: '',
    },
    orders: {
      Drawing: ({ moment }) => {
        const isJoining = moment.isDone(JOIN) && !moment.isDone(REFUSED);
        const isAsked = moment.isDone(NEW_QUESTION);
        const isUp = ({ who, goods }: (typeof orders)[number]) =>
          (isJoining && who === ANA) || (isAsked && goods === 'shoes');
        return (
          <>
            {orders.map((order, row) => (
              <Placed key={row} at={[ORDERS[0], rowY(row)]}>
                <Lifted isUp={isUp(order)} isBack={(isJoining || isAsked) && !isUp(order)}>
                  <Row who={order.who}>
                    <Item goods={order.goods} at={[ID_WIDTH + 1, ROW_DEPTH / 2 - 0.06, ROW_HEIGHT]} />
                  </Row>
                </Lifted>
              </Placed>
            ))}
            <g className={ANA}>
              <Appearing isThere={isJoining} from={{ left: 0, top: 0 }} delay={350}>
                <Link row={2} />
                <Link row={0} />
              </Appearing>
            </g>
          </>
        );
      },
      label: [ORDERS[0] + TABLE_WIDTH / 2, TABLES_Y, 1.9],
      tone: '',
    },
    carts: {
      Drawing: ({ moment }) => {
        const isTaken = moment.isDone(ONE_FOLDER) && !moment.isDone(NEW_QUESTION);
        const isSearched = moment.isDone(NEW_QUESTION);
        return folders.map((folder, place) => (
          <Placed key={folder.who} at={folder.at}>
            <Lifted isUp={isTaken && folder.who === ANA} isBack={isTaken && folder.who !== ANA}>
              <FolderDrawing {...folder} />
            </Lifted>
            <g className="blue">
              <Appearing isThere={isSearched} delay={place * 550}>
                <Placed at={[1.2, 1.2, 0.7]} size={0.7}>
                  <Standing {...SIGNS.magnifier} />
                </Placed>
              </Appearing>
            </g>
          </Placed>
        ));
      },
      label: groundAt(8.2, -4.6),
      tone: '',
    },
  },
  routes: {},
  focus: [['customers', 'orders', 'carts'], ['customers', 'orders'], ['customers'], ['carts'], ['orders', 'carts']],
};
