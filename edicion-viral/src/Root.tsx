import { MyComposition } from "./Composition";
import { CatalogoComposition } from "./Catalogo";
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
    </>
  );
};
