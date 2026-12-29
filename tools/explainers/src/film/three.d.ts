// three stays untyped on purpose. A partial declaration of its classes breaks React Three Fiber's own types, and the
// film changes only a few members by hand: small local types name those.
declare module "three";
declare module "three/examples/jsm/environments/RoomEnvironment.js";
