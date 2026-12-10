import { MyComposition } from "./Composition";
import { DiciembreComposition } from "./Diciembre";
import { MusculosasComposition } from "./Musculosas";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <MusculosasComposition />
      <DiciembreComposition />
    </>
  );
};
