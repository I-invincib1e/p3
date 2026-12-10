import { backgroundItems, motionItems } from '@/config/lab/backgroundsAndMotion';
import { buttonItems, cardItems } from '@/config/lab/cardsAndButtons';
import { solarItems } from '@/config/lab/solarSystem';
import { dataItems, geometryItems, navigationItems, typographyItems } from '@/config/lab/uiAndGeometry';
import type { LabItem } from '@/config/lab/types';

export {
  LAB_CATEGORY_ORDER,
  labCategoryMeta,
  type LabBackdropId,
  type LabCategory,
  type LabItem,
  type SolarBodyId,
} from '@/config/lab/types';

export const labLibrary: LabItem[] = [
  ...backgroundItems,
  ...cardItems,
  ...buttonItems,
  ...motionItems,
  ...solarItems,
  ...typographyItems,
  ...navigationItems,
  ...dataItems,
  ...geometryItems,
];
