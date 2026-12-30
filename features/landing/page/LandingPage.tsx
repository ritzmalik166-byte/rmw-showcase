import { TextHover } from "../motion/HoverText";
import { MotionSwitch } from "../motion/MotionSwitch";
import { ApertureModel } from "../stage/ApertureModel";
import { AboutScene } from "../stage/scenes/AboutScene";
import { BillboardScene } from "../stage/scenes/BillboardScene";
import { ContactScene } from "../stage/scenes/ContactScene";
import { FilmsScene } from "../stage/scenes/FilmsScene";
import { NumbersScene } from "../stage/scenes/NumbersScene";
import { OpeningScene } from "../stage/scenes/OpeningScene";
import { ReelsScene } from "../stage/scenes/ReelsScene";
import { RibbonScene } from "../stage/scenes/RibbonScene";
import { ServicesScene } from "../stage/scenes/ServicesScene";
import { TableScene } from "../stage/scenes/TableScene";
import { StaticPage } from "./StaticPage";

export function LandingPage() {
  return (
    <MotionSwitch still={<StaticPage />}>
      <TextHover />
      <ApertureModel />
      <OpeningScene />
      <FilmsScene />
      <BillboardScene />
      <ReelsScene />
      <RibbonScene />
      <TableScene />
      <ServicesScene />
      <AboutScene />
      <NumbersScene />
      <ContactScene />
    </MotionSwitch>
  );
}
