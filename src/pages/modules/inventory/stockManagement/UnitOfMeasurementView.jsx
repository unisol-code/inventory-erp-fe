import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { IoMdArrowBack } from "react-icons/io";
import BreadCrumb from "../../../../components/common/BreadCrumb";
import useUnitsOfMeasurement from "../../../../hooks/inventory/StockItem/useUnitsOfMeasurement";
import { useTheme } from "../../../../hooks/theme/useTheme";

const getSimpleUnitLabel = (unit) =>
  unit?.name ||
  [unit?.symbol, unit?.formalName && `(${unit.formalName})`]
    .filter(Boolean)
    .join(" ");

const UnitOfMeasurementView = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { id } = useParams();

  const [unit, setUnit] = useState(null);
  const [loading, setLoading] = useState(false);

  const { unitById, fetchUnitById } = useUnitsOfMeasurement();

  useEffect(() => {
    if (id) {
      setLoading(true);
      fetchUnitById(id).then((fetched) => {
        setUnit(fetched || null);
        setLoading(false);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const data = unit || unitById || null;
  const goBack = () => navigate("/inventory/unit-of-measurement");

  if (loading || !data) {
    return (
      <div className="w-full">
        <BreadCrumb
          paths={[
            { label: "Stock Management", url: "/product" },
            { label: "Unit Of Measurement", url: "/inventory/unit-of-measurement" },
            { label: "Unit Details" },
          ]}
        />
        <div className="bg-white shadow-lg rounded-xl p-4 sm:p-6">
          <div className="flex items-center gap-2 mb-6">
            <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              <IoMdArrowBack size={18} /> Back to Unit List
            </button>
          </div>
          <div className="text-center py-10 text-slate-500">
            {loading ? "Loading unit details..." : "Unit not found."}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <BreadCrumb
        paths={[
          { label: "Stock Management", url: "/product" },
          { label: "Unit Of Measurement", url: "/inventory/unit-of-measurement" },
          { label: "Unit Details" },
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
              <IoMdArrowBack size={18} /> Back to Unit List
            </button>
            <h1
              className="text-xl sm:text-2xl font-bold mt-2"
              style={{ color: theme?.accentColor || "#2D3748" }}
            >
              Unit Details
            </h1>
          </div>
        </div>

        <div className="border border-gray-200 rounded-lg p-4 sm:p-6">
          <h2 className="text-sm font-semibold text-slate-800 mb-4 border-b border-gray-100 pb-2">
            General Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Type</label>
              <p className="text-sm text-slate-700">{data.type || "—"}</p>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Name</label>
              <p className="text-sm text-slate-700">{data.name || "—"}</p>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Symbol</label>
              <p className="text-sm text-slate-700">{data.symbol || "—"}</p>
            </div>
            {data.type === "Simple" && (
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">UQC</label>
                <p className="text-sm text-slate-700">{data.uqc?.value || data.uqc || "—"}</p>
              </div>
            )}
            {data.type === "Simple" && (
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Decimal Places</label>
                <p className="text-sm text-slate-700">{data.decimalPlaces ?? "—"}</p>
              </div>
            )}
            {data.type === "Compound" && (
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">First Unit</label>
                <p className="text-sm text-slate-700">{getSimpleUnitLabel(data.firstUnit) || "—"}</p>
              </div>
            )}
            {data.type === "Compound" && (
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Conversion Factor</label>
                <p className="text-sm text-slate-700">{data.conversionFactor ?? "—"}</p>
              </div>
            )}
            {data.type === "Compound" && (
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Second Unit</label>
                <p className="text-sm text-slate-700">{getSimpleUnitLabel(data.secondUnit) || "—"}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UnitOfMeasurementView;
