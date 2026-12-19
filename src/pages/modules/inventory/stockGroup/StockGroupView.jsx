import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { IoMdArrowBack } from "react-icons/io";
import BreadCrumb from "../../../../components/common/BreadCrumb";
import { useStockGroup } from "../../../../hooks/inventory/StockGroup/useStockGroup";
import { useTheme } from "../../../../hooks/theme/useTheme";

const StockGroupView = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { id } = useParams();

  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(false);

  const { stockGroupDetails, fetchStockGroupById } = useStockGroup();

  useEffect(() => {
    if (id) {
      setLoading(true);
      fetchStockGroupById(id).then((item) => {
        setGroup(item || null);
        setLoading(false);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const data = group || stockGroupDetails || null;
  const goBack = () => navigate("/inventory/stock-group");

  if (loading || !data) {
    return (
      <div className="w-full">
        <BreadCrumb
          paths={[
            { label: "Dashboard", url: "/inventory-dashboard" },
            { label: "Stock Group", url: "/inventory/stock-group" },
            { label: "Stock Group Details" },
          ]}
        />
        <div className="bg-white shadow-lg rounded-xl p-4 sm:p-6">
          <div className="flex items-center gap-2 mb-6">
            <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              <IoMdArrowBack size={18} /> Back to Stock Group List
            </button>
          </div>
          <div className="text-center py-10 text-slate-500">
            {loading ? "Loading stock group details..." : "Stock group not found."}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <BreadCrumb
        paths={[
          { label: "Dashboard", url: "/inventory-dashboard" },
          { label: "Stock Group", url: "/inventory/stock-group" },
          { label: "Stock Group Details" },
        ]}
      />

      <div className="bg-white shadow-lg rounded-xl p-4 sm:p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              <IoMdArrowBack size={18} /> Back to Stock Group List
            </button>
            <h1
              className="text-xl sm:text-2xl font-bold mt-2"
              style={{ color: theme?.accentColor || "#2D3748" }}
            >
              Stock Group Details
            </h1>
          </div>
        </div>

        <div className="border border-gray-200 rounded-lg p-4 sm:p-6">
          <h2 className="text-sm font-semibold text-slate-800 mb-4 border-b border-gray-100 pb-2">
            General Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Name</label>
              <p className="text-sm text-slate-700">{data.name || "—"}</p>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Alias</label>
              <p className="text-sm text-slate-700">{data.alias || "—"}</p>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Under Group</label>
              <p className="text-sm text-slate-700">
                {data.underGroup?.name || data.underGroupName || "—"}
              </p>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Qty Added</label>
              <p className="text-sm text-slate-700">
                {data.shouldQuantitiesBeAdded ? "Yes" : "No"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockGroupView;
