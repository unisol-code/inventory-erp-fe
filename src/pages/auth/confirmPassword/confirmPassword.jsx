import { useFormik } from "formik";
import * as Yup from "yup";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import ConfirmPasswordImage from "../../../assets/images/confirmPasswordImage.png";
import AuthLayout from "../../../components/layouts/AuthLayout";
import { useSignIn } from "../../../hooks/auth/useSignIn";

const validationSchema = Yup.object({
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords must match")
    .required("Confirm Password is required"),
});

const ConfirmPassword = () => {
  const { confirmPassword, loading } = useSignIn();
  const email = sessionStorage.getItem("email");

  const formik = useFormik({
    initialValues: { password: "", confirmPassword: "" },
    validationSchema,
    onSubmit: async (values) => {
      if (!email) {
        toast.error("Session expired. Please request a new code.");
        return;
      }

      const result = await confirmPassword({ email, password: values.password });
      if (result.success) {
        toast.success(result.data?.message || "Password reset successful");
      } else {
        toast.error(result.message);
      }
    },
  });

  const fieldClass =
    "w-full rounded-xl border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#4FA8E5]";

  return (
    <AuthLayout
      title="Confirm Password"
      description="Set your new password. Enter and confirm it to reset your account password."
      image={ConfirmPasswordImage}
      imageAlt="Confirm password illustration"
    >
      <form onSubmit={formik.handleSubmit} noValidate className="space-y-5">
        <div>
          <label htmlFor="password" className="block text-sm font-semibold text-slate-700 mb-1.5">
            New password
          </label>
          <input
            id="password"
            type="password"
            name="password"
            autoComplete="new-password"
            placeholder="Enter password"
            className={fieldClass}
            value={formik.values.password}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            aria-invalid={Boolean(formik.touched.password && formik.errors.password)}
          />
          {formik.touched.password && formik.errors.password && (
            <p className="text-sm text-red-600 mt-1.5" role="alert">
              {formik.errors.password}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-semibold text-slate-700 mb-1.5">
            Confirm password
          </label>
          <input
            id="confirmPassword"
            type="password"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Confirm password"
            className={fieldClass}
            value={formik.values.confirmPassword}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            aria-invalid={Boolean(formik.touched.confirmPassword && formik.errors.confirmPassword)}
          />
          {formik.touched.confirmPassword && formik.errors.confirmPassword && (
            <p className="text-sm text-red-600 mt-1.5" role="alert">
              {formik.errors.confirmPassword}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#4FA8E5] hover:bg-[#328FCF] disabled:bg-slate-300 text-white font-semibold py-3 transition-colors"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : "Submit"}
        </button>
      </form>
    </AuthLayout>
  );
};

export default ConfirmPassword;
