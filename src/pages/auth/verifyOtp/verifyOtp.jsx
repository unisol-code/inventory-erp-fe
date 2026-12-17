import { useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import ConfirmPasswordImage from "../../../assets/images/confirmPasswordImage.png";
import AuthLayout from "../../../components/layouts/AuthLayout";
import { useSignIn } from "../../../hooks/auth/useSignIn";

const OTP_LENGTH = 6;

const VerifyOtp = () => {
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""));
  const inputRef = useRef([]);
  const { verifyOtp, loading } = useSignIn();
  const email = sessionStorage.getItem("email");

  const handleInputChange = (e, index) => {
    const value = e.target.value;
    if (!/^[a-zA-Z0-9]?$/.test(value)) return;

    const nextOtp = [...otp];
    nextOtp[index] = value;
    setOtp(nextOtp);

    if (value && index < OTP_LENGTH - 1) {
      inputRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRef.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData("text").slice(0, OTP_LENGTH);
    if (!/^[a-zA-Z0-9]+$/.test(pasted)) return;
    e.preventDefault();
    setOtp(pasted.split("").concat(Array(OTP_LENGTH - pasted.length).fill("")));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otpString = otp.join("").trim();

    if (otpString.length !== OTP_LENGTH) {
      toast.error("Please enter the complete 6-digit code");
      return;
    }
    if (!email) {
      toast.error("Session expired. Please request a new code.");
      return;
    }

    const result = await verifyOtp({ otp: otpString, email });
    if (result.success) {
      toast.success(result.data?.message || "Code verified");
    } else {
      toast.error(result.message);
    }
  };

  return (
    <AuthLayout
      title="Enter verification code"
      description={`Your 6-digit code was sent to ${email || "your email"}.`}
      image={ConfirmPasswordImage}
      imageAlt="Verification illustration"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <div className="flex justify-between gap-2" onPaste={handlePaste}>
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(element) => (inputRef.current[index] = element)}
              className="w-11 h-12 sm:w-12 sm:h-12 text-xl font-semibold text-center bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4FA8E5]"
              value={digit}
              name={`otp-${index}`}
              aria-label={`Digit ${index + 1}`}
              maxLength={1}
              inputMode="text"
              onChange={(e) => handleInputChange(e, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
            />
          ))}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#4FA8E5] hover:bg-[#328FCF] disabled:bg-slate-300 text-white font-semibold py-3 transition-colors"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : "Continue"}
        </button>
      </form>
    </AuthLayout>
  );
};

export default VerifyOtp;
