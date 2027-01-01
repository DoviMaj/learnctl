// A shopping cart and what people buy. Each product has a form of its own, so that you know it without its colour.
// Like all things, they are drawn around 0, 0 on the ground.
import type { ReactNode } from 'react';
import { toScreen, UNIT, type Point } from '../drawing/projection.ts';
import { CircleOnSide, Disc, Drum, Face, Line } from '../drawing/shapes.tsx';
import { CutOut, DrawnOnSide } from '../diagram/shapes3d.tsx';
import { Placed } from './Placed.tsx';

const SHOE = { size: 2, depth: 0.42 };
/** Where the laces go over the edge between the side and the top, on the square of the outline. */
const LACES = [
  [13.6, 9.9],
  [15.25, 11.5],
  [16.9, 13.1],
];
/** One big sneaker, because a pair hides its own form when it's small. */
const Shoe = () => (
  <>
    <g className="shoe-sole">
      <CutOut path="M1.5 19H23Q24 23.5 20.5 23.5H4Q1 23.5 1.5 19Z" size={SHOE.size} depth={SHOE.depth} />
    </g>
    <CutOut
      path="M2 19.2C2.4 15 1.2 12 2 8.4Q3 7.6 4 8.6Q6.5 11.6 10 9.2L11.6 8Q12.8 8 13.6 9.9L17 13.4Q21.8 13.8 21.8 19.2Z"
      size={SHOE.size}
      depth={SHOE.depth}
    />
    <DrawnOnSide
      className="shoe-opening"
      path="M4 8.6Q6.5 11.6 10 9.2L11.4 8.2L14.6 5L13.2 6Q9.5 8 7 5.4Z"
      x={-SHOE.size / 2}
      y={SHOE.depth / 2}
      z={0}
      size={SHOE.size}
    />
    <DrawnOnSide
      className="shoe-laces"
      path={LACES.map(([x, y]) => `M${x - 1.6} ${y + 2.2}L${x} ${y}L${x + 3} ${y - 3}`).join('')}
      x={-SHOE.size / 2}
      y={SHOE.depth / 2}
      z={0}
      size={SHOE.size}
    />
  </>
);

const CAP = { width: 0.78, down: 0.45, height: 0.98 };
/** A round cap with its visor to the front. */
function Cap() {
  const [across, down, up] = [CAP.width * UNIT, CAP.down * UNIT, CAP.height * UNIT];
  return (
    <>
      <Drum x={0.62} y={0.2} radius={0.62} height={0.1} />
      <path
        className="dome"
        d={`M${-across} 0C${-across} ${-1.32 * up} ${across} ${-1.32 * up} ${across} 0A${across} ${down} 0 0 1 ${-across} 0Z`}
      />
      <path
        className="dome-seam"
        d={`M0 ${-up}Q${across * 0.6} ${-up * 0.6} ${across * 0.55} ${down * 0.8}M0 ${-up}Q${-across * 0.6} ${-up * 0.6} ${-across * 0.55} ${down * 0.8}`}
      />
      <circle className="is-top" cx={0} cy={-up} r={3} />
    </>
  );
}

const MUG = { radius: 0.5, height: 1.05 };
function Mug() {
  const { left: edge } = toScreen([MUG.radius * 0.7, -MUG.radius * 0.7]);
  return (
    <>
      <path
        className="mug-handle"
        d={`M${edge} ${-0.85 * UNIT}C${edge + 15} ${-0.95 * UNIT} ${edge + 15} ${-0.1 * UNIT} ${edge} ${-0.2 * UNIT}`}
      />
      <Drum x={0} y={0} {...MUG} />
      <Disc className="is-dark" x={0} y={0} z={MUG.height} radius={MUG.radius * 0.76} />
    </>
  );
}

/** A card with a ribbon and a bow around it. */
const GiftCard = () => (
  <g className="gift-card">
    <CutOut
      path="M1 8H23V23H1Z"
      mark="M8 8V23M1 14.5H23M8 14.5C2 7 1.5 14 8 14.5C14.5 14 14 7 8 14.5"
      size={1.8}
      depth={0.12}
    />
  </g>
);

export type Product = 'shoes' | 'cap' | 'mug' | 'giftCard';
export const PRODUCTS: Record<Product, ReactNode> = {
  shoes: <Shoe />,
  cap: <Cap />,
  mug: <Mug />,
  giftCard: <GiftCard />,
};

