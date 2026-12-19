import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { IoMdArrowBack } from "react-icons/io";
import BreadCrumb from "../../../../components/common/BreadCrumb";
import Button from "../../../../components/common/Button";
import useStockManagment from "../../../../hooks/inventory/StockItem/useStockManagment";
import { useTheme } from "../../../../hooks/theme/useTheme";

const toDateInput = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
};

const StockItemView = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { id } = useParams();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(false);

  const { stockItemById, fetchStockItemById } = useStockManagment();

  useEffect(() => {
    if (id) {
      setLoading(true);
      fetchStockItemById(id).then((fetched) => {
        setItem(fetched || null);
        setLoading(false);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const data = item || stockItemById || null;
  const goBack = () => navigate("/product");

  if (loading || !data) {
    return (
      <div className="w-full">
        <BreadCrumb paths={[
          { label: "Stock Management", path: "/product" },
          { label: "Stock Item Details" },
        ]} />
        <div className="bg-white shadow-lg rounded-xl p-4 sm:p-6">
          <div className="flex items-center gap-2 mb-6">
            <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              <IoMdArrowBack size={18} /> Back to Stock List
            </button>
          </div>
          <div className="text-center py-10 text-slate-500">
            {loading ? "Loading stock item details..." : "Stock item not found."}
          </div>
        </div>
      </div>
    );
  }

  const sc = data.serviceContract || {};

  const field = (label, value) => (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</label>
      <p className="text-sm text-slate-700">{value === null || value === undefined || value === "" ? "—" : value}</p>
    </div>
  );

  return (
    <div className="w-full">
      <BreadCrumb paths={[
        { label: "Stock Management", path: "/product" },
        { label: "Stock Item Details" },
      ]} />

      <div className="bg-white shadow-lg rounded-xl p-4 sm:p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              <IoMdArrowBack size={18} /> Back to Stock List
            </button>
            <h1
              className="text-xl sm:text-2xl font-bold mt-2"
              style={{ color: theme?.accentColor || "#2D3748" }}
            >
              Stock Item Details
            </h1>
          </div>
          <div className="flex gap-2">
            <Button
              label="Edit"
              icon={<i className="pi pi-pencil" />}
              variant="secondary"
              onClick={() => navigate(`/product/edit/${data._id}`)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="col-span-1 sm:col-span-2">
            <div className="border border-gray-200 rounded-lg p-4 sm:p-6">
              <h2 className="text-sm font-semibold text-slate-800 mb-4 border-b border-gray-100 pb-2">
                General Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {field("Product Name", data.productName)}
                {field("Alias", data.alias)}
                {field("SKU Code", data.skuCode)}
                {field("HSN Code", data.hsnCode)}
                {field("Stock Group", data.stockGroup?.name || "—")}
                {field("Unit", data.units?.symbol || data.units?.name || "—")}
                {field("Product Company", data.productCompanyName || "—")}
                {field("Warehouse", data.warehouseName || "—")}
                {field("Model", data.model || "—")}
                {field("Quantity", data.quantity ?? "—")}
                {field(
                  "Company Price",
                  data.companyPrice !== undefined && data.companyPrice !== null
                    ? `₹ ${Number(data.companyPrice).toLocaleString("en-IN")}`
                    : "—",
                )}
                {field("Total Amount", data.totalAmount ?? "—")}
              </div>
            </div>
          </div>

          <div className="col-span-1 sm:col-span-2 lg:col-span-1">
            <div className="border border-gray-200 rounded-lg p-4 sm:p-6">
              <h2 className="text-sm font-semibold text-slate-800 mb-4 border-b border-gray-100 pb-2">
                Options
              </h2>
              <div className="space-y-3 text-sm">
                {[
                  ["Has Expiry", data.hasExpiry],
                  ["Maintain In Batches", data.maintainInBatches],
                  ["Track Date of Manufacturing", data.trackDateOfManufacturing],
                  ["Use Expiry Dates", data.useExpiryDates],
                  ["Enable Cost Tracking", data.enableCostTracking],
                  ["Active", data.isActive !== false],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between">
                    <span className="text-slate-600">{label}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-semibold ${
                        value
                          ? "bg-green-100 text-green-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {value ? "Yes" : "No"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {data.productDescription && (
            <div className="col-span-full">
              <div className="border border-gray-200 rounded-lg p-4 sm:p-6">
                <h2 className="text-sm font-semibold text-slate-800 mb-2 border-b border-gray-100 pb-2">
                  Product Description
                </h2>
                <p className="text-slate-700 whitespace-pre-wrap">{data.productDescription}</p>
              </div>
            </div>
          )}

          {data.technicalSpecifications && (
            <div className="col-span-full">
              <div className="border border-gray-200 rounded-lg p-4 sm:p-6">
                <h2 className="text-sm font-semibold text-slate-800 mb-2 border-b border-gray-100 pb-2">
                  Technical Specifications
                </h2>
                <p className="text-slate-700 whitespace-pre-wrap">{data.technicalSpecifications}</p>
              </div>
            </div>
          )}
        </div>

        {data.batchAllocations && data.batchAllocations.length > 0 && (
          <div className="mt-6">
            <div className="border border-gray-200 rounded-lg">
              <div className="bg-gray-50 px-4 sm:px-6 py-2 border-b border-gray-200">
                <h2 className="text-sm font-semibold text-slate-800">
                  Batch Allocations ({data.batchAllocations.length})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-slate-600">Batch</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-slate-600">Mfg Date</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-slate-600">Expiry Date</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-slate-600">Quantity</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-slate-600">Rate</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-slate-600">Per</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-slate-600">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {data.batchAllocations.map((row, index) => (
                      <tr key={index} className="text-left">
                        <td className="px-3 py-2 text-slate-700">{row.batch || "—"}</td>
                        <td className="px-3 py-2 text-slate-700">{toDateInput(row.mfgDate) || "—"}</td>
                        <td className="px-3 py-2 text-slate-700">{toDateInput(row.expiryDate) || "—"}</td>
                        <td className="px-3 py-2 text-slate-700">{row.quantity ?? "—"}</td>
                        <td className="px-3 py-2 text-slate-700">{row.rate ?? "—"}</td>
                        <td className="px-3 py-2 text-slate-700">{row.per || "—"}</td>
                        <td className="px-3 py-2 text-slate-700">{row.amount ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {(sc.contractType && sc.contractType !== "None") || sc.value || sc.sellerVendorText || sc.sellerContactNo ? (
          <div className="mt-6">
            <div className="border border-gray-200 rounded-lg p-4 sm:p-6">
              <h2 className="text-sm font-semibold text-slate-800 mb-4 border-b border-gray-100 pb-2">
                Service Contract
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {field("Contract Type", sc.contractType || "—")}
                {field("Contract Value", sc.value !== undefined && sc.value !== null ? `₹ ${Number(sc.value).toLocaleString("en-IN")}` : "—")}
                {field("Start Date", toDateInput(sc.startDate))}
                {field("End Date", toDateInput(sc.endDate))}
                {field("Seller Vendor", sc.sellerVendorText || "—")}
                {field("Contact No", sc.sellerContactNo || "—")}
              </div>
            </div>
          </div>
        ) : null}

        <div className="mt-6 flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</span>
          <span
            className={`px-2.5 py-0.5 rounded text-xs font-semibold ${
              data.isActive === false
                ? "bg-red-100 text-red-700"
                : "bg-green-100 text-green-700"
            }`}
          >
            {data.isActive === false ? "Inactive" : "Active"}
          </span>
        </div>
      </div>
    </div>
  );
};

export default StockItemView;
