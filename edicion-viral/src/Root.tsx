import { MyComposition } from "./Composition";
import { CatalogoComposition } from "./Catalogo";
import { BlusasComposition } from "./Blusas";
import { BlusasVeranoComposition } from "./BlusasVerano";
import { ChristmasComposition } from "./Christmas";
import { LlenoComposition } from "./Lleno";
import { GrinchComposition } from "./Grinch";
import { DescuentosComposition } from "./Descuentos";
import { RegaloComposition } from "./Regalo";
import { IngresosComposition } from "./Ingresos";
import { FiestasComposition } from "./Fiestas";
import { DiciembreComposition } from "./Diciembre";
import { MusculosasComposition } from "./Musculosas";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <MusculosasComposition />
      <DiciembreComposition />
      <CatalogoComposition />
      <FiestasComposition />
      <IngresosComposition />
      <RegaloComposition />
      <DescuentosComposition />
      <BlusasComposition />
      <BlusasVeranoComposition />
      <GrinchComposition />
      <ChristmasComposition />
      <LlenoComposition />
    </>
  );
};