const TOP = { left: -1.75, right: 1.85, back: -0.95, front: 0.95, z: 2.55 };
const FLOOR = { left: -1.35, right: 1.4, back: -0.7, front: 0.7, z: 1.15 };
type Side = readonly [lowStart: Point, lowEnd: Point, highEnd: Point, highStart: Point];
const SIDES: Record<'back' | 'left' | 'front' | 'right', Side> = {
  back: [
    [FLOOR.left, FLOOR.back, FLOOR.z],
    [FLOOR.right, FLOOR.back, FLOOR.z],
    [TOP.right, TOP.back, TOP.z],
    [TOP.left, TOP.back, TOP.z],
  ],
  left: [
    [FLOOR.left, FLOOR.back, FLOOR.z],
    [FLOOR.left, FLOOR.front, FLOOR.z],
    [TOP.left, TOP.front, TOP.z],
    [TOP.left, TOP.back, TOP.z],
  ],
  front: [
    [FLOOR.left, FLOOR.front, FLOOR.z],
    [FLOOR.right, FLOOR.front, FLOOR.z],
    [TOP.right, TOP.front, TOP.z],
    [TOP.left, TOP.front, TOP.z],
  ],
  right: [
    [FLOOR.right, FLOOR.front, FLOOR.z],
    [FLOOR.right, FLOOR.back, FLOOR.z],
    [TOP.right, TOP.back, TOP.z],
    [TOP.right, TOP.front, TOP.z],
  ],
};
const between = ([x1, y1, z1 = 0]: Point, [x2, y2, z2 = 0]: Point, part: number): Point => [
  x1 + (x2 - x1) * part,
  y1 + (y2 - y1) * part,
  z1 + (z2 - z1) * part,
];
/** One side of the basket. You can see through it. */
function WireSide({ side: [lowStart, lowEnd, highEnd, highStart], wires }: { side: Side; wires: number }) {
  return (
    <>
      <Face className="wire-side" corners={[lowStart, lowEnd, highEnd, highStart]} />
      {Array.from({ length: wires }, (_, wire) => {
        const part = (wire + 1) / (wires + 1);
        return (
          <Line
            key={wire}
            className="wire"
            stops={[between(lowStart, lowEnd, part), between(highStart, highEnd, part)]}
          />
        );
      })}
      <Line className="wire" stops={[between(lowStart, highStart, 0.5), between(lowEnd, highEnd, 0.5)]} />
      <Line className="wire-edge" stops={[highStart, lowStart, lowEnd, highEnd, highStart]} />
    </>
  );
}

const HANDLE = { x: -2.35, z: 3.1 };
const WHEEL_RADIUS = 0.32;
/** The rail with two wheels on one side, and the bar that goes up from it to the handle. */
const Undercarriage = ({ y }: { y: number }) => (
  <>
    <Line
      className="cart-frame"
      stops={[
        [FLOOR.right, y, 0.6],
        [FLOOR.left, y, 0.6],
        [FLOOR.left, y, FLOOR.z],
      ]}
    />
    <CircleOnSide x={FLOOR.left + 0.15} y={y} z={WHEEL_RADIUS} radius={WHEEL_RADIUS} side="left" />
    <CircleOnSide x={FLOOR.right - 0.15} y={y} z={WHEEL_RADIUS} radius={WHEEL_RADIUS} side="left" />
  </>
);
const HandleBar = ({ y }: { y: number }) => (
  <Line
    className="cart-frame"
    stops={[
      [TOP.left, y, TOP.z],
      [HANDLE.x, y, HANDLE.z],
    ]}
  />
);

/** Where products stand. They look out of the basket, so that you see what they are. */
const PRODUCT_Z = 2.15;
/** Low ones lie on something, or the wire hides their form. */
const LIFT: Partial<Record<Product, number>> = { cap: 0.4, giftCard: 0.25 };
const PRODUCT_PLACES: Record<number, number[]> = { 1: [0.1], 2: [-0.8, 1] };
const PRODUCT_SIZE = 1.15;

/** The basket on wheels from a supermarket, in the colour of whose it is, with one or two products. */
export const ShoppingCart = ({ products }: { products: Product[] }) => (
  <>
    <Undercarriage y={FLOOR.back} />
    <WireSide side={SIDES.back} wires={6} />
    <WireSide side={SIDES.left} wires={3} />
    <g className="rust">
      {products.map((product, place) => (
        <Placed
          key={product}
          at={[PRODUCT_PLACES[products.length][place], 0, PRODUCT_Z + (LIFT[product] ?? 0)]}
          size={PRODUCT_SIZE}
        >
          {PRODUCTS[product]}
        </Placed>
      ))}
    </g>
    <WireSide side={SIDES.right} wires={3} />
    <WireSide side={SIDES.front} wires={6} />
    <Undercarriage y={FLOOR.front} />
    <HandleBar y={TOP.back} />
    <HandleBar y={TOP.front} />
    <Line
      className="cart-handle"
      stops={[
        [HANDLE.x, TOP.back, HANDLE.z],
        [HANDLE.x, TOP.front, HANDLE.z],
      ]}
    />
  </>
);
