import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

/**
 * Shared two-column layout for password recovery screens.
 * Image panel is hidden on small screens for a mobile-first layout.
 */
const AuthLayout = ({ title, description, image, imageAlt = "", children }) => {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#F3F8FC]">
      <main className="flex flex-col justify-center items-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-100 p-6 sm:p-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1C5CD6] hover:underline mb-6"
          >
            <ArrowLeft size={16} />
            Back to login
          </Link>

          <h1 className="text-2xl sm:text-3xl font-bold text-[#17365D]">{title}</h1>
          {description && <p className="text-slate-500 mt-2 mb-6">{description}</p>}

          {children}
        </div>
      </main>

      <aside className="hidden lg:flex items-center justify-center bg-[#E9EBF7] p-10">
        {image && (
          <img
            src={image}
            alt={imageAlt}
            className="max-h-[520px] w-auto max-w-full object-contain"
          />
        )}
      </aside>
    </div>
  );
};

export default AuthLayout;
