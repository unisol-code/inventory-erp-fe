import { useEffect, useState } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useSetRecoilState } from "recoil";
import { ChevronDown, ChevronLeft, HelpCircle, Phone, LogOut } from "lucide-react";
import { useSignIn } from "../../hooks/auth/useSignIn";
import { userAuthState } from "../../state/authenticatedState/authenticatedState";
import { useTheme } from "../../hooks/theme/useTheme";

import dashboard from "../../assets/images/dashboard.png";
import inventoryImg from "../../assets/images/inventoryImg.png";
import warehouseImg from "../../assets/images/warehouseImg.png";
import ProductImg from "../../assets/images/ProductImg.png";
import replenishmentImg from "../../assets/images/replenishmentImg.png";
import vendorMgmtImg from "../../assets/images/vendorMgmtImg.png";
import clientMgmtImg from "../../assets/images/clientMgmtImg.png";
import tenderImg from "../../assets/images/tenderImg.png";
import reportsImg from "../../assets/images/reportsImg.png";
import inventoryMainImg from "../../assets/images/inventoryMainImg.png";

const menuItems = [
  { id: "dashboard", name: "Dashboard", icon: dashboard, path: "/inventory-dashboard", type: "link" },
  {
    id: "inventory",
    name: "Inventory",
    icon: inventoryImg,
    type: "accordion",
    firstChildPath: "/inventory",
    subItems: [
      // { name: "All Inventory", path: "/inventory" },
      { name: "Inventory Tracking", path: "/inventory/inventory-tracking" },
      { name: "Quotation", path: "/inventory/quotation" },
      { name: "Proposals", path: "/inventory/proposals" },
      { name: "Stock Item", path: "/inventory/product" },
      { name: "Purchase Order", path: "/inventory/product-order" },
      {name: "Stock Group", path: "/inventory/stock-group"},
    ],
  },
  { id: "warehouse", name: "Warehouse Management", icon: warehouseImg, path: "/warehouse-management", type: "link" },
  // {
  //   id: "product",
  //   name: "Product",
  //   icon: ProductImg,
  //   type: "accordion",
  //   // firstChildPath: "/product",
  //    firstChildPath: "/product/product-order",
  //   subItems: [
  //     // { name: "Product Management", path: "/product" },
     
  //   ],
  // },
  { id: "replenishment", name: "Replenishment", icon: replenishmentImg, path: "/replenishment", type: "link" },
  { id: "vendor", name: "Vendor Management", icon: vendorMgmtImg, path: "/vendor-management", type: "link" },
  { id: "client", name: "Client Management", icon: clientMgmtImg, path: "/client-management", type: "link" },
  { id: "tender", name: "Tender Management", icon: tenderImg, path: "/tender-management", type: "link" },
  { id: "reports", name: "Reports", icon: reportsImg, path: "/reports", type: "link" },
];

