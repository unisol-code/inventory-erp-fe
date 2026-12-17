import { useEffect, useState } from "react";
import { GrCompliance } from "react-icons/gr";
import { HiOutlineInbox } from "react-icons/hi2";
import { BiSolidLike } from "react-icons/bi";
import { CiSearch } from "react-icons/ci";
import { IoMdEye, IoMdClose } from "react-icons/io";
import { MdOutlineShoppingCart } from "react-icons/md";
import { TfiExport } from "react-icons/tfi";
import { toast } from "react-toastify";
import Chart from "./Chart";
import useReplenishment from "../../../hooks/replenishment/useReplenishment";
import useWarehouseManagement from "../../../hooks/warehouseManagement/useWarehouseManagement";
import BreadCrumb from "../../../components/common/BreadCrumb";
import Button from "../../../components/common/Button";
import { useTheme } from "../../../hooks/theme/useTheme";

const exportToCsv = (rows) => {
  if (!rows?.length) {
    toast.info("Nothing to export.");
    return;
  }
  const headers = ["Product Name", "Code", "Item Sold", "Unit Price", "In Stock", "Total Value", "Status"];
  const keys = ["productName", "code", "itemSold", "unitPrice", "inStock", "totalValue", "Status"];
  const csv = [
    headers.join(","),
    ...rows.map((row) =>
      keys
        .map((key) => `"${String(row?.[key] ?? "").replace(/"/g, '""')}"`)
        .join(",")
    ),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "top-selling-products.csv";
  link.click();
  URL.revokeObjectURL(url);
};

const Replenishment = () => {
  const { theme } = useTheme();
  const [showModal, setShowModal] = useState(false);
  const [warehouseType, setWarehouseType] = useState("");
  const [productDetails, setProductDetails] = useState(null);
  const [formValues, setFormValues] = useState({
    productId: "",
    product: "",
    quantity: "",
    amount: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const {
    loading,
    fetchTopSellingProducts,
    topSellingProducts,
    createReplenishment,
    fetchReplenishmentProductById,
    setSearchTerm,
    searchTerm,
  } = useReplenishment();
  const { fetchAllWareHouses, allWareHouse } = useWarehouseManagement();

  useEffect(() => {
    fetchAllWareHouses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchTopSellingProducts();
  }, [fetchTopSellingProducts]);

  const products = topSellingProducts?.products || [];

  const handleViewDetails = async (id) => {
    const res = await fetchReplenishmentProductById(id);
    if (res) {
      setProductDetails(res?.product || res?.data?.product || res);
    }
  };

  const validate = () => {
    const next = {};
    if (!formValues.productId.trim()) next.productId = "Product ID is required";
    if (!formValues.product.trim()) next.product = "Product name is required";
    if (!formValues.quantity || Number(formValues.quantity) <= 0)
      next.quantity = "Enter a quantity greater than 0";
    if (!formValues.amount || Number(formValues.amount) <= 0)
      next.amount = "Enter an amount greater than 0";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    const res = await createReplenishment(formValues);
    setSubmitting(false);
    if (res) {
      setShowModal(false);
      setFormValues({ productId: "", product: "", quantity: "", amount: "" });
      setErrors({});
      fetchTopSellingProducts();
    }
  };

  const inputClass =
    "w-full h-10 px-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#56AAC5]/40 focus:border-[#56AAC5]";

  const cardClass = "rounded-xl border shadow-sm p-4";
  const cardStyle = {
    backgroundColor: theme?.cardBg || "#FFFFFF",
    borderColor: theme?.cardBorder || "#E5EAF0",
  };

  return (
    <div className="space-y-4">
      <BreadCrumb paths={[{ label: "Replenishment" }]} />

      <div
        className="rounded-2xl border shadow-sm p-4 sm:px-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        style={cardStyle}
      >
        <h1 className="text-xl sm:text-2xl font-bold" style={{ color: theme?.pageTitle || "#17365D" }}>
          Replenishment
        </h1>
        <div className="flex items-center gap-2">
          <label htmlFor="warehouse-select" className="text-sm font-semibold text-slate-700">
            Warehouse:
          </label>
          <select
            id="warehouse-select"
            value={warehouseType}
            onChange={(e) => setWarehouseType(e.target.value)}
            className="min-w-[140px] h-9 px-3 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#56AAC5]/40"
          >
            <option value="">All</option>
            {allWareHouse?.wareHouses?.map((warehouse, index) => (
              <option
                key={warehouse._id || index}
                value={warehouse.warehouseName || warehouse}
              >
                {warehouse.warehouseName || warehouse}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-10 gap-3">
        {/* Left: product summary */}
        <div className="lg:col-span-3 rounded-2xl border shadow-sm p-4 space-y-4" style={cardStyle}>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between gap-2">
              <span className="font-semibold text-slate-600">Product:</span>
              <span className="font-semibold text-right">{productDetails?.productName || "—"}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="font-semibold text-slate-600">Product ID:</span>
              <span className="font-semibold text-right">{productDetails?.code || "—"}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="font-semibold text-slate-600">Warehouse:</span>
              <span className="font-semibold text-right text-amber-600">
                {warehouseType || "All"}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="font-semibold text-slate-600">Status:</span>
              <span className="font-semibold text-right text-amber-600">
                {productDetails?.status || "—"}
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-500 border-t pt-3">
            Select a product from the table to view its details.
          </p>

          <div className="rounded-xl shadow-sm border border-slate-200 p-4">
            {productDetails?.inStock > 0 ? (
              <>
                <p className="text-amber-600 font-semibold text-sm">In Stock</p>
                <div className="flex items-center justify-between mt-3">
                  <GrCompliance className="text-green-600" size={48} aria-hidden="true" />
                  <span className="text-2xl font-bold">{productDetails?.inStock}</span>
                </div>
              </>
            ) : (
              <>
                <p className="text-red-600 font-semibold text-sm">Out of Stock</p>
                <div className="flex items-center justify-between mt-3">
                  <HiOutlineInbox className="text-amber-700" size={48} aria-hidden="true" />
                  <span className="text-2xl font-bold">0</span>
                </div>
              </>
            )}
          </div>

          <div className="rounded-xl shadow-sm border border-slate-200 p-4">
            <p className="text-amber-600 font-semibold text-sm">
              Required to fulfill the stock
            </p>
            <div className="flex items-center justify-between mt-3">
              <BiSolidLike className="text-blue-600" size={48} aria-hidden="true" />
              <span className="text-2xl font-bold">
                {productDetails?.requiredStock ?? productDetails?.required ?? "—"}
              </span>
            </div>
          </div>
        </div>

        {/* Right: table + chart */}
        <div className="lg:col-span-7 flex flex-col gap-3 min-w-0">
          <div className={cardClass} style={cardStyle}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-3">
              <p className="font-semibold" style={{ color: theme?.headingColor || "#17365D" }}>
                Top Selling Products
              </p>
              <div className="flex items-center gap-2">
                <div className="relative flex-1 sm:w-64">
                  <CiSearch
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-lg"
                    aria-hidden="true"
                  />
                  <label htmlFor="product-search" className="sr-only">
                    Search products
                  </label>
                  <input
                    id="product-search"
                    className="w-full h-9 pl-9 pr-3 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#56AAC5]/40"
                    type="search"
                    placeholder="Search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Button
                  label="Export"
                  icon={<TfiExport />}
                  variant="primary"
                  className="!py-1.5 !px-3 !text-xs whitespace-nowrap"
                  onClick={() => exportToCsv(products)}
                />
              </div>
            </div>

            <div className="overflow-x-auto max-h-72 overflow-y-auto">
              <table className="w-full min-w-[680px] text-sm">
                <thead className="sticky top-0 bg-slate-50">
                  <tr className="text-left text-slate-500">
                    <th className="px-3 py-2 font-medium">Product Name</th>
                    <th className="px-3 py-2 font-medium">Code</th>
                    <th className="px-3 py-2 font-medium">Item Sold</th>
                    <th className="px-3 py-2 font-medium">Unit Price</th>
                    <th className="px-3 py-2 font-medium">In Stock</th>
                    <th className="px-3 py-2 font-medium">Total Value</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {loading && products.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-500">
                        Loading products...
                      </td>
                    </tr>
                  ) : products.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-500">
                        {searchTerm ? "No products match your search." : "No products found."}
                      </td>
                    </tr>
                  ) : (
                    products.map((record) => (
                      <tr key={record._id} className="border-t border-slate-100 hover:bg-slate-50">
                        <td className="px-3 py-2">{record.productName || "—"}</td>
                        <td className="px-3 py-2">{record.code || "—"}</td>
                        <td className="px-3 py-2">{record.itemSold ?? "—"}</td>
                        <td className="px-3 py-2">{record.unitPrice ?? "—"}</td>
                        <td className="px-3 py-2">{record.inStock ?? "—"}</td>
                        <td className="px-3 py-2">{record.totalValue ?? "—"}</td>
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-2">
                            <span>{record.Status || "—"}</span>
                            <button
                              type="button"
                              aria-label="View product details"
                              onClick={() => handleViewDetails(record._id)}
                              className="text-blue-600 hover:text-blue-800 p-1 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                            >
                              <IoMdEye size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className={cardClass} style={cardStyle}>
            <div className="flex items-center justify-between gap-2 mb-3">
              <p className="font-semibold" style={{ color: theme?.headingColor || "#17365D" }}>
                Replenishment Forecast
              </p>
              <Button
                label="Create"
                icon={<MdOutlineShoppingCart size={16} />}
                variant="primary"
                className="!py-1.5 !px-3 !text-xs whitespace-nowrap"
                onClick={() => setShowModal(true)}
              />
            </div>
            <Chart />
          </div>
        </div>
      </div>

      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3"
          role="dialog"
          aria-modal="true"
          aria-labelledby="replenishment-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowModal(false);
          }}
        >
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b bg-gradient-to-r from-[#E8F6FB] to-white">
              <h2 id="replenishment-dialog-title" className="text-lg font-semibold text-slate-900">
                Creating New Replenishment
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Close dialog"
                className="p-1 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <IoMdClose size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4" noValidate>
              <div>
                <label htmlFor="rep-productId" className="block text-sm font-semibold text-slate-700 mb-1">
                  Product ID
                </label>
                <input
                  id="rep-productId"
                  name="productId"
                  type="text"
                  className={inputClass}
                  value={formValues.productId}
                  onChange={(e) => setFormValues({ ...formValues, productId: e.target.value })}
                />
                {errors.productId && <p className="text-red-600 text-xs mt-1">{errors.productId}</p>}
              </div>
              <div>
                <label htmlFor="rep-product" className="block text-sm font-semibold text-slate-700 mb-1">
                  Product
                </label>
                <input
                  id="rep-product"
                  name="product"
                  type="text"
                  className={inputClass}
                  value={formValues.product}
                  onChange={(e) => setFormValues({ ...formValues, product: e.target.value })}
                />
                {errors.product && <p className="text-red-600 text-xs mt-1">{errors.product}</p>}
              </div>
              <div>
                <label htmlFor="rep-quantity" className="block text-sm font-semibold text-slate-700 mb-1">
                  Quantity
                </label>
                <input
                  id="rep-quantity"
                  name="quantity"
                  type="number"
                  min="1"
                  className={inputClass}
                  value={formValues.quantity}
                  onChange={(e) => setFormValues({ ...formValues, quantity: e.target.value })}
                />
                {errors.quantity && <p className="text-red-600 text-xs mt-1">{errors.quantity}</p>}
              </div>
              <div>
                <label htmlFor="rep-amount" className="block text-sm font-semibold text-slate-700 mb-1">
                  Amount
                </label>
                <input
                  id="rep-amount"
                  name="amount"
                  type="number"
                  min="1"
                  className={inputClass}
                  value={formValues.amount}
                  onChange={(e) => setFormValues({ ...formValues, amount: e.target.value })}
                />
                {errors.amount && <p className="text-red-600 text-xs mt-1">{errors.amount}</p>}
              </div>
              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2 rounded-lg border border-slate-300 font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 rounded-lg bg-[#3D9DB8] font-semibold text-white hover:bg-[#328FA9] disabled:opacity-60"
                >
                  {submitting ? "Saving..." : "Proceed"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Replenishment;
