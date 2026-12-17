import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Menu as MenuIcon, LogOut, User } from "lucide-react";
import { useSetRecoilState } from "recoil";
import { useTheme } from "../../hooks/theme/useTheme";
import { useSignIn } from "../../hooks/auth/useSignIn";
import { userAuthState } from "../../state/authenticatedState/authenticatedState";

const SuperAdminHeader = ({ onMenuToggle }) => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const { resetSuperAdmin } = useSignIn();
  const setUserInfo = useSetRecoilState(userAuthState);
  const userName = sessionStorage.getItem("superAdminName") || "Super Admin";
  const companyName = sessionStorage.getItem("companyName") || "";

  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMenuOpen]);

  const handleLogout = () => {
    sessionStorage.clear();
    setUserInfo({ isAuthenticated: false });
    resetSuperAdmin();
    navigate("/", { replace: true });
  };

  return (
    <header
      className="sticky top-0 z-20 flex items-center justify-between h-16 px-4 sm:px-6 shadow-sm border-b"
      style={{
        backgroundColor: theme?.cardBg || "rgba(255, 255, 255, 0.9)",
        borderBottomColor: theme?.sidebarDivider || `${theme?.primaryColor}20`,
      }}
    >
      <button
        type="button"
        onClick={onMenuToggle}
        className="md:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors"
        style={{ color: theme?.sidebarText || "#334155" }}
        aria-label="Open navigation menu"
      >
        <MenuIcon size={22} />
      </button>

      <div className="hidden md:block text-sm font-medium" style={{ color: theme?.mutedText || "#64748B" }}>
        {companyName}
      </div>

      <div className="ml-auto relative" ref={menuRef}>
        <button
          type="button"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          className="flex items-center gap-2 rounded-full pl-1 pr-3 py-1 hover:bg-slate-100 transition-colors"
          aria-haspopup="menu"
          aria-expanded={isMenuOpen}
        >
          <span
            className="flex items-center justify-center w-8 h-8 rounded-full text-white"
            style={{ backgroundColor: theme?.primaryColor || "#4FA8E5" }}
          >
            <User size={16} />
          </span>
          <span
            className="hidden sm:block text-sm font-medium max-w-[160px] truncate"
            style={{ color: theme?.headingColor || "#17365D" }}
          >
            {userName}
          </span>
        </button>

        {isMenuOpen && (
          <div
            role="menu"
            className="absolute right-0 mt-2 w-56 rounded-xl border shadow-lg p-2 bg-white"
            style={{ borderColor: theme?.cardBorder || "#E5EAF0" }}
          >
            <div className="px-3 py-2 border-b border-slate-100">
              <p className="text-sm font-semibold text-slate-800 truncate">{userName}</p>
              {companyName && <p className="text-xs text-slate-500 truncate">{companyName}</p>}
            </div>
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2 mt-1 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut size={16} />
              Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default SuperAdminHeader;