const SuperAdminSidebar = ({ setActiveTab, isCollapsed, toggleCollapse, onNavigate }) => {
  const [expandedMenu, setExpandedMenu] = useState(null);
  const { resetSuperAdmin } = useSignIn();
  const setUserInfo = useSetRecoilState(userAuthState);
  const navigate = useNavigate();
  const location = useLocation();
  const { theme } = useTheme();

  const colors = {
    bg: theme?.bgSidebar || "#D3EDFD",
    primary: theme?.primaryColor || "#4FA8E5",
    text: theme?.sidebarText || "#344D65",
    hover: theme?.sidebarHover || "#EAF6FF",
    activeBg: theme?.activeModuleBg || "#DCEEFF",
    activeText: theme?.activeModuleText || "#1769AA",
    subActiveBg: theme?.activeSubModuleBg || "#EAF4FC",
    subActiveText: theme?.activeSubModuleText || "#1769AA",
    indicator: theme?.activeIndicator || theme?.primaryColor || "#4FA8E5",
    divider: theme?.sidebarDivider || "#B8D9ED",
    logo: theme?.logoImage || inventoryMainImg,
    bgImage: theme?.backgroundImg || "",
  };

  useEffect(() => {
    const matchItem = menuItems.find((item) =>
      item.subItems?.some((sub) => location.pathname.startsWith(sub.path === "/inventory" ? "/inventory" : sub.path))
    );
    setExpandedMenu(matchItem?.id ?? null);
  }, [location.pathname]);

  const isLinkActive = (path) =>
    location.pathname === path || (path !== "/inventory" && location.pathname.startsWith(`${path}/`));

  const handleLogout = () => {
    sessionStorage.clear();
    setUserInfo({ isAuthenticated: false });
    resetSuperAdmin();
    navigate("/", { replace: true });
  };

  const itemStyle = (isActive) => ({
    backgroundColor: isActive ? colors.activeBg : "transparent",
    color: isActive ? colors.activeText : colors.text,
  });

  return (
    <div className="relative flex flex-col h-full" style={{ backgroundColor: colors.bg }}>
      {colors.bgImage && (
        <div
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{
            backgroundImage: `url(${colors.bgImage})`,
            backgroundRepeat: "no-repeat",
            backgroundSize: "contain",
            backgroundPosition: "center bottom",
          }}
        />
      )}

      <div className="relative flex flex-col h-full">
        <div className="flex items-center justify-between p-4" style={{ borderBottom: `1px solid ${colors.divider}` }}>
          <img
            src={colors.logo}
            alt="Company logo"
            className={`object-contain mx-auto transition-all duration-300 ${isCollapsed ? "h-10 w-10" : "h-12 w-full"}`}
          />
          <button
            type="button"
            onClick={toggleCollapse}
            className="hidden md:block absolute top-4 -right-3.5 shadow-lg rounded-full p-1.5 z-10"
            style={{ backgroundColor: theme?.cardBg || "#FFFFFF", color: colors.text }}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <ChevronLeft size={16} className={`transition-transform duration-200 ${isCollapsed ? "rotate-180" : ""}`} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-2 custom-scrollbar" aria-label="Main navigation">
          <ul className="space-y-1">
            {menuItems.map((item) => {
              const hasSubmenu = item.type === "accordion";
              if (hasSubmenu) {
                const isExpanded = expandedMenu === item.id;
                const isChildActive = item.subItems.some((sub) => isLinkActive(sub.path));
                return (
                  <li key={item.id} className="mb-1">
                    <button
                      type="button"
                      onClick={() => setExpandedMenu(isExpanded ? null : item.id)}
                      className="w-full flex items-center gap-3 rounded-xl p-3 text-left transition-colors duration-200"
                      style={itemStyle(isExpanded || isChildActive)}
                      title={item.name}
                      aria-expanded={isExpanded}
                    >
                      <span className="flex-shrink-0 flex items-center justify-center w-6 h-6">
                        <img src={item.icon} alt="" className="w-5 h-5 object-contain" />
                      </span>
                      {!isCollapsed && (
                        <>
                          <span className="flex-1 text-sm font-medium">{item.name}</span>
                          <ChevronDown
                            size={16}
                            className="transition-transform duration-200"
                            style={{ transform: isExpanded ? "rotate(180deg)" : "rotate(0)" }}
                          />
                        </>
                      )}
                    </button>
                    {isExpanded && !isCollapsed && (
                      <ul className="mt-1 space-y-1">
                        {item.subItems.map((sub) => {
                          const active = isLinkActive(sub.path);
                          return (
                            <li key={sub.path}>
                              <NavLink
                                to={sub.path}
                                onClick={() => {
                                  setActiveTab(sub.name);
                                  onNavigate?.();
                                }}
                                className="block w-full rounded-lg text-xs font-medium py-2 pl-10 pr-3 transition-colors duration-200 relative"
                                style={{
                                  backgroundColor: active ? colors.subActiveBg : "transparent",
                                  color: active ? colors.subActiveText : colors.text,
                                }}
                              >
                                {active && (
                                  <span
                                    className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-6 rounded-r-full"
                                    style={{ backgroundColor: colors.indicator }}
                                  />
                                )}
                                {sub.name}
                              </NavLink>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </li>
                );
              }

              const active = isLinkActive(item.path);
              return (
                <li key={item.id} className="mb-1">
                  <NavLink
                    to={item.path}
                    onClick={() => {
                      setActiveTab(item.name);
                      onNavigate?.();
                    }}
                    className="flex items-center gap-3 rounded-xl p-3 text-sm font-medium transition-colors duration-200 relative"
                    style={itemStyle(active)}
                    title={item.name}
                  >
                    {active && (
                      <span
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-6 rounded-r-full"
                        style={{ backgroundColor: colors.indicator }}
                      />
                    )}
                    <span className="flex-shrink-0 flex items-center justify-center w-6 h-6">
                      <img src={item.icon} alt="" className="w-5 h-5 object-contain" />
                    </span>
                    {!isCollapsed && <span className="truncate">{item.name}</span>}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-2 space-y-1" style={{ borderTop: `1px solid ${colors.divider}` }}>
          <button
            type="button"
            onClick={() => {
              navigate("/reports");
              onNavigate?.();
            }}
            className={`flex items-center gap-2.5 rounded-xl text-sm font-medium hover:bg-white/40 ${isCollapsed ? "w-9 h-9 justify-center" : "w-full py-2 px-3"}`}
            style={{ color: colors.text }}
            title="Help Center"
          >
            <HelpCircle size={18} />
            {!isCollapsed && <span>Help Center</span>}
          </button>
          <button
            type="button"
            onClick={() => {
              navigate("/client-management");
              onNavigate?.();
            }}
            className={`flex items-center gap-2.5 rounded-xl text-sm font-medium hover:bg-white/40 ${isCollapsed ? "w-9 h-9 justify-center" : "w-full py-2 px-3"}`}
            style={{ color: colors.text }}
            title="Contact Us"
          >
            <Phone size={18} />
            {!isCollapsed && <span>Contact Us</span>}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className={`flex items-center gap-2.5 rounded-xl text-sm font-semibold text-red-700 hover:bg-red-600 hover:text-white transition-colors ${isCollapsed ? "w-9 h-9 justify-center" : "w-full py-2 px-3"}`}
            title="Log out"
          >
            <LogOut size={18} />
            {!isCollapsed && <span>Log out</span>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminSidebar;
