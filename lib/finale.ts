import finalePhoto from "@/public/gifts/sunnie-and-lucas.jpg";

// The finale, shown once all 25 doors are open: the tiles flip one by one and
// together form this photo, with gold sparkles, heavier snow and the message.
// To change the photo, put a file in public/gifts/ and update the import above.
// Use a tall (portrait) photo: the grid is taller than it is wide, and the photo
// is fitted to the grid's width and cropped top/bottom.
export const FINALE = {
  photo: finalePhoto,
  message: "메리 크리스마스! ❤️",
  /** Which part of the photo to keep when it's cropped to the grid (0 = top, 1 = bottom). */
  focusY: 0.55,
};
