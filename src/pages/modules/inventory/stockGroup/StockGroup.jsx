import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { debounce } from "lodash";
import { Eye, Pencil } from "lucide-react";
import BreadCrumb from "../../../../components/common/BreadCrumb";
import Button from "../../../../components/common/Button";
import Table from "../../../../components/common/Table";
import Pagination from "../../../../components/common/Pagination";
import { useStockGroup } from "../../../../hooks/inventory/StockGroup/useStockGroup";
import { useTheme } from "../../../../hooks/theme/useTheme";

const StockGroup = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");

  const {
    loading,
    stockGroupList,
    fetchStockGroupList,
  } = useStockGroup();

  const queryRef = useRef({ page: 1, limit: 10, searchTerm: "" });
  queryRef.current = { page, limit, searchTerm };

  const debouncedSearch = useMemo(
    () =>
      debounce((value) => {
        setPage(1);
        fetchStockGroupList(1, queryRef.current.limit, value);
      }, 500),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- hook callbacks are recreated on every render
    [limit]
  );

  useEffect(() => {
    fetchStockGroupList(1, limit, "");
    return () => debouncedSearch.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fetch callbacks are recreated on every render
  }, []);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    debouncedSearch(value);
  };

  const onPageChange = (data) => {
    setPage(data);
    fetchStockGroupList(data, limit, searchTerm);
  };

  const onItemsPerPageChange = (data) => {
    setPage(1);
    setLimit(data);
    fetchStockGroupList(1, data, searchTerm);
  };

  const openAdd = () => navigate("/inventory/stock-group/add");

  const openEdit = (id) => navigate(`/inventory/stock-group/edit/${id}`);

  const openView = (id) => navigate(`/inventory/stock-group/view/${id}`);

  const rows = Array.isArray(stockGroupList)
    ? stockGroupList
    : stockGroupList?.data || [];

  const pagination = stockGroupList?.pagination;

  const columns = [
    { field: "name", header: "Name", sortable: true },
    { field: "alias", header: "Alias", sortable: true },
    {
      field: "underGroup",
      header: "Under Group",
      body: (row) =>
        row?.underGroup?.name ||
        row?.underGroupName ||
        (typeof row?.underGroup === "string" ? row.underGroup : "—"),
    },
    {
      field: "shouldQuantitiesBeAdded",
      header: "Qty Added",
      body: (row) => (row?.shouldQuantitiesBeAdded ? "Yes" : "No"),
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
  ];

  return (
    <div className="w-full">
      <BreadCrumb
        paths={[
          { label: "Dashboard", url: "/inventory-dashboard" },
          { label: "Stock Group" },
        ]}
      />

      <div className="bg-white shadow-lg rounded-xl p-4 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center mb-6">
          <h1
            className="text-xl sm:text-2xl font-bold"
            style={{ color: theme?.accentColor || "#2D3748" }}
          >
            Stock Group
          </h1>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-auto">
              <input
                aria-label="Search stock group"
                className="w-full sm:w-[260px] h-10 border border-gray-300 rounded-full pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                type="text"
                value={searchTerm}
                onChange={handleSearch}
                placeholder="Search..."
              />
              <i className="pi pi-search absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            </div>
            <Button
              label="Add Stock Group"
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
          emptyMessage="No stock groups found."
        />

        <Pagination
          currentPage={pagination?.currentPage || page}
          totalPages={pagination?.totalPages || 1}
          totalItems={pagination?.totalItems || rows.length}
          itemsPerPage={limit}
          showRowPerPage
          onPageChange={onPageChange}
          onItemsPerPageChange={onItemsPerPageChange}
        />
      </div>
    </div>
  );
};

export default StockGroup;
