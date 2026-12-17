import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { toast } from "react-toastify";
import { useSignIn } from "../../hooks/auth/useSignIn";
import Inventory from "../../assets/images/inventory.png";

const loginValidationSchema = Yup.object({
  email: Yup.string().trim().email("Invalid email address").required("Email is required"),
  password: Yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
  rememberMe: Yup.boolean(),
});

const Login = () => {
  const { superAdminLogin, loading } = useSignIn();
  const [showPassword, setShowPassword] = useState(false);

  const formik = useFormik({
    initialValues: { email: "", password: "", rememberMe: false },
    validationSchema: loginValidationSchema,
    onSubmit: async (values) => {
      const result = await superAdminLogin(values.email.trim(), values.password);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success("Login successful");
      if (values.rememberMe) {
        localStorage.setItem("rememberedEmail", values.email.trim());
      } else {
        localStorage.removeItem("rememberedEmail");
      }
    },
  });

  useEffect(() => {
    const rememberedEmail = localStorage.getItem("rememberedEmail");
    if (rememberedEmail) {
      formik.setValues({ email: rememberedEmail, password: "", rememberMe: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F3F8FC]">
      {/* Brand panel */}
      <section className="hidden lg:flex lg:w-1/2 flex-col justify-center items-center bg-[#E9EBF7] p-12 gap-10">
        <img src={Inventory} alt="Inventory system" className="h-48 w-auto object-contain" />
        <p className="max-w-md text-lg leading-relaxed text-slate-700 text-center">
          Welcome to the Inventory System. Log in to manage your inventory, orders,
          warehouses and reports securely.
        </p>
      </section>

      {/* Form panel */}
      <main className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-100 p-6 sm:p-8">
          <div className="lg:hidden flex justify-center mb-6">
            <img src={Inventory} alt="Inventory system" className="h-24 w-auto object-contain" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-[#17365D]">Super Admin Login</h1>
          <p className="text-slate-500 mt-2 mb-8">Log in to your account to continue.</p>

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
                placeholder="you@company.com"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4FA8E5] focus:border-transparent"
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

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-12 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4FA8E5] focus:border-transparent"
                  value={formik.values.password}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  aria-invalid={Boolean(formik.touched.password && formik.errors.password)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-slate-700 rounded-md"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {formik.touched.password && formik.errors.password && (
                <p className="text-sm text-red-600 mt-1.5" role="alert">
                  {formik.errors.password}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 text-sm">
              <label className="flex items-center gap-2 font-medium text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  name="rememberMe"
                  className="h-4 w-4 rounded border-slate-300 text-[#4FA8E5]"
                  onChange={formik.handleChange}
                  checked={formik.values.rememberMe}
                />
                Remember me
              </label>
              <Link to="/reset-password" className="font-medium text-[#1C5CD6] hover:underline">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#4FA8E5] hover:bg-[#328FCF] disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold py-3 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#4FA8E5]"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <Lock size={16} />
                  Login
                </>
              )}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};

export default Login;
