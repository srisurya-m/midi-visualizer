export const GM_INSTRUMENTS: string[] = [
  "Acoustic Grand Piano",
  "Bright Acoustic Piano",
  "Electric Grand Piano",
  "Honky-tonk Piano",
  "Electric Piano 1",
  "Electric Piano 2",
  "Harpsichord",
  "Clavinet",
];

export const getInstrumentName = (programNumber?: number): string => {
  if (
    programNumber == null ||
    programNumber < 0 ||
    programNumber >= GM_INSTRUMENTS.length
  ) {
    return "Unknown";
  }
  return GM_INSTRUMENTS[programNumber];
};
