import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { IoMdArrowBack } from "react-icons/io";
import BreadCrumb from "../../../../components/common/BreadCrumb";
import useUnitsOfMeasurement from "../../../../hooks/inventory/StockItem/useUnitsOfMeasurement";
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

const UnitOfMeasurementForm = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { id } = useParams();
  const mode = id ? "edit" : "create";
  const title = mode === "edit" ? "Edit Unit of Measurement" : "Add Unit of Measurement";

  const [isLoading, setIsLoading] = useState(false);
  const [uqcOptions, setUqcOptions] = useState([]);
  const [simpleUnitOptions, setSimpleUnitOptions] = useState([]);

  const {
    loading,
    unitById,
    uqcList,
    simpleUnits,
    fetchUnitById,
    createUnit,
    updateUnit,
    resetUnitById,
    fetchUqcList,
    fetchUnitsDropdown,
    fetchSimpleUnits,
  } = useUnitsOfMeasurement();

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: buildInitialValues(unitById || null),
    validationSchema,
    onSubmit: async (values) => {
      setIsLoading(true);
      try {
        const payload = buildPayload(values);
        const ok = mode === "edit" ? await updateUnit(id, payload) : await createUnit(payload);
        if (ok) {
          navigate("/inventory/unit-of-measurement");
        }
      } catch {
        // errors are toasted inside the hook
      } finally {
        setIsLoading(false);
      }
    },
  });

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") navigate("/inventory/unit-of-measurement");
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [navigate]);

  useEffect(() => {
    if (mode === "edit" && id) {
      setIsLoading(true);
      fetchUnitById(id).then(() => setIsLoading(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, id]);

  useEffect(() => {
    const groups = Array.isArray(uqcList) ? [...uqcList] : [];
    if (
      unitById?.uqc?._id &&
      !groups.some((item) => item._id === unitById.uqc._id)
    ) {
      groups.unshift({ _id: unitById.uqc._id, value: unitById.uqc.value });
    }
    setUqcOptions(groups);

    const list = Array.isArray(simpleUnits) ? [...simpleUnits] : [];
    [unitById?.firstUnit, unitById?.secondUnit].forEach((unit) => {
      if (unit?._id && !list.some((item) => item._id === unit._id)) {
        list.unshift({
          _id: unit._id,
          name: getSimpleUnitLabel(unit),
        });
      }
    });
    setSimpleUnitOptions(list);
  }, [uqcList, simpleUnits, unitById]);

  useEffect(() => {
    fetchUqcList();
    fetchUnitsDropdown();
    fetchSimpleUnits();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- dropdown fetchers from hook are not memoized
  }, []);

  useEffect(() => {
    resetUnitById();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- cleanup on unmount
  }, []);

  const handleCancel = () => {
    navigate("/inventory/unit-of-measurement");
  };

  const goBack = () => {
    navigate("/inventory/unit-of-measurement");
  };

  const isSimple = formik.values.type === "Simple";

  return (
    <div className="w-full">
      <BreadCrumb
        paths={[
          { label: "Stock Management", url: "/product" },
          { label: "Unit Of Measurement", url: "/inventory/unit-of-measurement" },
          { label: title },
        ]}
      />

      <div className="bg-white shadow-lg rounded-xl p-4 sm:p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            {/* <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              <IoMdArrowBack size={18} /> Back to Unit List
            </button> */}
            <h1
              className="text-xl sm:text-2xl font-bold mt-2"
              style={{ color: theme?.accentColor || "#2D3748" }}
            >
              {title}
            </h1>
          </div>
          {/* <button
            type="button"
            onClick={handleCancel}
            className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button> */}
        </div>

        <form onSubmit={formik.handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="type" className="text-sm font-medium">
              Type
            </label>
            <select
              id="type"
              name="type"
              disabled={mode === "edit"}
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
              error={formik.touched.type ? formik.errors.type : undefined}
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
                  className="border border-gray-300 rounded-lg h-10 px-3 disabled:bg-slate-50"
                  value={formik.values.symbol}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
                <FieldError
                  error={formik.touched.symbol ? formik.errors.symbol : undefined}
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
                  className="border border-gray-300 rounded-lg h-10 px-3 disabled:bg-slate-50"
                  value={formik.values.formalName}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
                <FieldError
                  error={
                    formik.touched.formalName ? formik.errors.formalName : undefined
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
                <label htmlFor="decimalPlaces" className="text-sm font-medium">
                  Decimal Places
                </label>
                <input
                  id="decimalPlaces"
                  name="decimalPlaces"
                  type="number"
                  min={0}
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
                    formik.touched.firstUnit ? formik.errors.firstUnit : undefined
                  }
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="conversionFactor" className="text-sm font-medium">
                  Conversion Factor
                </label>
                <input
                  id="conversionFactor"
                  name="conversionFactor"
                  type="number"
                  min={0}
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
                    formik.touched.secondUnit ? formik.errors.secondUnit : undefined
                  }
                />
              </div>
            </>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || loading}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
            >
              {isLoading || loading
                ? "Saving..."
                : mode === "edit"
                  ? "Update"
                  : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UnitOfMeasurementForm;
