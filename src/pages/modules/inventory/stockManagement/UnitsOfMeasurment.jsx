import { useEffect, useMemo, useRef, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { debounce } from "lodash";
import { Eye, Pencil } from "lucide-react";
import { IoMdClose } from "react-icons/io";
import BreadCrumb from "../../../../components/common/BreadCrumb";
import Button from "../../../../components/common/Button";
import Table from "../../../../components/common/Table";
import Pagination from "../../../../components/common/Pagination";
import { useUnitsOfMeasurement } from "../../../../hooks/inventory/StockItem/useUnitsOfMeasurement";
import { useTheme } from "../../../../hooks/theme/useTheme";

const UNIT_TYPES = [
  { value: "Simple", label: "Simple" },
  { value: "Compound", label: "Compound" },
];

const validationSchema = Yup.object().shape({
  type: Yup.string().oneOf(["Simple", "Compound"]).required("Type is required"),
  symbol: Yup.string().when("type", {
    is: "Simple",
    then: (schema) => schema.trim().required("Symbol is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  formalName: Yup.string().when("type", {
    is: "Simple",
    then: (schema) => schema.trim().required("Formal name is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  uqc: Yup.string().when("type", {
    is: "Simple",
    then: (schema) => schema.required("UQC is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  decimalPlaces: Yup.number().when("type", {
    is: "Simple",
    then: (schema) =>
      schema
        .typeError("Decimal places must be a number")
        .min(0, "Minimum 0")
        .max(10, "Maximum 10")
        .required("Decimal places is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  firstUnit: Yup.string().when("type", {
    is: "Compound",
    then: (schema) => schema.required("First unit is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  conversionFactor: Yup.number().when("type", {
    is: "Compound",
    then: (schema) =>
      schema
        .typeError("Conversion factor must be a number")
        .moreThan(0, "Must be greater than 0")
        .required("Conversion factor is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  secondUnit: Yup.string().when("type", {
    is: "Compound",
    then: (schema) => schema.required("Second unit is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
});

const buildInitialValues = (data) => ({
  type: data?.type || "Simple",
  symbol: data?.symbol || "",
  formalName: data?.formalName || "",
  uqc: data?.uqc?._id || data?.uqc || "",
  decimalPlaces: data?.decimalPlaces ?? 0,
  firstUnit: data?.firstUnit?._id || data?.firstUnit || "",
  conversionFactor: data?.conversionFactor ?? "",
  secondUnit: data?.secondUnit?._id || data?.secondUnit || "",
});

const buildPayload = (values) =>
  values.type === "Simple"
    ? {
        type: "Simple",
        symbol: values.symbol.trim(),
        formalName: values.formalName.trim(),
        uqc: values.uqc,
        decimalPlaces: Number(values.decimalPlaces),
      }
    : {
        type: "Compound",
        firstUnit: values.firstUnit,
        conversionFactor: Number(values.conversionFactor),
        secondUnit: values.secondUnit,
      };

const getSimpleUnitLabel = (unit) =>
  unit?.name ||
  [unit?.symbol, unit?.formalName && `(${unit.formalName})`]
    .filter(Boolean)
    .join(" ");

const FieldError = ({ error }) =>
  error ? <p className="text-xs text-red-500">{error}</p> : null;

const FormDialog = ({
  mode,
  data,
  uqcList,
  simpleUnits,
  onSave,
  onClose,
}) => {
  const isView = mode === "view";
  const title =
    mode === "edit"
      ? "Edit Unit of Measurement"
      : isView
      ? "Unit of Measurement Details"
      : "Add Unit of Measurement";

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: buildInitialValues(data),
    validationSchema,
    onSubmit: async (values) => {
      const ok = await onSave(buildPayload(values));
      if (ok) onClose();
    },
  });

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const uqcOptions = useMemo(() => {
    const list = Array.isArray(uqcList) ? [...uqcList] : [];
    if (data?.uqc?._id && !list.some((item) => item._id === data.uqc._id)) {
      list.unshift({ _id: data.uqc._id, value: data.uqc.value });
    }
    return list;
  }, [uqcList, data]);

  const simpleUnitOptions = useMemo(() => {
    const list = Array.isArray(simpleUnits) ? [...simpleUnits] : [];
    [data?.firstUnit, data?.secondUnit].forEach((unit) => {
      if (unit?._id && !list.some((item) => item._id === unit._id)) {
        list.unshift({
          _id: unit._id,
          name: getSimpleUnitLabel(unit),
        });
      }
    });
    return list;
  }, [simpleUnits, data]);

  const isSimple = formik.values.type === "Simple";
  const isSubmitting = formik.isSubmitting;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="unit-dialog-title"
    >
      <div className="bg-white rounded-2xl shadow-md w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-4 sm:px-6 h-[60px] border-b shrink-0">
          <h2
            id="unit-dialog-title"
            className="text-lg sm:text-xl font-semibold text-slate-800"
          >
            {title}
          </h2>
          <button onClick={onClose} aria-label="Close dialog" className="p-1">
            <IoMdClose size={26} className="cursor-pointer" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <form onSubmit={formik.handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label htmlFor="type" className="text-sm font-medium">
                Type
              </label>
              <select
                id="type"
                name="type"
                disabled={isView || mode === "edit"}
                className="border border-gray-300 rounded-lg h-10 px-3 bg-white disabled:bg-slate-50"
                value={formik.values.type}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              >
                {UNIT_TYPES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
              <FieldError
                error={
                  formik.touched.type ? formik.errors.type : undefined
                }
              />
            </div>

            {isSimple ? (
              <>
                <div className="flex flex-col gap-1">
                  <label htmlFor="symbol" className="text-sm font-medium">
                    Symbol
                  </label>
                  <input
                    id="symbol"
                    name="symbol"
                    type="text"
                    disabled={isView}
                    className="border border-gray-300 rounded-lg h-10 px-3 disabled:bg-slate-50"
                    value={formik.values.symbol}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  <FieldError
                    error={
                      formik.touched.symbol ? formik.errors.symbol : undefined
                    }
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="formalName" className="text-sm font-medium">
                    Formal Name
                  </label>
                  <input
                    id="formalName"
                    name="formalName"
                    type="text"
                    disabled={isView}
                    className="border border-gray-300 rounded-lg h-10 px-3 disabled:bg-slate-50"
                    value={formik.values.formalName}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  <FieldError
                    error={
                      formik.touched.formalName
                        ? formik.errors.formalName
                        : undefined
                    }
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="uqc" className="text-sm font-medium">
                    UQC
                  </label>
                  <select
                    id="uqc"
                    name="uqc"
                    disabled={isView}
                    className="border border-gray-300 rounded-lg h-10 px-3 bg-white disabled:bg-slate-50"
                    value={formik.values.uqc}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  >
                    <option value="">Select UQC</option>
                    {uqcOptions.map((item) => (
                      <option key={item._id} value={item._id}>
                        {item.value || item.name || item._id}
                      </option>
                    ))}
                  </select>
                  <FieldError
                    error={formik.touched.uqc ? formik.errors.uqc : undefined}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="decimalPlaces"
                    className="text-sm font-medium"
                  >
                    Decimal Places
                  </label>
                  <input
                    id="decimalPlaces"
                    name="decimalPlaces"
                    type="number"
                    min={0}
                    disabled={isView}
                    className="border border-gray-300 rounded-lg h-10 px-3 disabled:bg-slate-50"
                    value={formik.values.decimalPlaces}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  <FieldError
                    error={
                      formik.touched.decimalPlaces
                        ? formik.errors.decimalPlaces
                        : undefined
                    }
                  />
                </div>
              </>
            ) : (
              <>
                <div className="flex flex-col gap-1">
                  <label htmlFor="firstUnit" className="text-sm font-medium">
                    First Unit
                  </label>
                  <select
                    id="firstUnit"
                    name="firstUnit"
                    disabled={isView}
                    className="border border-gray-300 rounded-lg h-10 px-3 bg-white disabled:bg-slate-50"
                    value={formik.values.firstUnit}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  >
                    <option value="">Select First Unit</option>
                    {simpleUnitOptions.map((item) => (
                      <option key={item._id} value={item._id}>
                        {getSimpleUnitLabel(item)}
                      </option>
                    ))}
                  </select>
                  <FieldError
                    error={
                      formik.touched.firstUnit
                        ? formik.errors.firstUnit
                        : undefined
                    }
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="conversionFactor"
                    className="text-sm font-medium"
                  >
                    Conversion Factor
                  </label>
                  <input
                    id="conversionFactor"
                    name="conversionFactor"
                    type="number"
                    min={0}
                    disabled={isView}
                    className="border border-gray-300 rounded-lg h-10 px-3 disabled:bg-slate-50"
                    value={formik.values.conversionFactor}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  <FieldError
                    error={
                      formik.touched.conversionFactor
                        ? formik.errors.conversionFactor
                        : undefined
                    }
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="secondUnit" className="text-sm font-medium">
                    Second Unit
                  </label>
                  <select
                    id="secondUnit"
                    name="secondUnit"
                    disabled={isView}
                    className="border border-gray-300 rounded-lg h-10 px-3 bg-white disabled:bg-slate-50"
                    value={formik.values.secondUnit}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  >
                    <option value="">Select Second Unit</option>
                    {simpleUnitOptions.map((item) => (
                      <option key={item._id} value={item._id}>
                        {getSimpleUnitLabel(item)}
                      </option>
                    ))}
                  </select>
                  <FieldError
                    error={
                      formik.touched.secondUnit
                        ? formik.errors.secondUnit
                        : undefined
                    }
                  />
                </div>
              </>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                {isView ? "Close" : "Cancel"}
              </button>
              {!isView && (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
                >
                  {isSubmitting
                    ? "Saving..."
                    : mode === "edit"
                    ? "Update"
                    : "Create"}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const UnitsOfMeasurment = () => {
  const { theme } = useTheme();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [modalMode, setModalMode] = useState(null); // create | edit | view
  const [selectedId, setSelectedId] = useState(null);

  const {
    loading,
    unitsList,
    unitById,
    uqcList,
    simpleUnits,
    fetchUnitsList,
    fetchUnitById,
    fetchUqcList,
    fetchUnitsDropdown,
    fetchSimpleUnits,
    createUnit,
    updateUnit,
    resetUnitById,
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
    []
  );

  useEffect(() => {
    const { limit: initialLimit } = queryRef.current;
    fetchUnitsList(1, initialLimit, "");
    fetchUqcList();
    fetchUnitsDropdown();
    fetchSimpleUnits();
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

  const refreshDropdowns = () => {
    fetchUqcList();
    fetchUnitsDropdown();
    fetchSimpleUnits();
  };

  const openCreate = () => {
    resetUnitById();
    setSelectedId(null);
    setModalMode("create");
    refreshDropdowns();
  };

  const openRecord = async (id, mode) => {
    resetUnitById();
    const record = await fetchUnitById(id);
    if (!record) return;
    setSelectedId(id);
    setModalMode(mode);
    refreshDropdowns();
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedId(null);
    resetUnitById();
  };

  const handleSave = async (payload) => {
    const isEdit = modalMode === "edit" && selectedId;
    const ok = isEdit
      ? await updateUnit(selectedId, payload)
      : await createUnit(payload);

    if (ok) {
      const nextPage = isEdit ? page : 1;
      if (nextPage !== page) setPage(nextPage);
      fetchUnitsList(nextPage, limit, searchTerm);
      refreshDropdowns();
    }
    return ok;
  };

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
              onClick={() => openRecord(row._id, "view")}
            />
            <Button
              label="Edit"
              icon={<Pencil size={14} />}
              variant="secondary"
              className="!py-1.5 !px-3 !text-sm whitespace-nowrap"
              onClick={() => openRecord(row._id, "edit")}
            />
          </div>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps -- handlers only use stable state setters and hook callbacks
    []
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
              onClick={openCreate}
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

      {modalMode && (
        <FormDialog
          mode={modalMode}
          data={modalMode === "create" ? null : unitById}
          uqcList={uqcList}
          simpleUnits={simpleUnits}
          onSave={handleSave}
          onClose={closeModal}
        />
      )}
    </div>
  );
};

export default UnitsOfMeasurment;
