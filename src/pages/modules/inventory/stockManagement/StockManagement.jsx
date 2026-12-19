import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { debounce } from "lodash";
import BreadCrumb from "../../../../components/common/BreadCrumb";
import Button from "../../../../components/common/Button";
import Table from "../../../../components/common/Table";
import Pagination from "../../../../components/common/Pagination";
import useStockManagment from "../../../../hooks/inventory/StockItem/useStockManagment";
import { useTheme } from "../../../../hooks/theme/useTheme";
import { Eye, Pencil } from "lucide-react";

const StockManagement = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");

  const {
    loading,
    stockItemsList,
    fetchStockItems,
  } = useStockManagment();

  const queryRef = useRef({ page: 1, limit: 10, searchTerm: "" });
  queryRef.current = { page, limit, searchTerm };

  const debouncedSearch = useMemo(
    () =>
      debounce((value) => {
        setPage(1);
        fetchStockItems(1, queryRef.current.limit, value);
      }, 500),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fetch callbacks are recreated on every render
    [],
  );

  useEffect(() => {
    const { limit: initialLimit } = queryRef.current;
    fetchStockItems(1, initialLimit, "");
    return () => debouncedSearch.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fetch callbacks are recreated on every render
  }, []);

  const handleSearch = (event) => {
    const value = event.target.value;
    setSearchTerm(value);
    debouncedSearch(value);
  };

  const onPageChange = (nextPage) => {
    setPage(nextPage);
    fetchStockItems(nextPage, limit, searchTerm);
  };

  const onItemsPerPageChange = (nextLimit) => {
    setPage(1);
    setLimit(nextLimit);
    fetchStockItems(1, nextLimit, searchTerm);
  };

  const openAdd = () => navigate("/product/add");

  const openEdit = (id) => navigate(`/product/edit/${id}`);

  const openView = (id) => navigate(`/product/view/${id}`);

  const rows = Array.isArray(stockItemsList)
    ? stockItemsList
    : stockItemsList?.data || [];
  const pagination = stockItemsList?.pagination;

  const columns = useMemo(
    () => [
      {
        field: "productName",
        header: "Product Name",
        sortable: true,
        body: (row) => (
          <div className="flex flex-col">
            <span className="font-medium">{row?.productName || "—"}</span>
            {row?.alias ? (
              <span className="text-xs text-slate-500">{row.alias}</span>
            ) : null}
          </div>
        ),
      },
      {
        field: "skuCode",
        header: "SKU Code",
        sortable: true,
        body: (row) => row?.skuCode || "—",
      },
      {
        field: "stockGroup",
        header: "Stock Group",
        body: (row) => row?.stockGroup?.name || "—",
      },
      {
        field: "units",
        header: "Unit",
        body: (row) =>
          row?.units?.symbol ||
          row?.units?.formalName ||
          row?.units?.name ||
          "—",
      },
      {
        field: "quantity",
        header: "Quantity",
        sortable: true,
        body: (row) => row?.quantity ?? "—",
      },
      {
        field: "companyPrice",
        header: "Company Price",
        sortable: true,
        body: (row) =>
          row?.companyPrice !== undefined && row?.companyPrice !== null
            ? `₹ ${Number(row.companyPrice).toLocaleString("en-IN")}`
            : "—",
      },
      {
        field: "isActive",
        header: "Status",
        body: (row) => (
          <span
            className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
              row?.isActive === false
                ? "bg-red-100 text-red-700"
                : "bg-green-100 text-green-700"
            }`}
          >
            {row?.isActive === false ? "Inactive" : "Active"}
          </span>
        ),
      },
      {
        field: "action",
        header: "Action",
        body: (row) => (
          <div className="flex justify-center gap-2">
            <Button
              label="View"
              icon={<Eye size={14} />}
              variant="primary"
              className="!py-1.5 !px-3 !text-sm whitespace-nowrap"
              onClick={() => openView(row._id)}
            />
            <Button
              label="Edit"
              icon={<Pencil size={14} />}
              variant="secondary"
              className="!py-1.5 !px-3 !text-sm whitespace-nowrap"
              onClick={() => openEdit(row._id)}
            />
          </div>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps -- handlers only use stable state setters and hook callbacks
    [],
  );

  return (
    <div className="w-full">
      <BreadCrumb paths={[{ label: "Stock Management" }]} />

      <div className="bg-white shadow-lg rounded-xl p-4 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center mb-6">
          <h1
            className="text-xl sm:text-2xl font-bold"
            style={{ color: theme?.accentColor || "#2D3748" }}
          >
            Stock Management
          </h1>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-auto">
              <input
                aria-label="Search stock item"
                className="w-full sm:w-[260px] h-10 border border-gray-300 rounded-full pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                type="text"
                value={searchTerm}
                onChange={handleSearch}
                placeholder="Search by product name..."
              />
              <i className="pi pi-search absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            </div>
            <Button
              label="Unit Of Measurement"
              icon="pi pi-arrow-right"
              variant="secondary"
              onClick={() => navigate("/inventory/unit-of-measurement")}
            />
            <Button
              label="Add Stock Item"
              icon="pi pi-plus"
              variant="primary"
              onClick={openAdd}
            />
          </div>
        </div>

        <Table
          data={rows}
          columns={columns}
          loading={loading}
          emptyMessage={
            searchTerm ? "No products match your search." : "No products found."
          }
        />

        <Pagination
          currentPage={pagination?.page || page}
          totalPages={pagination?.totalPages || 1}
          totalItems={pagination?.total ?? rows.length}
          itemsPerPage={limit}
          showRowPerPage
          onPageChange={onPageChange}
          onItemsPerPageChange={onItemsPerPageChange}
        />
      </div>
    </div>
  );
};

export default StockManagement;
