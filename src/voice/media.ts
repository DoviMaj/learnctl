/** The recordings are bigger than one deploy may be, so the page online loads them from here. vercel.json allows this address. */
export const ONLINE_MEDIA = 'https://dovimaj.github.io/learnctl-media';
const ON_THIS_COMPUTER = /^(localhost|127\.0\.0\.1)$/;

/** The address of a recorded file. On your computer it is in the folder voices. */
export const mediaAddress = (path: string, host = location.hostname) =>
  `${ON_THIS_COMPUTER.test(host) ? '/voices' : ONLINE_MEDIA}/${path}`;
