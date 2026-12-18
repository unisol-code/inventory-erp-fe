import { useEffect, useMemo, useState } from "react";
import { Eye, Pencil } from "lucide-react";
import { debounce } from "lodash";
import * as Yup from "yup";
import { useFormik } from "formik";
import BreadCrumb from "../../../../components/common/BreadCrumb";
import Button from "../../../../components/common/Button";
import Table from "../../../../components/common/Table";
import Pagination from "../../../../components/common/Pagination";
import { useStockGroup } from "../../../../hooks/inventory/StockGroup/useStockGroup";
import { useTheme } from "../../../../hooks/theme/useTheme";

const validationSchema = Yup.object().shape({
  name: Yup.string().trim().required("Name is required"),
  alias: Yup.string().trim(),
  underGroup: Yup.string().required("Under Group is required"),
});

const getOptionId = (item) => item?._id || item?.id || item?.value || item;

const getOptionLabel = (item) =>
  item?.name || item?.label || item?.groupName || item;

const initialValues = {
  name: "",
  alias: "",
  underGroup: "",
  shouldQuantitiesBeAdded: true,
};

export const StockGroup = () => {
  const { theme } = useTheme();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState("create");

  const {
    loading,
    stockGroupList,
    stockGroupDetails,
    stockGroupDropdown,
    fetchStockGroupList,
    fetchStockGroupById,
    createStockGroup,
    updateStockGroup,
    fetchStockGroupDropdown,
    resetStockGroup,
  } = useStockGroup();

  const debouncedSearch = useMemo(
    () =>
      debounce((value) => {
        setPage(1);
        fetchStockGroupList(1, limit, value);
      }, 500),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- hook callbacks are recreated on every render
    [limit]
  );

  useEffect(() => {
    fetchStockGroupList(1, limit, "");
    fetchStockGroupDropdown();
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

  const toFormValues = (detail) => ({
    name: detail?.name || "",
    alias: detail?.alias || "",
    underGroup: detail?.underGroup?._id || "",
    shouldQuantitiesBeAdded: detail?.shouldQuantitiesBeAdded ?? true,
  });

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: formMode === "edit" ? toFormValues(stockGroupDetails) : initialValues,
    validationSchema,
    onSubmit: async (values) => {
      const payload = {
        name: values.name.trim(),
        alias: values.alias.trim(),
        underGroup: values.underGroup,
        shouldQuantitiesBeAdded: values.shouldQuantitiesBeAdded,
      };

      const refresh = () => fetchStockGroupList(page, limit, searchTerm);

      try {
        if (formMode === "edit") {
          await updateStockGroup(editingId, payload, refresh);
        } else {
          await createStockGroup(payload, refresh);
        }
        handleClose();
      } catch {
        // Error/toast is handled inside the hook
      }
    },
  });

  const handleView = async (id) => {
    setEditingId(null);
    await fetchStockGroupById(id);
    setFormOpen(true);
    setFormMode("view");
  };

  const handleEdit = async (id) => {
    setFormMode("edit");
    await fetchStockGroupById(id);
    setEditingId(id);
    setFormOpen(true);
    fetchStockGroupDropdown();
  };

  const handleAdd = () => {
    resetStockGroup();
    setEditingId(null);
    setFormMode("create");
    setFormOpen(true);
  };

  const handleClose = () => {
    setFormOpen(false);
    setEditingId(null);
    resetStockGroup();
  };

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
            onClick={() => handleView(row._id)}
          />
          <Button
            label="Edit"
            icon={<Pencil size={14} />}
            variant="secondary"
            className="!py-1.5 !px-3 !text-sm whitespace-nowrap"
            onClick={() => handleEdit(row._id)}
          />
        </div>
      ),
    },
  ];

  const isViewing = formMode === "view";
  const isEditing = formMode === "edit";
  const openModal = formOpen;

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
              onClick={handleAdd}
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

      {openModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="stock-group-form-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
        >
          <div className="bg-white rounded-2xl shadow-md w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-4 sm:px-6 h-[60px] border-b shrink-0">
              <h2
                id="stock-group-form-title"
                className="text-lg sm:text-xl font-semibold text-slate-800"
              >
                {isViewing
                  ? "Stock Group Details"
                  : isEditing
                  ? "Edit Stock Group"
                  : "Add Stock Group"}
              </h2>
              <button onClick={handleClose} aria-label="Close" className="p-1">
                <i className="pi pi-times text-xl text-slate-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              <form onSubmit={formik.handleSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <label htmlFor="name" className="text-sm font-medium">
                    Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    disabled={isViewing}
                    className="border border-gray-300 rounded-lg h-10 px-3 disabled:bg-slate-50"
                    value={formik.values.name}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  {formik.touched.name && formik.errors.name && (
                    <p className="text-xs text-red-500">{formik.errors.name}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="alias" className="text-sm font-medium">
                    Alias
                  </label>
                  <input
                    id="alias"
                    name="alias"
                    type="text"
                    disabled={isViewing}
                    className="border border-gray-300 rounded-lg h-10 px-3 disabled:bg-slate-50"
                    value={formik.values.alias}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="underGroup" className="text-sm font-medium">
                    Under Group
                  </label>
                  <select
                    id="underGroup"
                    name="underGroup"
                    disabled={isViewing}
                    className="border border-gray-300 rounded-lg h-10 px-3 bg-white disabled:bg-slate-50"
                    value={formik.values.underGroup}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  >
                    <option value="">Select Under Group</option>
                    {(Array.isArray(stockGroupDropdown)
                      ? stockGroupDropdown
                      : []
                    ).map((item, index) => (
                      <option key={getOptionId(item) || index} value={getOptionId(item)}>
                        {getOptionLabel(item)}
                      </option>
                    ))}
                  </select>
                  {formik.touched.underGroup && formik.errors.underGroup && (
                    <p className="text-xs text-red-500">{formik.errors.underGroup}</p>
                  )}
                </div>

                <label className="flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    name="shouldQuantitiesBeAdded"
                    disabled={isViewing}
                    checked={formik.values.shouldQuantitiesBeAdded}
                    onChange={formik.handleChange}
                  />
                  Should Quantities Be Added
                </label>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {isViewing ? "Close" : "Cancel"}
                  </button>
                  {!isViewing && (
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
                    >
                      {isEditing ? "Update" : "Create"}
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StockGroup;