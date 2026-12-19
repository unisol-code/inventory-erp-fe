import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { IoMdArrowBack } from "react-icons/io";
import BreadCrumb from "../../../../components/common/BreadCrumb";
import { useStockGroup } from "../../../../hooks/inventory/StockGroup/useStockGroup";
import { useTheme } from "../../../../hooks/theme/useTheme";

const getOptionId = (item) => item?._id || item?.id || item?.value || item;

const getOptionLabel = (item) =>
  item?.name || item?.label || item?.groupName || item;

const validationSchema = Yup.object().shape({
  name: Yup.string().trim().required("Name is required"),
  alias: Yup.string().trim(),
  underGroup: Yup.string().required("Under Group is required"),
});

const initialValues = {
  name: "",
  alias: "",
  underGroup: "",
  shouldQuantitiesBeAdded: true,
};

const toFormValues = (detail) => ({
  name: detail?.name || "",
  alias: detail?.alias || "",
  underGroup: detail?.underGroup?._id || "",
  shouldQuantitiesBeAdded: detail?.shouldQuantitiesBeAdded ?? true,
});

const StockGroupForm = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { id } = useParams();
  const mode = id ? "edit" : "create";
  const title = mode === "edit" ? "Edit Stock Group" : "Add Stock Group";

  const [isLoading, setIsLoading] = useState(false);

  const {
    loading,
    stockGroupDetails,
    fetchStockGroupById,
    createStockGroup,
    updateStockGroup,
    resetStockGroup,
    fetchStockGroupDropdown,
    stockGroupDropdown: hookDropdown,
  } = useStockGroup();

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: mode === "edit" ? toFormValues(stockGroupDetails) : initialValues,
    validationSchema,
    onSubmit: async (values) => {
      setIsLoading(true);
      const payload = {
        name: values.name.trim(),
        alias: values.alias.trim(),
        underGroup: values.underGroup,
        shouldQuantitiesBeAdded: values.shouldQuantitiesBeAdded,
      };

      try {
        if (mode === "edit") {
          await updateStockGroup(id, payload);
        } else {
          await createStockGroup(payload);
        }
        navigate("/inventory/stock-group");
      } catch {
        // Error/toast is handled inside the hook
      } finally {
        setIsLoading(false);
      }
    },
  });

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") navigate("/inventory/stock-group");
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [navigate]);

  useEffect(() => {
    if (mode === "edit" && id) {
      setIsLoading(true);
      fetchStockGroupById(id).then(() => setIsLoading(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, id]);

  useEffect(() => {
    fetchStockGroupDropdown();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- dropdown fetchers from hook are not memoized
  }, []);

  useEffect(() => {
    resetStockGroup();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- cleanup on unmount
  }, []);

  const handleCancel = () => {
    navigate("/inventory/stock-group");
  };

  const goBack = () => {
    navigate("/inventory/stock-group");
  };

  return (
    <div className="w-full">
      <BreadCrumb
        paths={[
          { label: "Dashboard", url: "/inventory-dashboard" },
          { label: "Stock Group", url: "/inventory/stock-group" },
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
              <IoMdArrowBack size={18} /> Back to Stock Group List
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
            <label htmlFor="name" className="text-sm font-medium">
              Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              disabled={mode === "view"}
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
              disabled={mode === "view"}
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
              className="border border-gray-300 rounded-lg h-10 px-3 bg-white disabled:bg-slate-50"
              value={formik.values.underGroup}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            >
              <option value="">Select Under Group</option>
              {hookDropdown.map((item, index) => (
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
              checked={formik.values.shouldQuantitiesBeAdded}
              onChange={formik.handleChange}
            />
            Should Quantities Be Added
          </label>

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

export default StockGroupForm;
