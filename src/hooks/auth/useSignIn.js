import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRecoilState, useSetRecoilState } from "recoil";
import conf from "../../config/index";
import {
  userAuthState,
  userForgotPasswordAtom,
  confirmPasswordAtom,
  otpVerifyAtom,
} from "../../state/authenticatedState/authenticatedState.js";
import useFetch from "../useFetch";

export const useSignIn = () => {
  const [fetchData] = useFetch();
  const navigate = useNavigate();
  const setUserInfo = useSetRecoilState(userAuthState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sAdminResponse, setSAdminResponse] = useState(null);

  const [password, setPassword] = useRecoilState(userForgotPasswordAtom);
  const [confirmPass, setConfirmPass] = useRecoilState(confirmPasswordAtom);
  const [otpRes, setOtpRes] = useRecoilState(otpVerifyAtom);

  const superAdminLogin = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchData({
        method: "POST",
        url: `${conf.apiBaseUrl}users/login`,
        data: { email, password },
      });

      if (!res?.token) {
        throw new Error(res?.message || "Invalid credentials");
      }

      sessionStorage.setItem("token", res.token);
      sessionStorage.setItem("superAdminId", res.id ?? "");
      sessionStorage.setItem("companyId", res.companyId ?? "");
      sessionStorage.setItem("companyName", res.companyName ?? "");
      sessionStorage.setItem("superAdminName", res.name ?? "");
      sessionStorage.setItem("selectedCompanyId", res.companyId ?? "");
      sessionStorage.setItem("selectedCompanyName", res.companyName ?? "");

      setSAdminResponse(res);
      setUserInfo({ isAuthenticated: true });
      navigate("/inventory-dashboard", { replace: true });
      return { success: true, data: res };
    } catch (err) {
      const message = err?.message || "Invalid credentials";
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const resetSuperAdmin = () => {
    setSAdminResponse(null);
    setError(null);
  };

  const forgotPassword = async (data) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchData({
        method: "POST",
        url: `${conf.apiBaseUrl}users/forgot-password`,
        data,
      });
      setPassword(res);
      navigate("/verify-otp");
      return { success: true, data: res };
    } catch (err) {
      const message = err?.message || "Could not send the verification code";
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (data) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchData({
        method: "POST",
        url: `${conf.apiBaseUrl}users/verify-otp`,
        data,
      });
      setOtpRes(res);
      navigate("/confirm-password");
      return { success: true, data: res };
    } catch (err) {
      const message = err?.message || "Invalid verification code";
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const confirmPassword = async (data) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchData({
        method: "POST",
        url: `${conf.apiBaseUrl}users/reset-password`,
        data,
      });
      setConfirmPass(res);
      sessionStorage.removeItem("email");
      navigate("/", { replace: true });
      return { success: true, data: res };
    } catch (err) {
      const message = err?.message || "Could not reset the password";
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  return {
    superAdminLogin,
    sAdminResponse,
    loading,
    error,
    resetSuperAdmin,
    forgotPassword,
    password,
    verifyOtp,
    otpRes,
    confirmPassword,
    confirmPass,
  };
};
