import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, Search } from "lucide-react";
import AddNewProductDialog from "../../../../components/Dialog/AddNewProductDialog";
import ProductDetails from "../../../../components/Dialog/ProductDetails";
import Pagination from "../../../../components/common/Pagination";
import Button from "../../../../components/common/Button";
import BreadCrumb from "../../../../components/common/BreadCrumb";
import useProductManagement from "../../../../hooks/inventory/StockItem/useProductManagement";
import { useTheme } from "../../../../hooks/theme/useTheme";
import { debounce } from "lodash";

const StockManagement = () => {
  const { theme } = useTheme();
  const [selectedId, setSelectedId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [viewDetail, setViewDetails] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const navigate = useNavigate();

  const {
    loading,
    fetchAllProducts,
    fetchEmergencyRequiredItem,
    fetchProductDetails,
    fetchTopSellingProducts,
    fetchProductById,
    resetProductById,
    fetchSearchAllProducts,
    allProducts,
    emergencyRequiredItem,
    productDetails,
    topSellingProducts,
    productById,
  } = useProductManagement();

  const debouncedSearch = useMemo(
    () =>
      debounce((value) => {
        if (value) {
          fetchSearchAllProducts({ productName: value });
        } else {
          fetchAllProducts(1, limit);
        }
      }, 500),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- hook callbacks are recreated on every render
    [limit]
  );

  useEffect(() => {
    fetchAllProducts(1, limit);
    fetchEmergencyRequiredItem();
    fetchProductDetails();
    fetchTopSellingProducts();
    return () => {
      debouncedSearch.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = (e) => {
    const { value } = e.target;
    setSearchTerm(value);
    setPage(1);
    debouncedSearch(value);
  };

  const handleViewDetails = async (id) => {
    setSelectedId(id);
    await fetchProductById(id);
    setViewDetails(true);
  };

  const closeViewDetails = () => {
    setViewDetails(false);
    setSelectedId(null);
    resetProductById();
  };

  const onPageChange = (data) => {
    setPage(data);
    fetchAllProducts(data, limit);
  };

  const onItemsPerPageChange = (data) => {
    setPage(1);
    setLimit(data);
    fetchAllProducts(1, data);
  };

  const products = allProducts?.products || [];
  const cardStyle = {
    backgroundColor: theme?.cardBg || "#FFFFFF",
    borderColor: theme?.cardBorder || "#E5EAF0",
  };

  return (
    <div className="w-full flex flex-col gap-3">
      <BreadCrumb paths={[{ label: "Stock Management" }]} />

      <div
        className="rounded-2xl border shadow-sm p-4 sm:px-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        style={cardStyle}
      >
        <h1 className="font-bold text-xl sm:text-2xl" style={{ color: theme?.pageTitle || "#17365D" }}>
          Stock Management
        </h1>
         <Button
          label="Unit Of Measurement"
          icon="pi pi-plus"
          variant="primary"
        onClick={() => navigate("/inventory/unit-of-measurement")}
        />
        <Button
          label="Add Stock Item"
          icon="pi pi-plus"
          variant="primary"
          onClick={() => setIsAddDialogOpen(true)}
        />
        {isAddDialogOpen && <AddNewProductDialog onClose={() => setIsAddDialogOpen(false)} />}
      </div>

      <div className="rounded-2xl border shadow-sm p-4 space-y-4" style={cardStyle}>
        {/* Summary cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div
            className="flex flex-col gap-2 rounded-xl border p-4"
            style={{ borderColor: theme?.cardBorder || "#E5EAF0" }}
          >
            <h2 className="font-semibold text-sm" style={{ color: theme?.headingColor || "#17365D" }}>
              Stock Details
            </h2>
            <div className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between items-center gap-2">
                <span className="text-red-600">Out of Stock Item</span>
                <span className="font-semibold">{productDetails?.outOfStock ?? "—"}</span>
              </div>
              <div className="flex justify-between items-center gap-2">
                <span>Total Item Group</span>
                <span className="font-semibold">{productDetails?.totalItemGroups ?? "—"}</span>
              </div>
              <div className="flex justify-between items-center gap-2">
                <span>Total Item</span>
                <span className="font-semibold">{productDetails?.totalItems ?? "—"}</span>
              </div>
            </div>
          </div>

          <div
            className="flex flex-col gap-2 rounded-xl border p-4"
            style={{ borderColor: theme?.cardBorder || "#E5EAF0" }}
          >
            <h2 className="font-semibold text-sm" style={{ color: theme?.headingColor || "#17365D" }}>
              Top Selling Item
            </h2>
            <div className="flex flex-col gap-2 max-h-40 overflow-y-auto text-sm">
              {topSellingProducts?.products?.length ? (
                topSellingProducts.products.map((product, index) => (
                  <div key={index} className="flex items-center gap-3">
                    {product?.productImage && (
                      <img
                        src={product.productImage}
                        alt=""
                        className="h-8 w-8 rounded object-cover"
                      />
                    )}
                    <span>{product?.productName}</span>
                  </div>
                ))
              ) : (
                <p className="text-slate-500">No data available.</p>
              )}
            </div>
          </div>

          <div
            className="flex flex-col gap-2 rounded-xl border p-4"
            style={{ borderColor: theme?.cardBorder || "#E5EAF0" }}
          >
            <h2 className="font-semibold text-sm" style={{ color: theme?.headingColor || "#17365D" }}>
              Emergency Required Item
            </h2>
            <div className="flex flex-col gap-2 max-h-40 overflow-y-auto text-sm">
              {emergencyRequiredItem?.products?.length ? (
                emergencyRequiredItem.products.map((item, index) => (
                  <div key={index} className="flex w-full justify-between items-center gap-2">
                    <span className="flex gap-2 items-center min-w-0">
                      {item?.image && (
                        <img src={item.image} alt="" className="h-8 w-8 rounded object-cover" />
                      )}
                      <span className="truncate text-slate-600 font-medium">
                        {item?.productName}
                      </span>
                    </span>
                    {item?.quantity === 0 ? (
                      <span className="text-red-600 font-semibold whitespace-nowrap">
                        out of stock
                      </span>
                    ) : (
                      <span className="text-amber-600 font-semibold whitespace-nowrap">
                        {item?.quantity} left
                      </span>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-slate-500">No data available.</p>
              )}
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="relative w-full sm:max-w-md">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            size={18}
            aria-hidden="true"
          />
          <label htmlFor="product-search" className="sr-only">
            Quick search products
          </label>
          <input
            id="product-search"
            type="text"
            placeholder="Quick Search"
            className="border w-full h-10 rounded-full pl-10 pr-4 text-sm focus:outline-none focus:ring-2"
            style={{
              borderColor: theme?.inputBorder || "#CBD5E1",
              backgroundColor: theme?.inputBg || "#FFFFFF",
              color: theme?.inputText || "#334155",
              "--tw-ring-color": theme?.focusRing || "#4FA8E533",
            }}
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>

        {/* Table */}
        <div className="border-t border-slate-200 pt-2">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="text-left text-slate-500">
                  <th className="px-4 py-3 font-medium">Product Name</th>
                  <th className="px-4 py-3 font-medium text-center">Code</th>
                  <th className="px-4 py-3 font-medium text-center">Item Group</th>
                  <th className="px-4 py-3 font-medium text-center">Last Purchase</th>
                  <th className="px-4 py-3 font-medium text-center">Quantity Unit</th>
                  <th className="px-4 py-3 font-medium text-center">Price</th>
                  <th className="px-4 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {loading && products.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-500">
                      Loading products...
                    </td>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-500">
                      {searchTerm ? "No products match your search." : "No products found."}
                    </td>
                  </tr>
                ) : (
                  products.map((product) => (
                    <tr key={product?._id} className="border-t border-slate-100 hover:bg-slate-50">
                      <td className="px-4 py-3">{product?.productName || "—"}</td>
                      <td className="px-4 py-3 text-center">{product?.srNo || "—"}</td>
                      <td className="px-4 py-3 text-center">{product?.productType || "—"}</td>
                      <td className="px-4 py-3 text-center">{product?.lastPurchase || "—"}</td>
                      <td className="px-4 py-3 text-center">{product?.quantity ?? "—"}</td>
                      <td className="px-4 py-3 text-center">{product?.companyPrice ?? "—"}</td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          label="View Details"
                          icon={<Eye size={14} />}
                          variant="primary"
                          className="!py-1.5 !px-3 !text-sm whitespace-nowrap"
                          onClick={() => handleViewDetails(product?._id)}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {selectedId && viewDetail && productById && (
            <ProductDetails
              data={productById}
              openViewDetails={viewDetail}
              closeViewDetails={closeViewDetails}
            />
          )}

          <div className="mt-4">
            <Pagination
              currentPage={allProducts?.pagination?.currentPage || page}
              totalPages={allProducts?.pagination?.totalPages || 1}
              totalItems={allProducts?.pagination?.totalItems || products.length}
              itemsPerPage={limit}
              showRowPerPage
              onPageChange={onPageChange}
              onItemsPerPageChange={onItemsPerPageChange}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockManagement;
