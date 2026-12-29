import { route } from "@/lib/api";
import { connectDb } from "@/lib/db/connect";
import { vehicleSchema } from "@/lib/validations/app";
import { Vehicle } from "@/models/misc";
import { saveVehicle } from "@/services/driver.service";

export const GET = route({ roles: ["user"] }, async ({ user }) => {
  await connectDb();
  return { vehicles: await Vehicle.find({ userId: user.id }).lean() };
});
export const POST = route({ roles: ["user"], body: vehicleSchema }, async ({ user, body }) => {
  await saveVehicle(user.id, body);
  return { message: "Vehicle added." };
});
