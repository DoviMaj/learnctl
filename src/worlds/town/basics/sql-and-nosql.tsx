// SQL and NoSQL: two tables whose rows are all alike and point to each other, and shopping carts that each hold
// something else.
import type { ReactNode } from 'react';
import { groundAt, type Point } from '../../../drawing/projection.ts';
import { Box, Line, OnTop, Prism } from '../../../drawing/shapes.tsx';
import { Standing } from '../../../diagram/shapes3d.tsx';
import { SIGNS } from '../../../diagram/signs.ts';
import { Placed } from '../../../things/Placed.tsx';
import { PRODUCTS, ShoppingCart, type Product } from '../../../things/shopping.tsx';
import { Appearing } from '../../../things/states.tsx';
import { classes } from '../../../components/style.ts';
import type { Scene, SceneNode } from '../../world.ts';
import type { Tone } from '../buildings.tsx';
import { GroundSign } from './GroundSign.tsx';

/** The frames in which something changes. */
const JOIN = 1;
const REFUSED = 2;
const ONE_CART = 3;
const NEW_QUESTION = 4;

interface Customer {
  /** The same number, in the same colour, stands in both tables. */
  id: number;
  tone: Tone;
  email: string;
}
const ANA: Customer = { id: 1, tone: 'blue', email: 'ana@' };
const BEN: Customer = { id: 2, tone: 'gold', email: 'ben@' };
const CLEO: Customer = { id: 3, tone: 'teal', email: 'cleo@' };
const customers = [ANA, BEN, CLEO];
const orders: { who: Customer; product: Product }[] = [
  { who: ANA, product: 'shoes' },
  { who: BEN, product: 'cap' },
  { who: ANA, product: 'mug' },
];

const ROW_DEPTH = 1.3;
const ROW_HEIGHT = 0.3;
const EDGE = 0.1;
const ID_WIDTH = 1.45;
const EMAIL_WIDTH = 3.1;
const PRODUCT_WIDTH = 2.3;
const TEXT_SIZE = 1;
const HEAD_SIZE = 0.82;
const CELL_DEPTH = ROW_DEPTH - 3 * EDGE;

interface CellProps {
  x: number;
  width: number;
  className?: string;
  children?: ReactNode;
}
const Cell = ({ x, width, className = 'field', children }: CellProps) => (
  <>
    <OnTop className={className} x={x + EDGE} y={EDGE} z={ROW_HEIGHT} width={width - 2 * EDGE} depth={CELL_DEPTH} />
    {children}
  </>
);
interface CellTextProps {
  x: number;
  text: string;
  kind?: 'is-on-tone' | 'is-on-dark';
}
const CellText = ({ x, text, kind }: CellTextProps) => (
  <GroundSign
    className={classes('cell-text', kind)}
    size={kind === 'is-on-dark' ? HEAD_SIZE : TEXT_SIZE}
    text={text}
    at={[x + 0.3, ROW_DEPTH - 0.38, ROW_HEIGHT]}
  />
);
const IdCell = ({ x, who }: { x: number; who: Customer }) => (
  <g className={who.tone}>
    <Cell x={x} width={ID_WIDTH} className="is-top">
      <CellText x={x + 0.12} text={String(who.id)} kind="is-on-tone" />
    </Cell>
  </g>
);

const RowBase = ({ width, children }: { width: number; children: ReactNode }) => (
  <>
    <Box x={0} y={0} width={width} depth={ROW_DEPTH - EDGE} height={ROW_HEIGHT} />
    {children}
  </>
);
/** Says what is in each column. */
const HeadRow = ({ columns }: { columns: { x: number; width: number; name: string }[] }) => (
  <RowBase width={columns.reduce((sum, { width }) => sum + width, 0)}>
    {columns.map(({ x, width, name }) => (
      <Cell key={name} x={x} width={width} className="table-head">
        <CellText x={x - 0.08} text={name} kind="is-on-dark" />
      </Cell>
    ))}
  </RowBase>
);

const CUSTOMERS_WIDTH = EMAIL_WIDTH + ID_WIDTH;
const ORDERS_WIDTH = ID_WIDTH + PRODUCT_WIDTH;
// The IDs of both tables are next to each other
const CUSTOMER_COLUMNS = [
  { x: 0, width: EMAIL_WIDTH, name: 'Email' },
  { x: EMAIL_WIDTH, width: ID_WIDTH, name: 'ID' },
];
const ORDER_COLUMNS = [
  { x: 0, width: ID_WIDTH, name: 'ID' },
  { x: ID_WIDTH, width: PRODUCT_WIDTH, name: 'Item' },
];

