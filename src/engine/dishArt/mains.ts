import type { DishVisualMeta } from '../../types/game';
import { ART_PALETTE, shadeHex } from '../artPalette';
import {
  drawBurgerOrPizza,
  drawCurryStew,
  drawDimsumDumplings,
  drawGrilledMeat,
  drawNoodleSoup,
  drawRicePlatter,
  drawSeafoodCurved,
  drawSkewersBbq,
  drawSushiSashimi,
  drawWholePoultry,
} from './mainsSavory';
import {
  drawBobaTea,
  drawCocktailDrink,
  drawIceDessert,
  drawImperialFeast,
  drawLayeredCake,
} from './mainsSweetDrinks';

// Điều phối 15 phong cách tạo hình món chính vẽ tay 2.5D
export function drawDishMainSculpture(
  ctx: CanvasRenderingContext2D,
  meta: DishVisualMeta,
  cx: number,
  cy: number,
  isSpoiled: boolean
): void {
  const c1 = isSpoiled ? ART_PALETTE.burntAsh : meta.baseColor;
  const c2 = isSpoiled ? ART_PALETTE.burntChar : meta.secondaryColor;
  const sauce = isSpoiled ? '#4A453F' : (meta.sauceColor ?? shadeHex(meta.baseColor, -18));

  switch (meta.mainStyle) {
    case 'noodle_soup':
      drawNoodleSoup(ctx, cx, cy, c1, c2, sauce);
      break;
    case 'rice_platter':
      drawRicePlatter(ctx, cx, cy, c1, c2, sauce);
      break;
    case 'grilled_meat':
      drawGrilledMeat(ctx, cx, cy, c1, c2, sauce);
      break;
    case 'dimsum_dumpling':
      drawDimsumDumplings(ctx, cx, cy, c1, c2);
      break;
    case 'sushi_sashimi':
      drawSushiSashimi(ctx, cx, cy, c1, c2);
      break;
    case 'skewers_bbq':
      drawSkewersBbq(ctx, cx, cy, c1, c2);
      break;
    case 'curry_stew':
      drawCurryStew(ctx, cx, cy, c1, c2, sauce);
      break;
    case 'whole_poultry':
      drawWholePoultry(ctx, cx, cy, c1, c2);
      break;
    case 'burger_pizza':
      drawBurgerOrPizza(ctx, cx, cy, c1, c2, sauce);
      break;
    case 'seafood_crab':
      drawSeafoodCurved(ctx, cx, cy, c1, c2, sauce);
      break;
    case 'layered_cake':
      drawLayeredCake(ctx, cx, cy, c1, c2, sauce);
      break;
    case 'ice_dessert':
      drawIceDessert(ctx, cx, cy, c1, c2, sauce);
      break;
    case 'boba_tea':
      drawBobaTea(ctx, cx, cy, c1, c2);
      break;
    case 'cocktail_drink':
      drawCocktailDrink(ctx, cx, cy, c1, c2, sauce);
      break;
    case 'imperial_feast':
      drawImperialFeast(ctx, cx, cy, c1, c2, sauce);
      break;
  }
}
