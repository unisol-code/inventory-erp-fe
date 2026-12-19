import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { debounce } from "lodash";
import { Eye, Pencil } from "lucide-react";
import BreadCrumb from "../../../../components/common/BreadCrumb";
import Button from "../../../../components/common/Button";
import Table from "../../../../components/common/Table";
import Pagination from "../../../../components/common/Pagination";
import { useUnitsOfMeasurement } from "../../../../hooks/inventory/StockItem/useUnitsOfMeasurement";
import { useTheme } from "../../../../hooks/theme/useTheme";

const UnitsOfMeasurment = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");

  const {
    loading,
    unitsList,
    fetchUnitsList,
  } = useUnitsOfMeasurement();

  const queryRef = useRef({ page: 1, limit: 10, searchTerm: "" });
  queryRef.current = { page, limit, searchTerm };

  const debouncedSearch = useMemo(
    () =>
      debounce((value) => {
        setPage(1);
        fetchUnitsList(1, queryRef.current.limit, value);
      }, 500),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fetch callbacks are recreated on every render
    [],
  );

  useEffect(() => {
    const { limit: initialLimit } = queryRef.current;
    fetchUnitsList(1, initialLimit, "");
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
    fetchUnitsList(nextPage, limit, searchTerm);
  };

  const onItemsPerPageChange = (nextLimit) => {
    setPage(1);
    setLimit(nextLimit);
    fetchUnitsList(1, nextLimit, searchTerm);
  };

  const openAdd = () => navigate("/inventory/unit-of-measurement/add");

  const openEdit = (id) => navigate(`/inventory/unit-of-measurement/edit/${id}`);

  const openView = (id) => navigate(`/inventory/unit-of-measurement/view/${id}`);

  const rows = Array.isArray(unitsList) ? unitsList : unitsList?.data || [];
  const pagination = unitsList?.pagination;

  const columns = useMemo(
    () => [
      {
        field: "type",
        header: "Type",
        sortable: true,
        body: (row) => (
          <span
            className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
              row?.type === "Compound"
                ? "bg-purple-100 text-purple-700"
                : "bg-blue-100 text-blue-700"
            }`}
          >
            {row?.type || "—"}
          </span>
        ),
      },
      {
        field: "name",
        header: "Name",
        sortable: true,
        body: (row) => row?.name || "—",
      },
      {
        field: "symbol",
        header: "Symbol",
        sortable: true,
        body: (row) => row?.symbol || "—",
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
      <BreadCrumb
        paths={[
          { label: "Stock Management", url: "/product" },
          { label: "Unit Of Measurement" },
        ]}
      />

      <div className="bg-white shadow-lg rounded-xl p-4 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center mb-6">
          <h1
            className="text-xl sm:text-2xl font-bold"
            style={{ color: theme?.accentColor || "#2D3748" }}
          >
            Unit Of Measurement
          </h1>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-auto">
              <input
                aria-label="Search unit of measurement"
                className="w-full sm:w-[260px] h-10 border border-gray-300 rounded-full pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                type="text"
                value={searchTerm}
                onChange={handleSearch}
                placeholder="Search..."
              />
              <i className="pi pi-search absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            </div>
            <Button
              label="Add Unit"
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
          emptyMessage="No units found."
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

export default UnitsOfMeasurment;