const CustomerRow = ({ who }: { who: Customer }) => (
  <RowBase width={CUSTOMERS_WIDTH}>
    <Cell x={0} width={EMAIL_WIDTH}>
      <CellText x={0} text={who.email} />
    </Cell>
    <IdCell x={EMAIL_WIDTH} who={who} />
  </RowBase>
);
const OrderRow = ({ who, product }: (typeof orders)[number]) => (
  <RowBase width={ORDERS_WIDTH}>
    <IdCell x={0} who={who} />
    <Cell x={ID_WIDTH} width={PRODUCT_WIDTH}>
      <g className="rust">
        <Placed at={[ID_WIDTH + PRODUCT_WIDTH / 2, ROW_DEPTH / 2, ROW_HEIGHT]} size={0.66}>
          {PRODUCTS[product]}
        </Placed>
      </g>
    </Cell>
  </RowBase>
);

const LIFT = 'translateY(-13px)';
interface LiftedProps {
  isUp: boolean;
  /** Something else is up, so this one steps back. */
  isBack?: boolean;
  children: ReactNode;
}
const Lifted = ({ isUp, isBack, children }: LiftedProps) => (
  <g className="moving" style={{ transform: isUp ? LIFT : 'none', opacity: isBack ? 0.45 : 1 }}>
    {children}
  </g>
);

const GAP = 1.3;
const CUSTOMERS: Point = groundAt(-7.2, -4.6);
const ORDERS: Point = [CUSTOMERS[0] + CUSTOMERS_WIDTH + GAP, CUSTOMERS[1]];
/** Row 0 is the head. */
const rowAt = ([x, y]: Point, row: number): Point => [x, y + row * ROW_DEPTH];
const REFUSED_ROW = customers.length + 1;

const LINK_Z = 0.95;
const middleOf = (row: number) => CUSTOMERS[1] + (row + 0.5) * ROW_DEPTH;
/** From each order of Ana to her row in the other table. */
function Link({ row }: { row: number }) {
  const [start, turn, end] = [ORDERS[0] + EDGE, ORDERS[0] - GAP / 2, ORDERS[0] - GAP - EDGE];
  const stops: Point[] = [
    [start, middleOf(row), LINK_Z],
    [turn, middleOf(row), LINK_Z],
    [turn, middleOf(1), LINK_Z],
    [end, middleOf(1), LINK_Z],
  ];
  return (
    <>
      <Line className="link-edge" stops={stops} />
      <Line className="link" stops={stops} />
    </>
  );
}

interface Cart {
  who: Customer;
  at: Point;
  /** The point its name stands above, in units of the screen from the cart. */
  nameAt: readonly [left: number, top: number];
  products: Product[];
  /** When somebody looks into it. */
  turn: number;
}
const carts = {
  anaCart: { who: ANA, at: groundAt(3.9, -0.75), nameAt: [-1.35, -4.4], products: ['shoes', 'mug'], turn: 0 },
  // The only one with a gift card: a document needs no column for it
  cleoCart: { who: CLEO, at: groundAt(11, -0.75), nameAt: [-0.65, -4.4], products: ['mug'], turn: 1 },
  benCart: { who: BEN, at: groundAt(7.7, 2.4), nameAt: [0, 3.4], products: ['cap', 'giftCard'], turn: 2 },
} satisfies Record<string, Cart>;

function cartNode({ who, at: [x, y], nameAt, products, turn }: Cart): SceneNode {
  const [nameX, nameY] = groundAt(...nameAt);
  return {
    Drawing: ({ moment }) => {
      const isTaken = moment.isDone(ONE_CART) && !moment.isDone(NEW_QUESTION);
      return (
        <Placed at={[x, y]}>
          <Lifted isUp={isTaken && who === ANA} isBack={isTaken && who !== ANA}>
            <g className={who.tone}>
              <ShoppingCart products={products} />
            </g>
          </Lifted>
          <g className="blue">
            <Appearing isThere={moment.isDone(NEW_QUESTION)} delay={turn * 550}>
              <Placed at={[1.6, 1.2, 0.9]} size={0.8}>
                <Standing {...SIGNS.magnifier} />
              </Placed>
            </Appearing>
          </g>
        </Placed>
      );
    },
    label: [x + nameX, y + nameY],
    tone: '',
  };
}

