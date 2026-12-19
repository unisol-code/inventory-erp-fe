import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { IoMdArrowBack } from "react-icons/io";
import BreadCrumb from "../../../../components/common/BreadCrumb";
import useStockManagment from "../../../../hooks/inventory/StockItem/useStockManagment";
import { useUnitsOfMeasurement } from "../../../../hooks/inventory/StockItem/useUnitsOfMeasurement";
import { useStockGroup } from "../../../../hooks/inventory/StockGroup/useStockGroup";
import { useTheme } from "../../../../hooks/theme/useTheme";

const validationSchema = Yup.object().shape({
  productName: Yup.string().trim().required("Product name is required"),
  stockGroup: Yup.string().required("Stock group is required"),
  units: Yup.string().required("Unit is required"),
  skuCode: Yup.string().trim().required("SKU code is required"),
  hsnCode: Yup.string()
    .trim()
    .matches(/^\d{0,8}$/, "HSN code must be numeric with max 8 digits"),
  quantity: Yup.number()
    .typeError("Quantity must be a number")
    .min(0, "Quantity cannot be negative")
    .required("Quantity is required"),
  companyPrice: Yup.number()
    .typeError("Company price must be a number")
    .min(0, "Company price cannot be negative")
    .required("Company price is required"),
});

const emptyValues = {
  productName: "",
  alias: "",
  stockGroup: "",
  units: "",
  productCompanyName: "",
  warehouseName: "",
  model: "",
  skuCode: "",
  hsnCode: "",
  quantity: 0,
  companyPrice: 0,
  productDescription: "",
  technicalSpecifications: "",
  hasExpiry: false,
  maintainInBatches: false,
  trackDateOfManufacturing: false,
  useExpiryDates: false,
  enableCostTracking: false,
  isActive: true,
  approvedBy: "",
  totalAmount: 0,
  serviceContract: {
    contractType: "None",
    startDate: "",
    endDate: "",
    value: 0,
    sellerVendorName: "",
    sellerVendorText: "",
    sellerContactNo: "",
  },
  documents: {
    productBrochure: "",
    pptAvailable: "",
    coveringLetter: "",
    isoCertificate: "",
    warrantyCertificate: "",
    qualityCertificate: "",
  },
  productPhotos: [],
  batchAllocations: [],
  statutoryInfo: {
    gstApplicable: "Applicable",
    setGstDetails: false,
    typeOfSupply: "Goods",
    rateOfDuty: 0,
  },
  gstDetails: {
    classification: "Undefined",
    calculationType: "On Value",
    taxability: "Unknown",
    integratedTaxRate: 0,
    cessRate: 0,
  },
};

const toDateInput = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
};

const getId = (value) =>
  typeof value === "object" && value !== null ? value._id || "" : value || "";

