import { useFormik } from "formik";
import * as Yup from "yup";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import ResetPasswordImage from "../../../assets/images/resetPasswordImage.png";
import AuthLayout from "../../../components/layouts/AuthLayout";
import { useSignIn } from "../../../hooks/auth/useSignIn";

const validationSchema = Yup.object({
  email: Yup.string().trim().email("Invalid email address").required("Email is required"),
});

const ResetPassword = () => {
  const { forgotPassword, loading } = useSignIn();

  const formik = useFormik({
    initialValues: { email: "" },
    validationSchema,
    onSubmit: async (values) => {
      const email = values.email.trim();
      const result = await forgotPassword({ email });
      if (result.success) {
        sessionStorage.setItem("email", email);
        toast.success(result.data?.message || "Verification code sent");
      } else {
        toast.error(result.message);
      }
    },
  });

  return (
    <AuthLayout
      title="Reset Password"
      description="Enter your email to receive a 6-digit verification code."
      image={ResetPasswordImage}
      imageAlt="Reset password illustration"
    >
      <form onSubmit={formik.handleSubmit} noValidate className="space-y-5">
        <div>
          <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-1.5">
            Email address
          </label>
          <input
            id="email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="Enter your email"
            className="w-full rounded-xl border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#4FA8E5]"
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            aria-invalid={Boolean(formik.touched.email && formik.errors.email)}
          />
          {formik.touched.email && formik.errors.email && (
            <p className="text-sm text-red-600 mt-1.5" role="alert">
              {formik.errors.email}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#4FA8E5] hover:bg-[#328FCF] disabled:bg-slate-300 text-white font-semibold py-3 transition-colors"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : "Send OTP"}
        </button>
      </form>
    </AuthLayout>
  );
};

export default ResetPassword;