const LAND_HEIGHT = 0.7;
const TABLE_LAND = [
  groundAt(1.3, -1.2),
  groundAt(1.3, 3.6),
  groundAt(-3, 5.4),
  groundAt(-12.9, 1.6),
  groundAt(-12.9, -1.6),
  groundAt(-7.6, -4.6),
];
const CART_LAND = [
  groundAt(14, -2.6),
  groundAt(14, 2.6),
  groundAt(8.6, 5.4),
  groundAt(1.8, 2.4),
  groundAt(1.8, -2.6),
  groundAt(7.8, -5.2),
];

export const sqlAndNosql: Scene = {
  view: [-13.4, -7.4, 27.8, 13.27],
  Ground: () => (
    <>
      <g className="ground">
        <Prism outline={TABLE_LAND} z={-LAND_HEIGHT} height={LAND_HEIGHT} />
        <Prism outline={CART_LAND} z={-LAND_HEIGHT} height={LAND_HEIGHT} />
      </g>
      <GroundSign text="SQL" at={groundAt(-12, 1.6)} />
      <GroundSign text="NoSQL" at={groundAt(10.9, 4)} along="y" size={1} />
    </>
  ),
  nodes: {
    customers: {
      Drawing: ({ moment }) => {
        const isRefusing = moment.isDone(REFUSED) && !moment.isDone(ONE_CART);
        const isAboutAna = moment.isDone(JOIN) && !moment.isDone(ONE_CART);
        return (
          <>
            <Placed at={CUSTOMERS}>
              <HeadRow columns={CUSTOMER_COLUMNS} />
            </Placed>
            {customers.map((who, place) => (
              <Placed key={who.id} at={rowAt(CUSTOMERS, place + 1)}>
                <Lifted isUp={isAboutAna && who === ANA} isBack={isAboutAna && who !== ANA}>
                  <CustomerRow who={who} />
                </Lifted>
              </Placed>
            ))}
            <Appearing isThere={isRefusing} from={{ left: -30, top: 40 }}>
              <Placed at={rowAt(CUSTOMERS, REFUSED_ROW + 0.15)}>
                <g className="is-refused">
                  <CustomerRow who={{ ...ANA, id: 4 }} />
                </g>
                <g className="alert">
                  <Placed at={[EMAIL_WIDTH - 0.4, -0.6, 0.35]} size={0.9}>
                    <Standing {...SIGNS.cross} />
                  </Placed>
                </g>
              </Placed>
            </Appearing>
          </>
        );
      },
      label: [CUSTOMERS[0] + CUSTOMERS_WIDTH / 2, CUSTOMERS[1], 1.4],
      tone: '',
    },
    orders: {
      Drawing: ({ moment }) => {
        const isJoining = moment.isDone(JOIN) && !moment.isDone(REFUSED);
        const isAsked = moment.isDone(NEW_QUESTION);
        const isUp = ({ who, product }: (typeof orders)[number]) =>
          (isJoining && who === ANA) || (isAsked && product === 'shoes');
        return (
          <>
            <Placed at={ORDERS}>
              <HeadRow columns={ORDER_COLUMNS} />
            </Placed>
            {orders.map((order, place) => (
              <Placed key={place} at={rowAt(ORDERS, place + 1)}>
                <Lifted isUp={isUp(order)} isBack={(isJoining || isAsked) && !isUp(order)}>
                  <OrderRow {...order} />
                </Lifted>
              </Placed>
            ))}
            <g className={ANA.tone}>
              <Appearing isThere={isJoining} from={{ left: 0, top: 0 }} delay={350}>
                <Link row={3} />
                <Link row={1} />
              </Appearing>
            </g>
          </>
        );
      },
      label: groundAt(-3.6, 5.8),
      tone: '',
    },
    anaCart: cartNode(carts.anaCart),
    cleoCart: cartNode(carts.cleoCart),
    benCart: cartNode(carts.benCart),
  },
  routes: {},
  focus: [
    ['customers', 'orders', 'anaCart', 'benCart', 'cleoCart'],
    ['customers', 'orders'],
    ['customers'],
    ['anaCart'],
    ['orders', 'anaCart', 'benCart', 'cleoCart'],
  ],
};
