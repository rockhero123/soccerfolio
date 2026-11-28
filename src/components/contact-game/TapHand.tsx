import { sprite } from "../pixel/canvas";
import PixelArt from "../pixel/PixelArt";
import { HAND } from "./gameArt";

const HAND_ART = sprite(HAND);

/**
 * A pixel pointing hand that taps the CONTACT button (spec 900 US-3 AC1), so
 * visitors see it can be pressed. Server-rendered and decorative.
 */
export default function TapHand() {
  return <PixelArt art={HAND_ART} data={{ "data-tap-hand": "" }} />;
}
