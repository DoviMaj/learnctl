// SQL and NoSQL: two boards with tables, whose rows are all alike and point to each other, and shopping carts that each
// hold something else.
import { Fragment, type ReactNode } from 'react';
import { groundAt, toScreen, UNIT, type Point } from '../../../drawing/projection.ts';
import { Line, Prism } from '../../../drawing/shapes.tsx';
import { Board, UprightArea, UprightText, type Area } from '../../../drawing/upright.tsx';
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
const customers = [ANA, BEN];
const orders: { who: Customer; product: keyof typeof IN_CELL }[] = [
  { who: ANA, product: 'shoes' },
  { who: BEN, product: 'cap' },
  { who: ANA, product: 'mug' },
];

const ROW_HEIGHT = 1.65;
/** Free space between two cells, and around them. */
const EDGE = 0.1;
const ID_WIDTH = 1.7;
const EMAIL_WIDTH = 3.7;
const ITEM_WIDTH = 3.2;
const TEXT_SIZE = 1.08;

interface Column {
  name: string;
  width: number;
}
const EMAIL: Column = { name: 'Email', width: EMAIL_WIDTH };
const ID: Column = { name: 'ID', width: ID_WIDTH };
const ITEM: Column = { name: 'Item', width: ITEM_WIDTH };

interface Table {
  /** Its middle on the ground. */
  at: Point;
  legs: number;
  columns: Column[];
  rows: number;
}
const widthOf = ({ columns }: Pick<Table, 'columns'>) => columns.reduce((sum, { width }) => sum + width, 0);
/** With the row that says what is in each column. */
const heightOf = ({ rows }: Pick<Table, 'rows'>) => (rows + 1) * ROW_HEIGHT;

// The IDs of both tables are next to each other
const CUSTOMERS: Table = { at: groundAt(-9.6, 2.6), legs: 2.4, columns: [EMAIL, ID], rows: customers.length };
const ORDERS: Table = { at: groundAt(-2.65, 4.35), legs: 0.35, columns: [ID, ITEM], rows: orders.length };

/** Where the cell of a column is in a row whose upper left corner is at 0, 0. */
function cellOf(columns: Column[], column: Column): Area {
  const before = widthOf({ columns: columns.slice(0, columns.indexOf(column)) });
  return { left: before + EDGE, top: EDGE, width: column.width - 2 * EDGE, height: ROW_HEIGHT - 2 * EDGE };
}
interface CellTextProps {
  area: Area;
  text: string;
  className?: string;
}
const CellText = ({ area: { left, top, width, height }, text, className }: CellTextProps) => (
  <UprightText
    className={classes('cell-text', className)}
    size={TEXT_SIZE}
    text={text}
    at={groundAt(left + width / 2, top + height / 2)}
  />
);

/** Says what is in each column. */
const HeadRow = ({ columns }: Pick<Table, 'columns'>) =>
  columns.map((column) => {
    const area = cellOf(columns, column);
    return (
      <Fragment key={column.name}>
        <UprightArea className="table-head" {...area} />
        <CellText area={area} text={column.name} className="is-on-dark" />
      </Fragment>
    );
  });
const IdCell = ({ area, who }: { area: Area; who: Customer }) => (
  <g className={who.tone}>
    <UprightArea className="is-top" {...area} />
    <CellText area={area} text={String(who.id)} className="is-on-tone" />
  </g>
);
function CustomerRow({ who }: { who: Customer }) {
  const email = cellOf(CUSTOMERS.columns, EMAIL);
  return (
    <>
      <UprightArea className="field" {...email} />
      <CellText area={email} text={who.email} />
      <IdCell area={cellOf(CUSTOMERS.columns, ID)} who={who} />
    </>
  );
}
/** How big it is in a cell, and how far its middle on the ground is above the lower edge, so that it stays in its row. */
const IN_CELL = {
  shoes: { size: 0.6, lift: 0.36 },
  cap: { size: 0.68, lift: 0.57 },
  mug: { size: 0.68, lift: 0.36 },
};
function OrderRow({ who, product }: (typeof orders)[number]) {
  const item = cellOf(ORDERS.columns, ITEM);
  const { size, lift } = IN_CELL[product];
  return (
    <>
      <IdCell area={cellOf(ORDERS.columns, ID)} who={who} />
      <UprightArea className="field" {...item} />
      <g className="rust">
        <Placed at={groundAt(item.left + item.width / 2, item.top + item.height - lift)} size={size}>
          {PRODUCTS[product]}
        </Placed>
      </g>
    </>
  );
}

interface InTableProps {
  width: number;
  /** The step is about some of the rows. */
  isAsked: boolean;
  /** It's about this one. */
  isMeant: boolean;
  children: ReactNode;
}
const InTable = ({ width, isAsked, isMeant, children }: InTableProps) => (
  <g className={classes('moving', isAsked && (isMeant ? 'is-marked' : 'is-other-row'))}>
    {children}
    {isAsked && isMeant && <UprightArea className="row-mark" left={0} top={0} width={width} height={ROW_HEIGHT} />}
  </g>
);