const buildInitialValues = (data) => {
  if (!data) return emptyValues;
  return {
    productName: data?.productName || "",
    alias: data?.alias || "",
    stockGroup: getId(data?.stockGroup),
    units: getId(data?.units),
    productCompanyName: data?.productCompanyName || "",
    warehouseName: getId(data?.warehouseName),
    model: data?.model || "",
    skuCode: data?.skuCode || "",
    hsnCode: data?.hsnCode ? String(data.hsnCode) : "",
    quantity: data?.quantity ?? 0,
    companyPrice: data?.companyPrice ?? 0,
    productDescription: data?.productDescription || "",
    technicalSpecifications: data?.technicalSpecifications || "",
    hasExpiry: Boolean(data?.hasExpiry),
    maintainInBatches: Boolean(data?.maintainInBatches),
    trackDateOfManufacturing: Boolean(data?.trackDateOfManufacturing),
    useExpiryDates: Boolean(data?.useExpiryDates),
    enableCostTracking: Boolean(data?.enableCostTracking),
    isActive: data?.isActive !== false,
    approvedBy: getId(data?.approvedBy),
    totalAmount: data?.totalAmount ?? 0,
    serviceContract: {
      contractType: data?.serviceContract?.contractType || "None",
      startDate: toDateInput(data?.serviceContract?.startDate),
      endDate: toDateInput(data?.serviceContract?.endDate),
      value: data?.serviceContract?.value ?? 0,
      sellerVendorName: getId(data?.serviceContract?.sellerVendorName),
      sellerVendorText: data?.serviceContract?.sellerVendorText || "",
      sellerContactNo: data?.serviceContract?.sellerContactNo || "",
    },
    documents: {
      productBrochure: data?.documents?.productBrochure || "",
      pptAvailable: data?.documents?.pptAvailable || "",
      coveringLetter: data?.documents?.coveringLetter || "",
      isoCertificate: data?.documents?.isoCertificate || "",
      warrantyCertificate: data?.documents?.warrantyCertificate || "",
      qualityCertificate: data?.documents?.qualityCertificate || "",
    },
    productPhotos: Array.isArray(data?.productPhotos)
      ? [...data.productPhotos]
      : [],
    batchAllocations: Array.isArray(data?.batchAllocations)
      ? data.batchAllocations.map((row) => ({
          batch: row?.batch || "",
          mfgDate: toDateInput(row?.mfgDate),
          expiryDate: toDateInput(row?.expiryDate),
          quantity: row?.quantity ?? 0,
          rate: row?.rate ?? 0,
          per: row?.per || "",
          amount: row?.amount ?? 0,
        }))
      : [],
    statutoryInfo: {
      gstApplicable: data?.statutoryInfo?.gstApplicable || "Applicable",
      setGstDetails: Boolean(data?.statutoryInfo?.setGstDetails),
      typeOfSupply: data?.statutoryInfo?.typeOfSupply || "Goods",
      rateOfDuty: data?.statutoryInfo?.rateOfDuty ?? 0,
    },
    gstDetails: {
      classification: data?.gstDetails?.classification || "Undefined",
      calculationType: data?.gstDetails?.calculationType || "On Value",
      taxability: data?.gstDetails?.taxability || "Unknown",
      integratedTaxRate: data?.gstDetails?.integratedTaxRate ?? 0,
      cessRate: data?.gstDetails?.cessRate ?? 0,
    },
  };
};

const DOCUMENT_KEYS = [
  "productBrochure",
  "pptAvailable",
  "coveringLetter",
  "isoCertificate",
  "warrantyCertificate",
  "qualityCertificate",
];

const buildFormData = (values) => {
  const quantity = Number(values.quantity) || 0;
  const companyPrice = Number(values.companyPrice) || 0;
  const batchAllocations = (values.batchAllocations || []).map((row) => ({
    batch: (row.batch || "").trim(),
    mfgDate: row.mfgDate ? new Date(row.mfgDate).toISOString() : null,
    expiryDate: row.expiryDate ? new Date(row.expiryDate).toISOString() : null,
    quantity: Number(row.quantity) || 0,
    rate: Number(row.rate) || 0,
    per: (row.per || "").trim(),
    amount: Number(row.amount) || 0,
  }));
  const sc = values.serviceContract || {};
  const docs = values.documents || {};
  const statutory = values.statutoryInfo || {};
  const gst = values.gstDetails || {};

  const formData = new FormData();

  formData.append("productName", values.productName.trim());
  formData.append("alias", values.alias.trim());
  formData.append("stockGroup", values.stockGroup);
  formData.append("units", values.units);
  formData.append("productCompanyName", values.productCompanyName.trim());
  formData.append("warehouseName", values.warehouseName);
  formData.append("model", values.model.trim());
  formData.append("skuCode", values.skuCode.trim().toUpperCase());
  formData.append("hsnCode", values.hsnCode.trim());
  formData.append("quantity", String(quantity));
  formData.append("companyPrice", String(companyPrice));
  formData.append("productDescription", values.productDescription.trim());
  formData.append(
    "technicalSpecifications",
    values.technicalSpecifications.trim(),
  );
  formData.append("hasExpiry", String(Boolean(values.hasExpiry)));
  formData.append(
    "maintainInBatches",
    String(Boolean(values.maintainInBatches)),
  );
  formData.append(
    "trackDateOfManufacturing",
    String(Boolean(values.trackDateOfManufacturing)),
  );
  formData.append("useExpiryDates", String(Boolean(values.useExpiryDates)));
  formData.append(
    "enableCostTracking",
    String(Boolean(values.enableCostTracking)),
  );
  formData.append("isActive", String(Boolean(values.isActive)));
  formData.append(
    "totalAmount",
    String(Number(values.totalAmount) || quantity * companyPrice),
  );
  formData.append("batchAllocations", JSON.stringify(batchAllocations));
  formData.append(
    "serviceContract",
    JSON.stringify({
      contractType: sc.contractType || "None",
      startDate: sc.startDate ? new Date(sc.startDate).toISOString() : null,
      endDate: sc.endDate ? new Date(sc.endDate).toISOString() : null,
      value: Number(sc.value) || 0,
      sellerVendorName: sc.sellerVendorName || null,
      sellerVendorText: (sc.sellerVendorText || "").trim(),
      sellerContactNo: (sc.sellerContactNo || "").trim(),
    }),
  );

  // Documents: files are sent as binary parts, existing paths stay as strings
  DOCUMENT_KEYS.forEach((key) => {
    const value = docs[key];
    if (value instanceof File) {
      formData.append(key, value, value.name);
    } else if (value) {
      formData.append(key, value);
    }
  });

  // Product photos: new files as binary parts, existing paths as strings
  (values.productPhotos || []).forEach((item) => {
    if (item instanceof File) {
      formData.append("productPhotos", item, item.name);
    } else if (item) {
      formData.append("productPhotos", item);
    }
  });

  formData.append(
    "statutoryInfo",
    JSON.stringify({
      gstApplicable: statutory.gstApplicable || "Applicable",
      setGstDetails: Boolean(statutory.setGstDetails),
      typeOfSupply: statutory.typeOfSupply || "Goods",
      rateOfDuty: Number(statutory.rateOfDuty) || 0,
    }),
  );
  formData.append(
    "gstDetails",
    JSON.stringify({
      classification: gst.classification || "Undefined",
      calculationType: gst.calculationType || "On Value",
      taxability: gst.taxability || "Unknown",
      integratedTaxRate: Number(gst.integratedTaxRate) || 0,
      cessRate: Number(gst.cessRate) || 0,
    }),
  );

  const approvedBy =
    values.approvedBy || sessionStorage.getItem("superAdminId") || "";
  if (approvedBy) formData.append("approvedBy", approvedBy);

  return formData;
};

