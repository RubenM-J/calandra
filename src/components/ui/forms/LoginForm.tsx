import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { useAuthStore } from "../../../store/useAuthStore";
import { useLanguage } from "../../../hooks/useTranslation";

const schema = z.object({
  email: z.string().email("Enter a valid e-mail"),
  password: z.string(),
});

type FormValues = z.infer<typeof schema>;

export default function LoginForm() {
  const { t } = useLanguage();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const signIn = useAuthStore((s) => s.signIn);
  const [formError, setFormError] = useState<string | null>(null);

  async function onSubmit(data: FormValues) {
    setFormError(null);
    const ok = await signIn(data);
    if (!ok) setFormError("Invalid credentials");
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6 font-dm-sans px-15"
    >

      <div>
        <label className="block text-sm font-medium mb-2 text-[#1E1E1E] ml-1">
          {t("email")}
        </label>
        <input
          type="email"
          autoComplete="username"
          placeholder="Email"
          {...register("email")}
          className="w-full rounded-[12px] border border-[#E5E7EB] bg-[#F9FAFB]
                     px-4 py-3 text-base placeholder-gray-400
                     outline-none focus:ring-2 focus:ring-cal-orange
                     "
        />
        {errors.email && (
          <p className="mt-1 text-xs text-red-600 ">{errors.email.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium mb-2 text-[#1E1E1E] ml-1">
          {t("password")}
        </label>
        <input
          type="password"
          autoComplete="current-password"
          placeholder="Password"
          {...register("password")}
          className="w-full rounded-[12px] border border-[#E5E7EB] bg-[#F9FAFB]
                     px-4 py-3 text-base placeholder-gray-400
                     outline-none focus:ring-2 focus:ring-cal-orange
                     "
        />
        {errors.password && (
          <p className="mt-1 text-xs text-red-600 ">
            {errors.password.message}
          </p>
        )}
      </div>

      {formError && (
        <p className="p-3 rounded-lg bg-red-100 text-sm text-red-700">
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3 px-4 rounded-xl transition-colors
                   btn-colors-2 btn-text disabled:opacity-60
                   flex items-center justify-center"
      >
        {isSubmitting ? "Signing in…" : "Login"}
      </button>
    </form>
  );
}