/** The upper left corner of a row on the screen. Row 0 is the head. */
function rowAt(table: Table, row: number) {
  const { left, top } = toScreen(table.at);
  return {
    left: left / UNIT - widthOf(table) / 2,
    top: top / UNIT - table.legs - heightOf(table) + row * ROW_HEIGHT,
  };
}
function InRow({ table, row, children }: { table: Table; row: number; children: ReactNode }) {
  const { left, top } = rowAt(table, row);
  return <Placed at={groundAt(left, top)}>{children}</Placed>;
}
const TableBoard = ({ table }: { table: Table }) => (
  <>
    <Placed at={table.at}>
      <Board width={widthOf(table)} height={heightOf(table)} legs={table.legs} />
    </Placed>
    <InRow table={table} row={0}>
      <HeadRow columns={table.columns} />
    </InRow>
  </>
);

/** Below the last row, with free space between, because it doesn't get into the table. */
const REFUSED_ROW = customers.length + 1.2;

/** From an order of Ana to her row in the other table. It stays between the tables, so that it covers no number. */
function Link({ row }: { row: number }) {
  const start = rowAt(ORDERS, row);
  const end = rowAt(CUSTOMERS, 1);
  const endLeft = end.left + widthOf(CUSTOMERS);
  const turn = (start.left + endLeft) / 2;
  const middle = ROW_HEIGHT / 2;
  const stops = [
    groundAt(start.left, start.top + middle),
    groundAt(turn, start.top + middle),
    groundAt(turn, end.top + middle),
    groundAt(endLeft, end.top + middle),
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
  anaCart: { who: ANA, at: groundAt(3.9, -0.35), nameAt: [-1.35, -4.8], products: ['shoes', 'mug'], turn: 0 },
  // The only one with a gift card: a document needs no column for it
  cleoCart: { who: CLEO, at: groundAt(11, -0.35), nameAt: [-0.65, -4.8], products: ['mug'], turn: 1 },
  benCart: { who: BEN, at: groundAt(7.7, 2.4), nameAt: [0, 3.4], products: ['cap', 'giftCard'], turn: 2 },
} satisfies Record<string, Cart>;

function cartNode({ who, at: [x, y], nameAt, products, turn }: Cart): SceneNode {
  const [nameX, nameY] = groundAt(...nameAt);
  return {
    Drawing: ({ moment }) => {
      const isTaken = moment.isDone(ONE_CART) && !moment.isDone(NEW_QUESTION);
      return (
        <Placed at={[x, y]}>
          <g className={classes(who.tone, 'moving', isTaken && who !== ANA && 'is-beside')}>
            <ShoppingCart products={products} />
          </g>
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
  groundAt(-5, 5.4),
  groundAt(-12.9, 2.6),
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
      <GroundSign text="SQL" at={groundAt(-9.5, 3.1)} />
      <GroundSign text="NoSQL" at={groundAt(11.2, 3.88)} along="y" size={0.88} />
    </>
  ),
  nodes: {
    customers: {
      Drawing: ({ moment }) => {
        const isRefusing = moment.isDone(REFUSED) && !moment.isDone(ONE_CART);
        const isAboutAna = moment.isDone(JOIN) && !moment.isDone(ONE_CART);
        return (
          <>
            <TableBoard table={CUSTOMERS} />
            {customers.map((who, place) => (
              <InRow key={who.id} table={CUSTOMERS} row={place + 1}>
                <InTable width={widthOf(CUSTOMERS)} isAsked={isAboutAna} isMeant={who === ANA}>
                  <CustomerRow who={who} />
                </InTable>
              </InRow>
            ))}
            {/* From the side, because from below it would cover the title on the ground */}
            <Appearing isThere={isRefusing} from={{ left: -30, top: 0 }}>
              <InRow table={CUSTOMERS} row={REFUSED_ROW}>
                <g className="is-refused">
                  <Placed at={groundAt(widthOf(CUSTOMERS) / 2, ROW_HEIGHT)}>
                    <Board width={widthOf(CUSTOMERS)} height={ROW_HEIGHT} />
                  </Placed>
                  <CustomerRow who={{ ...ANA, id: 4 }} />
                </g>
                <g className="alert">
                  <Placed at={groundAt(widthOf(CUSTOMERS) + 1, ROW_HEIGHT - 0.35)} size={0.5}>
                    <Standing {...SIGNS.cross} />
                  </Placed>
                </g>
              </InRow>
            </Appearing>
          </>
        );
      },
      label: groundAt(-9.6, -5.2),
      tone: '',
    },
    orders: {
      Drawing: ({ moment }) => {
        const isJoining = moment.isDone(JOIN) && !moment.isDone(REFUSED);
        const isAsked = moment.isDone(NEW_QUESTION);
        const isMeant = ({ who, product }: (typeof orders)[number]) =>
          (isJoining && who === ANA) || (isAsked && product === 'shoes');
        return (
          <>
            <TableBoard table={ORDERS} />
            {orders.map((order, place) => (
              <InRow key={place} table={ORDERS} row={place + 1}>
                <InTable width={widthOf(ORDERS)} isAsked={isJoining || isAsked} isMeant={isMeant(order)}>
                  <OrderRow {...order} />
                </InTable>
              </InRow>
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
      label: groundAt(-2.65, -2.95),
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
