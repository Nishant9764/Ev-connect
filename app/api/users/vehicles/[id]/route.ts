import { route } from "@/lib/api";
import { vehicleSchema } from "@/lib/validations/app";
import { deleteVehicle, saveVehicle } from "@/services/driver.service";

export const PATCH = route({ roles: ["user"], body: vehicleSchema }, async ({ user, body, id }) => {
  await saveVehicle(user.id, body, id);
  return { message: "Vehicle saved." };
});
export const DELETE = route({ roles: ["user"] }, async ({ user, id }) => {
  await deleteVehicle(user.id, id);
  return { message: "Vehicle removed." };
});
