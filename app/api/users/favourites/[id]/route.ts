import { route } from "@/lib/api";
import { setFavourite } from "@/services/driver.service";

export const POST = route({ roles: ["user"] }, async ({ user, id }) => {
  await setFavourite(user.id, id, true);
  return { message: "Saved to favourites." };
});
export const DELETE = route({ roles: ["user"] }, async ({ user, id }) => {
  await setFavourite(user.id, id, false);
  return { message: "Removed from favourites." };
});
