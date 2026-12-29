import { PasswordForm, ProfileForm } from "@/components/forms/account-forms";
import type { CurrentUser } from "@/services/auth.service";

export function AccountPage({ title, user }: { title: string; user: CurrentUser }) {
  return (
    <>
      <h1 className="mb-6 text-2xl font-extrabold">{title}</h1>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <ProfileForm name={user.name} phone={user.phone} email={user.email} />
        <PasswordForm />
      </div>
    </>
  );
}