const FieldError = ({ error }) =>
  error ? <p className="text-xs text-red-500">{error}</p> : null;

const inputClass =
  "border border-gray-300 rounded-lg h-10 px-3 bg-white disabled:bg-slate-50 disabled:text-slate-500";

const StockItemForm = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { id } = useParams();
  const mode = id ? "edit" : "create";
  const title = mode === "edit" ? "Edit Stock Item" : "Add Stock Item";

  const [isLoading, setIsLoading] = useState(false);
  const [stockGroupOptions, setStockGroupOptions] = useState([]);
  const [unitOptions, setUnitOptions] = useState([]);
  const [warehouseDropdown, setWarehouseDropdown] = useState([]);
  const [vendorDropdown, setVendorDropdown] = useState([]);

  const {
    loading,
    stockItemById,
    fetchStockItemById,
    createStockItem,
    updateStockItem,
    fetchWarehouseDropdown,
    fetchVendorDropdown,
  } = useStockManagment();

  const { unitsDropdown } = useUnitsOfMeasurement();
  const { stockGroupDropdown } = useStockGroup();

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: buildInitialValues(stockItemById || null),
    validationSchema,
    onSubmit: async (values) => {
      setIsLoading(true);
      try {
        const payload = buildFormData(values);
        const ok = mode === "edit"
          ? await updateStockItem(id, payload)
          : await createStockItem(payload);
        if (ok) {
          navigate("/product");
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
      if (event.key === "Escape") navigate("/product");
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [navigate]);

  useEffect(() => {
    if (mode === "edit" && id) {
      setIsLoading(true);
      fetchStockItemById(id).then(() => setIsLoading(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, id]);

  useEffect(() => {
    const syncOptions = () => {
      const groups = Array.isArray(stockGroupDropdown) ? [...stockGroupDropdown] : [];
      if (
        stockItemById?.stockGroup?._id &&
        !groups.some((item) => item._id === stockItemById.stockGroup._id)
      ) {
        groups.unshift({ _id: stockItemById.stockGroup._id, name: stockItemById.stockGroup.name });
      }
      setStockGroupOptions(groups);

      const units = Array.isArray(unitsDropdown) ? [...unitsDropdown] : [];
      if (
        stockItemById?.units?._id &&
        !units.some((item) => item._id === stockItemById.units._id)
      ) {
        units.unshift({
          _id: stockItemById.units._id,
          name: stockItemById.units.name || stockItemById.units.symbol,
        });
      }
      setUnitOptions(units);
    };
    syncOptions();
  }, [stockGroupDropdown, unitsDropdown, stockItemById]);

  useEffect(() => {
    fetchWarehouseDropdown().then(setWarehouseDropdown);
    fetchVendorDropdown().then(setVendorDropdown);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- dropdown fetchers from hook are not memoized
  }, []);

  useEffect(() => {
    if (
      !formik.values.maintainInBatches &&
      (formik.values.batchAllocations || []).length > 0
    ) {
      formik.setFieldValue("batchAllocations", []);
    }
  }, [formik, formik.values.maintainInBatches]);

  const handleCancel = () => {
    navigate("/product");
  };

  const goBack = () => {
    navigate("/product");
  };

  return (
    <div className="w-full">
      <BreadCrumb paths={[
        { label: "Stock Management", path: "/product" },
        { label: title },
      ]} />

      <div className="bg-white shadow-lg rounded-xl p-4 sm:p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            {/* <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              <IoMdArrowBack size={18} /> Back to Stock List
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label htmlFor="productName" className="text-sm font-medium">
                Product Name *
              </label>
              <input
                id="productName"
                name="productName"
                type="text"
                className={inputClass}
                value={formik.values.productName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              <FieldError
                error={
                  formik.touched.productName ? formik.errors.productName : undefined
                }
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="alias" className="text-sm font-medium">
                Alias
              </label>
              <input
                id="alias"
                name="alias"
                type="text"
                className={inputClass}
                value={formik.values.alias}
                onChange={formik.handleChange}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="stockGroup" className="text-sm font-medium">
                Stock Group *
              </label>
              <select
                id="stockGroup"
                name="stockGroup"
                className={inputClass}
                value={formik.values.stockGroup}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              >
                <option value="">Select Stock Group</option>
                {stockGroupOptions.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.name || item._id}
                  </option>
                ))}
              </select>
              <FieldError
                error={
                  formik.touched.stockGroup ? formik.errors.stockGroup : undefined
                }
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="units" className="text-sm font-medium">
                Unit *
              </label>
              <select
                id="units"
                name="units"
                className={inputClass}
                value={formik.values.units}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              >
                <option value="">Select Unit</option>
                {unitOptions.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.name || item._id}
                  </option>
                ))}
              </select>
              <FieldError
                error={formik.touched.units ? formik.errors.units : undefined}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="skuCode" className="text-sm font-medium">
                SKU Code *
              </label>
              <input
                id="skuCode"
                name="skuCode"
                type="text"
                className={inputClass}
                value={formik.values.skuCode}
                onChange={(e) =>
                  formik.setFieldValue("skuCode", e.target.value.toUpperCase())
                }
                onBlur={formik.handleBlur}
              />
              <FieldError
                error={formik.touched.skuCode ? formik.errors.skuCode : undefined}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="hsnCode" className="text-sm font-medium">
                HSN Code
              </label>
              <input
                id="hsnCode"
                name="hsnCode"
                type="text"
                maxLength={8}
                className={inputClass}
                value={formik.values.hsnCode}
                onChange={(e) => {
                  if (/^\d{0,8}$/.test(e.target.value)) {
                    formik.handleChange(e);
                  }
                }}
                onBlur={formik.handleBlur}
              />
              <FieldError
                error={formik.touched.hsnCode ? formik.errors.hsnCode : undefined}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="productCompanyName" className="text-sm font-medium">
                Product Company Name
              </label>
              <input
                id="productCompanyName"
                name="productCompanyName"
                type="text"
                className={inputClass}
                value={formik.values.productCompanyName}
                onChange={formik.handleChange}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="warehouseName" className="text-sm font-medium">
                Warehouse Name
              </label>
              <select
                id="warehouseName"
                name="warehouseName"
                className={inputClass}
                value={formik.values.warehouseName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              >
                <option value="">Select Warehouse</option>
                {warehouseDropdown.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.name}
                  </option>
                ))}
              </select>
              <FieldError
                error={
                  formik.touched.warehouseName
                    ? formik.errors.warehouseName
                    : undefined
                }
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="model" className="text-sm font-medium">
                Model
              </label>
              <input
                id="model"
                name="model"
                type="text"
                className={inputClass}
                value={formik.values.model}
                onChange={formik.handleChange}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="quantity" className="text-sm font-medium">
                Quantity *
              </label>
              <input
                id="quantity"
                name="quantity"
                type="number"
                min={0}
                className={inputClass}
                value={formik.values.quantity}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              <FieldError
                error={formik.touched.quantity ? formik.errors.quantity : undefined}
              />
            </div>

            <div className="flex flex-col gap-1 sm:col-span-2">
              <label htmlFor="companyPrice" className="text-sm font-medium">
                Company Price *
              </label>
              <input
                id="companyPrice"
                name="companyPrice"
                type="number"
                min={0}
                step="0.01"
                className={inputClass}
                value={formik.values.companyPrice}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              <FieldError
                error={
                  formik.touched.companyPrice ? formik.errors.companyPrice : undefined
                }
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="productDescription" className="text-sm font-medium">
              Product Description
            </label>
            <textarea
              id="productDescription"
              name="productDescription"
              rows={3}
              className="border border-gray-300 rounded-lg p-3"
              value={formik.values.productDescription}
              onChange={formik.handleChange}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="technicalSpecifications" className="text-sm font-medium">
              Technical Specifications
            </label>
            <textarea
              id="technicalSpecifications"
              name="technicalSpecifications"
              rows={3}
              className="border border-gray-300 rounded-lg p-3"
              value={formik.values.technicalSpecifications}
              onChange={formik.handleChange}
            />
          </div>

          <div className="flex flex-col gap-3 border-t pt-4">
            <p className="text-sm font-medium">AMC / CMC Service Contract</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="contractType" className="text-sm">
                  Contract Type
                </label>
                <select
                  id="contractType"
                  className={inputClass}
                  value={formik.values.serviceContract.contractType}
                  onChange={(e) =>
                    formik.setFieldValue(
                      "serviceContract.contractType",
                      e.target.value,
                    )
                  }
                >
                  <option value="None">None</option>
                  <option value="AMC">AMC</option>
                  <option value="CMC">CMC</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="contractValue" className="text-sm">
                  Contract Value
                </label>
                <input
                  id="contractValue"
                  type="number"
                  min={0}
                  className={inputClass}
                  value={formik.values.serviceContract.value}
                  onChange={(e) =>
                    formik.setFieldValue("serviceContract.value", e.target.value)
                  }
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="contractStart" className="text-sm">
                  Start Date
                </label>
                <input
                  id="contractStart"
                  type="date"
                  className={inputClass}
                  value={formik.values.serviceContract.startDate}
                  onChange={(e) =>
                    formik.setFieldValue(
                      "serviceContract.startDate",
                      e.target.value,
                    )
                  }
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="contractEnd" className="text-sm">
                  End Date
                </label>
                <input
                  id="contractEnd"
                  type="date"
                  className={inputClass}
                  value={formik.values.serviceContract.endDate}
                  onChange={(e) =>
                    formik.setFieldValue(
                      "serviceContract.endDate",
                      e.target.value,
                    )
                  }
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="vendorName" className="text-sm">
                  Seller Vendor Name
                </label>
                <select
                  id="vendorName"
                  className={inputClass}
                  value={formik.values.serviceContract.sellerVendorName || ""}
                  onChange={(e) => {
                    const vendor = vendorDropdown.find(
                      (v) => v._id === e.target.value,
                    );
                    formik.setFieldValue(
                      "serviceContract.sellerVendorName",
                      e.target.value,
                    );
                    formik.setFieldValue(
                      "serviceContract.sellerVendorText",
                      vendor ? vendor.name : "",
                    );
                    formik.setFieldValue(
                      "serviceContract.sellerContactNo",
                      vendor ? vendor.sellerContactNo : "",
                    );
                  }}
                >
                  <option value="">Select Vendor</option>
                  {vendorDropdown.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="vendorContact" className="text-sm">
                  Seller Contact No
                </label>
                <input
                  id="vendorContact"
                  type="text"
                  className={inputClass}
                  value={formik.values.serviceContract.sellerContactNo}
                  onChange={(e) =>
                    formik.setFieldValue(
                      "serviceContract.sellerContactNo",
                      e.target.value,
                    )
                  }
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t pt-4">
            <p className="text-sm font-medium">Documents</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                ["productBrochure", "Product Brochure"],
                ["pptAvailable", "PPT"],
                ["coveringLetter", "Covering Letter"],
                ["isoCertificate", "ISO Certificate"],
                ["warrantyCertificate", "Warranty Certificate"],
                ["qualityCertificate", "Quality Certificate"],
              ].map(([key, label]) => {
                const value = formik.values.documents[key];
                const isFile = value instanceof File;
                const handleFileChange = (event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  formik.setFieldValue(`documents.${key}`, file);
                };
                return (
                  <div key={key} className="flex flex-col gap-1">
                    <label htmlFor={key} className="text-sm">
                      {label}
                    </label>
                    <input
                      id={key}
                      type="file"
                      className="block w-full text-sm border border-gray-300 rounded-lg p-2 bg-white file:mr-3 file:px-3 file:py-1 file:rounded-md file:border-0 file:bg-blue-600 file:text-white file:cursor-pointer"
                      onChange={handleFileChange}
                    />
                    {value ? (
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        {isFile ? (
                          <span className="truncate max-w-[180px]">
                            {value.name}
                          </span>
                        ) : (
                          <span className="text-blue-600 underline truncate max-w-[180px]">
                            {String(value)}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            formik.setFieldValue(`documents.${key}`, "")
                          }
                          className="text-red-600 font-semibold"
                        >
                          Remove
                        </button>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t pt-4">
            <label htmlFor="productPhotos" className="text-sm font-medium">
              Product Photos
            </label>
            <input
              id="productPhotos"
              type="file"
              accept="image/*"
              multiple
              className="block w-full text-sm border border-gray-300 rounded-lg p-2 bg-white file:mr-3 file:px-3 file:py-1 file:rounded-md file:border-0 file:bg-blue-600 file:text-white file:cursor-pointer"
              onChange={(e) => {
                const files = Array.from(e.target.files || []);
                if (files.length) {
                  formik.setFieldValue("productPhotos", [
                    ...(formik.values.productPhotos || []),
                    ...files,
                  ]);
                }
                e.target.value = "";
              }}
            />
            {(formik.values.productPhotos || []).length === 0 ? (
              <span className="text-xs text-slate-400">
                No photos attached
              </span>
            ) : (
              <div className="flex flex-wrap gap-2">
                {(formik.values.productPhotos || []).map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 border rounded-lg px-2 py-1 text-xs text-slate-600"
                  >
                    <span className="truncate max-w-[180px]">
                      {item instanceof File ? item.name : String(item)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        formik.setFieldValue(
                          "productPhotos",
                          formik.values.productPhotos.filter(
                            (_, i) => i !== index,
                          ),
                        )
                      }
                      className="text-red-600 font-semibold"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">Options</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="maintainInBatches"
                  checked={Boolean(formik.values.maintainInBatches)}
                  onChange={formik.handleChange}
                />
                Maintain In Batches
              </label>
              {Boolean(formik.values.maintainInBatches) && (
                <>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      name="hasExpiry"
                      checked={Boolean(formik.values.hasExpiry)}
                      onChange={formik.handleChange}
                    />
                    Has Expiry
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      name="trackDateOfManufacturing"
                      checked={Boolean(formik.values.trackDateOfManufacturing)}
                      onChange={formik.handleChange}
                    />
                    Track Date of Manufacturing
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      name="useExpiryDates"
                      checked={Boolean(formik.values.useExpiryDates)}
                      onChange={formik.handleChange}
                    />
                    Use Expiry Dates
                  </label>
                </>
              )}
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="enableCostTracking"
                  checked={Boolean(formik.values.enableCostTracking)}
                  onChange={formik.handleChange}
                />
                Enable Cost Tracking
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={Boolean(formik.values.isActive)}
                  onChange={formik.handleChange}
                />
                Active
              </label>
            </div>
          </div>

          {Boolean(formik.values.maintainInBatches) && (
            <div className="flex flex-col gap-2 border-t pt-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">Batch Allocations</p>
                <button
                  type="button"
                  onClick={() =>
                    formik.setFieldValue("batchAllocations", [
                      ...(formik.values.batchAllocations || []),
                      {
                        batch: "",
                        mfgDate: "",
                        expiryDate: "",
                        quantity: 0,
                        rate: 0,
                        per: "",
                        amount: 0,
                      },
                    ])
                  }
                  className="text-sm font-semibold text-blue-600"
                >
                  + Add Batch
                </button>
              </div>
              {(formik.values.batchAllocations || []).length === 0 ? (
                <p className="text-xs text-slate-500">
                  No batch allocations.
                </p>
              ) : (
                <div className="overflow-x-auto border rounded-lg">
                  <table className="w-full min-w-[900px] text-sm">
                    <thead>
                      <tr className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-600">
                        <th className="px-3 py-2 font-semibold">Batch</th>
                        <th className="px-3 py-2 font-semibold">Mfg Date</th>
                        <th className="px-3 py-2 font-semibold">
                          Expiry Date
                        </th>
                        <th className="px-3 py-2 font-semibold">Quantity</th>
                        <th className="px-3 py-2 font-semibold">Rate</th>
                        <th className="px-3 py-2 font-semibold">Per</th>
                        <th className="px-3 py-2 font-semibold">Amount</th>
                        <th className="px-3 py-2" />
                      </tr>
                    </thead>
                    <tbody>
                      {(formik.values.batchAllocations || []).map(
                        (row, index) => {
                          const updateBatch = (field, value) => {
                            const next = [...formik.values.batchAllocations];
                            next[index] = { ...next[index], [field]: value };
                            if (field === "quantity" || field === "rate") {
                              next[index].amount =
                                (Number(next[index].quantity) || 0) *
                                (Number(next[index].rate) || 0);
                            }
                            formik.setFieldValue("batchAllocations", next);
                          };
                          return (
                            <tr
                              key={index}
                              className="border-t border-gray-200 align-middle"
                            >
                              <td className="px-2 py-1">
                                <input
                                  className={`${inputClass} h-9`}
                                  placeholder="Batch *"
                                  value={row.batch}
                                  onChange={(e) =>
                                    updateBatch("batch", e.target.value)
                                  }
                                />
                              </td>
                              <td className="px-2 py-1">
                                <input
                                  className={`${inputClass} h-9`}
                                  type="date"
                                  aria-label="Mfg Date"
                                  value={row.mfgDate}
                                  onChange={(e) =>
                                    updateBatch("mfgDate", e.target.value)
                                  }
                                />
                              </td>
                              <td className="px-2 py-1">
                                <input
                                  className={`${inputClass} h-9`}
                                  type="date"
                                  aria-label="Expiry Date"
                                  value={row.expiryDate}
                                  onChange={(e) =>
                                    updateBatch("expiryDate", e.target.value)
                                  }
                                />
                              </td>
                              <td className="px-2 py-1">
                                <input
                                  className={`${inputClass} h-9`}
                                  type="number"
                                  min={0}
                                  placeholder="Quantity"
                                  value={row.quantity}
                                  onChange={(e) =>
                                    updateBatch("quantity", e.target.value)
                                  }
                                />
                              </td>
                              <td className="px-2 py-1">
                                <input
                                  className={`${inputClass} h-9`}
                                  type="number"
                                  min={0}
                                  step="0.01"
                                  placeholder="Rate"
                                  value={row.rate}
                                  onChange={(e) =>
                                    updateBatch("rate", e.target.value)
                                  }
                                />
                              </td>
                              <td className="px-2 py-1">
                                <input
                                  className={`${inputClass} h-9`}
                                  placeholder="Per (e.g. Pcs)"
                                  value={row.per}
                                  onChange={(e) =>
                                    updateBatch("per", e.target.value)
                                  }
                                />
                              </td>
                              <td className="px-2 py-1">
                                <input
                                  className={`${inputClass} h-9 bg-slate-50`}
                                  readOnly
                                  value={row.amount}
                                  aria-label="Amount"
                                />
                              </td>
                              <td className="px-2 py-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    formik.setFieldValue(
                                      "batchAllocations",
                                      formik.values.batchAllocations.filter(
                                        (_, i) => i !== index,
                                      ),
                                    )
                                  }
                                  className="text-sm font-semibold text-red-600"
                                >
                                  Remove
                                </button>
                              </td>
                            </tr>
                          );
                        },
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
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
              {isLoading || loading ? "Saving..." : mode === "edit" ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StockItemForm;
