namespace hospital.parking.types;

/** Occupancy status — exactly two states, per operations: free or occupied. */
type SpotStatus : String(20) enum {
  FREE;
  OCCUPIED;
};

/** Physical / legal category of a parking spot. */
type SpotType : String(20) enum {
  STANDARD;
  DISABLED;
  EMERGENCY;
  STAFF;
  EV_CHARGING;
};

/** Kind of a static element placed on the map by the layout designer.
 *  Deliberately rich: the builder should cover everything on a real campus. */
type ElementType : String(20) enum {
  ROAD;          // asphalt with white dashed centerline
  PATH;          // sidewalk
  CROSSWALK;     // zebra stripes
  BUILDING;      // body + terracotta roof + window bands
  GRASS;         // green area
  TREE;
  ENTRANCE;      // campus gate (one of several)
  EXIT;
  BARRIER;       // boom barrier, striped arm
  CONE;          // traffic cone
  CONSTRUCTION;  // works area: dirt + striped boards
  FENCE;
  SIGN;          // blue P sign
  WARNING;       // yellow warning triangle
  LABEL;         // free-floating text
  HELIPAD;
  LAMP;          // street light
  BENCH;
  HYDRANT;
  AMBULANCE;     // parked ambulance (scenery)
};

/** Origin of an occupancy change. Cameras are physical and watched by staff,
 *  so changes spotted on camera arrive as ADMIN_MANUAL from the monitor. */
type EventSource : String(20) enum {
  ADMIN_MANUAL;
  SYSTEM;
  IMPORT;
};

/** Lifecycle state of a saved layout version. */
type LayoutStatus : String(20) enum {
  DRAFT;
  PUBLISHED;
  ARCHIVED;
};
