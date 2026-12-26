// The scarab's body, drawn after the emblem on our LinkedIn page: horned head, clawed arms that hold the sun, jointed legs.
// The wings are in emblem.js. Half is drawn, measured from the middle line, and mirrored, so both sides are the same.
const MID = 483, side = (d, s) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${MID + s * x} ${y}`);
// Each part and the colour it takes: a feather's colour by number, 'shell', or 'ink' for a cut in the drawing. Painted from the back to the front.
const HALF = [
  ['M206 440 C236 486 236 574 150 602 L100 560 L130 480 Z', 3], // inside the wing
  ['M120 576 C150 566 178 564 200 584 C224 606 240 650 235 688 C230 712 216 734 207 752 C196 742 186 724 182 706 C196 676 194 646 187 624 L140 652 Z', 3], // middle leg
  ['M130 644 L186 620 C196 650 196 680 184 710 L126 716 Z', 0],
  ['M100 712 C130 700 158 700 176 714 C194 728 200 752 195 782 C186 834 158 884 124 926 C100 955 74 976 30 986 L20 940 L60 880 Z', 3], // back leg
  ['M96 778 L150 764 C154 802 146 838 124 868 L0 916 L0 846 Z', 0],
  ['M108 904 C102 928 86 950 58 968 L50 922 Z', 0],
  ['M175 750 C182 784 173 814 157 842 C165 812 166 786 163 765 Z', 'ink'],
  ['M126 500 L172 470 L207 470 C200 496 180 518 146 536 Z', 0], // arm, the short part
  ['M134 484 L160 452 C170 446 175 443 174 436 C169 412 160 388 149 369 C140 352 132 341 117 338 C101 336 88 331 76 318 L84 296 C100 312 121 318 133 304 C141 293 138 278 124 264 L128 250 C150 252 164 270 163 291 C160 303 152 308 153 319 C160 314 172 318 172 330 C173 346 182 354 189 370 C203 400 214 432 211 462 C204 468 186 464 172 466 Z', 0],
  ['M56 404 C62 392 84 392 96 408 C110 426 108 446 98 462 L58 466 C70 444 68 424 56 404 Z', 3], // cheek
  ['M44 396 C56 384 56 372 49 352 C66 344 82 356 80 374 C78 388 66 398 54 404 Z', 0], // horn
  ['M44 400 C62 412 70 440 60 464 L46 462 C32 442 28 424 44 400 Z', 2], // eye
];
const WHOLE = [
  ['M-118 740 C-104 806 -62 858 0 858 C62 858 104 806 118 740 L46 590 L-46 590 Z', 3], // under the wing cases
  ['M-44 388 C-30 384 -22 362 0 362 C22 362 30 384 44 388 C32 396 27 408 27 418 L-27 418 C-27 408 -32 396 -44 388 Z', 0], // head
  ['M-26 427 L26 427 C30 442 38 452 48 462 L-48 462 C-38 452 -30 442 -26 427 Z', 0],
];
const TOP = [
  ['M0 474 C30 474 48 456 82 454 C124 454 156 492 156 532 C156 556 146 570 124 575 C84 582 40 590 0 612 C-40 590 -84 582 -124 575 C-146 570 -156 556 -156 532 C-156 492 -124 454 -82 454 C-48 456 -30 474 0 474 Z', 'shell'],
];
const CASE = 'M124 584 C140 610 146 650 142 690 C136 738 114 780 84 804 C62 820 42 828 26 826 C18 824 15 816 15 804 L15 652 C15 630 20 616 38 608 C64 597 96 590 124 584 Z';
const BALL = 'M-58 932 C-58 900 -32 874 0 874 C32 874 58 900 58 932 C58 964 32 990 0 990 C-32 990 -58 964 -58 932 Z';
const both = ([d, dye]) => [[side(d, 1), dye], [side(d, -1), dye]], one = ([d, dye]) => [side(d, 1), dye];
export const BODY = [...HALF.slice(0, 9).flatMap(both), one(WHOLE[0]), ...HALF.slice(9).flatMap(both), ...WHOLE.slice(1).map(one), ...TOP.map(one), ...both([CASE, 'shell']), one([BALL, 0])];
