import { useEffect, useState } from "react";
import SuperAdminSidebar from "../sidebar/SuperAdminSidebar";
import SuperAdminHeader from "../header/SuperAdminHeader";
import { useTheme } from "../../hooks/theme/useTheme";

const SuperAdminLayout = ({ children, setActiveTab, hideSidebarAndHeader = false }) => {
  const { theme } = useTheme();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setIsMobileOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileOpen]);

  if (hideSidebarAndHeader) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: theme?.backgroundColor || "#F3F8FC" }}>
        <main className="p-3 sm:p-4 min-w-0">{children}</main>
      </div>
    );
  }

  const sidebarMarginClass = isCollapsed ? "md:ml-16" : "md:ml-[260px]";

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: theme?.backgroundColor || "#F3F8FC" }}>
      <aside
        className="hidden md:block fixed top-0 left-0 bottom-0 z-30 overflow-y-auto transition-all duration-300"
        style={{ width: isCollapsed ? "64px" : "260px" }}
      >
        <SuperAdminSidebar
          setActiveTab={setActiveTab}
          isCollapsed={isCollapsed}
          toggleCollapse={() => setIsCollapsed((prev) => !prev)}
        />
      </aside>

      {isMobileOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          className="fixed md:hidden inset-0 z-40 bg-black/50 backdrop-blur-sm"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside
        className="fixed md:hidden inset-y-0 left-0 z-50 w-72 max-w-[85vw] transform transition-transform duration-300 ease-in-out"
        style={{ transform: isMobileOpen ? "translateX(0)" : "translateX(-100%)" }}
        aria-hidden={!isMobileOpen}
      >
        <SuperAdminSidebar
          setActiveTab={setActiveTab}
          isCollapsed={false}
          toggleCollapse={() => {}}
          onNavigate={() => setIsMobileOpen(false)}
        />
      </aside>

      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${sidebarMarginClass}`}>
        <SuperAdminHeader onMenuToggle={() => setIsMobileOpen(true)} />
        <main className="p-3 sm:p-4 lg:p-6 flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
};

export default SuperAdminLayout;
