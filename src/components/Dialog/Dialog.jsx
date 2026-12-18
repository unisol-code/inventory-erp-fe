import { Formik, Field, Form, ErrorMessage } from "formik";
import * as Yup from "yup";
import { IoMdClose } from "react-icons/io";
import useVendor from "../../hooks/vendor/useVendor";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import useProductManagement from "../../hooks/inventory/StockItem/useProductManagement";
import { useTender } from "../../hooks/tender/useTender";

const inputClass =
  "w-full h-10 px-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#56AAC5]/40 focus:border-[#56AAC5]";
const labelClass = "block text-sm font-semibold text-slate-700 mb-1";
const errorClass = "text-red-600 text-xs mt-1";

const Dialog = ({ openDialog, closeDialog, vendo }) => {
  const { createVendor, UpdatedVendrById, fetchVendorSrno, vendorsrNo } = useVendor();
  const { fetchStockName, stockName } = useTender();
  const { fetchProductTypes, productTypes } = useProductManagement();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!openDialog) return;
    fetchVendorSrno();
    fetchStockName();
    fetchProductTypes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openDialog]);

  if (!openDialog) return null;

  const validationSchema = Yup.object({
    date: Yup.date().required("Date is required").typeError("Enter a valid date"),
    vendorName: Yup.string()
      .required("Vendor Name is required")
      .min(3, "Vendor Name must be at least 3 characters"),
    contactNumber: Yup.string().when("_modifiedContactNumber", {
      is: true,
      then: () =>
        Yup.string()
          .required("Contact Number is required")
          .matches(/^[0-9]+$/, "Contact Number must contain only numbers")
          .min(10, "Contact Number must be at least 10 digits"),
    }),
    category: Yup.string().required("Category is required"),
    alternateNumber: Yup.string()
      .required("Alternate Number is required")
      .matches(/^[0-9]+$/, "Alternate Number must contain only numbers")
      .min(10, "Alternate Number must be at least 10 digits")
      .test(
        "unique-alternate-number",
        "Alternate Number must be different from Contact Number",
        function (value) {
          return value !== this.parent.contactNumber;
        }
      ),
    contactEmail: Yup.string().when("_modifiedContactEmail", {
      is: true,
      then: () =>
        Yup.string().required("Contact Email is required").email("Invalid email format"),
    }),
    alternateEmail: Yup.string()
      .required("Alternate Email is required")
      .email("Invalid email format")
      .test(
        "unique-alternate-email",
        "Alternate Email must be different from Contact Email",
        function (value) {
          return value !== this.parent.contactEmail;
        }
      ),
    productOrService: Yup.string().required("Product/Services is required"),
    productManufacture: Yup.string().required("Product Manufacture is required"),
    additionalInfo: Yup.string().required("Additional Information is required"),
    bankName: Yup.string().required("Bank Name is required"),
    branchName: Yup.string().required("Branch Name is required"),
    ifscCode: Yup.string()
      .required("IFSC Code is required")
      .matches(/^[A-Za-z]{4}[0-9]{7}$/, "Invalid IFSC Code"),
    bankingName: Yup.string().required("Banking Name is required"),
  });

  const existing = vendo?.vendor;
  const initialValues = {
    ...existing,
    _modifiedContactNumber: false,
    _modifiedContactEmail: false,
    vendorId: existing?.vendorId || vendorsrNo?.srNo || "",
    date: existing?.date ? String(existing.date).split("T")[0] : "",
    vendorName: existing?.vendorName || "",
    contactNumber: existing?.contactNumber || "",
    alternateNumber: existing?.alternateNumber || "",
    contactEmail: existing?.contactEmail || "",
    alternateEmail: existing?.alternateEmail || "",
    productOrService: existing?.productOrService || "",
    category: existing?.category || "",
    productManufacture: existing?.productManufacture || "",
    additionalInfo: existing?.additionalInfo || "",
    bankName: existing?.bankName || "",
    branchName: existing?.branchName || "",
    ifscCode: existing?.ifscCode || "",
    bankingName: existing?.bankingName || "",
  };

  const handleSubmit = async (values, { setErrors, setSubmitting: setFormSubmitting }) => {
    const submitValues = { ...values };
    delete submitValues._modifiedContactNumber;
    delete submitValues._modifiedContactEmail;

    if (existing) {
      delete submitValues._id;
      delete submitValues.vendorId;
      if (submitValues.contactNumber === existing.contactNumber) {
        delete submitValues.contactNumber;
      }
      if (submitValues.contactEmail === existing.contactEmail) {
        delete submitValues.contactEmail;
      }
    } else if (!values.vendorId) {
      delete submitValues.vendorId;
    }

    setSubmitting(true);
    setFormSubmitting(true);
    try {
      if (existing) {
        await UpdatedVendrById(existing._id, submitValues);
      } else {
        await createVendor(submitValues);
      }
      closeDialog();
    } catch (error) {
      const errorData = error?.response?.data;
      if (errorData && typeof errorData === "object") {
        const formikErrors = {};
        Object.keys(errorData).forEach((key) => {
          if (key in submitValues) formikErrors[key] = errorData[key];
        });
        if (Object.keys(formikErrors).length > 0) {
          setErrors(formikErrors);
        } else {
          toast.error(errorData.message || "Submission failed.");
        }
      } else {
        toast.error(error?.message || "Unexpected error during submission.");
      }
    } finally {
      setSubmitting(false);
      setFormSubmitting(false);
    }
  };

  const renderField = (name, label, type = "text", extra = {}) => (
    <div>
      <label htmlFor={name} className={labelClass}>
        {label}
      </label>
      <Field id={name} name={name} type={type} className={inputClass} {...extra} />
      <ErrorMessage name={name} component="div" className={errorClass} />
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vendor-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeDialog();
      }}
    >
      <div className="bg-white w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b bg-gradient-to-r from-[#E8F6FB] to-white shrink-0">
          <h2 id="vendor-dialog-title" className="text-lg sm:text-xl font-semibold text-slate-900">
            {existing ? "Update Vendor" : "Create / Add Vendor"}
          </h2>
          <button
            type="button"
            onClick={closeDialog}
            aria-label="Close dialog"
            className="p-1 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#56AAC5]"
          >
            <IoMdClose size={26} />
          </button>
        </div>

        <div className="overflow-y-auto px-5 sm:px-6 py-5">
          <Formik
            initialValues={initialValues}
            enableReinitialize
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
          >
            {({ setFieldValue }) => (
              <Form className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(existing || vendorsrNo) && (
                    <div>
                      <label htmlFor="vendorId" className={labelClass}>
                        Vendor ID
                      </label>
                      <Field
                        id="vendorId"
                        name="vendorId"
                        type="text"
                        disabled
                        value={existing?.vendorId || vendorsrNo?.srNo || ""}
                        className={`${inputClass} bg-slate-100 text-slate-500`}
                      />
                    </div>
                  )}
                  {renderField("date", "Date", "date")}
                </div>

                {renderField("vendorName", "Vendor Name")}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contactNumber" className={labelClass}>
                      Contact Number
                    </label>
                    <Field
                      id="contactNumber"
                      name="contactNumber"
                      type="text"
                      inputMode="numeric"
                      className={inputClass}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (/^\d*$/.test(value) && value.length <= 10) {
                          setFieldValue("contactNumber", value);
                          setFieldValue("_modifiedContactNumber", true);
                        }
                      }}
                    />
                    <ErrorMessage name="contactNumber" component="div" className={errorClass} />
                  </div>
                  <div>
                    <label htmlFor="alternateNumber" className={labelClass}>
                      Alternate Number
                    </label>
                    <Field
                      id="alternateNumber"
                      name="alternateNumber"
                      type="text"
                      inputMode="numeric"
                      className={inputClass}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (/^\d*$/.test(value) && value.length <= 10) {
                          setFieldValue("alternateNumber", value);
                        }
                      }}
                    />
                    <ErrorMessage name="alternateNumber" component="div" className={errorClass} />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contactEmail" className={labelClass}>
                      Contact Email
                    </label>
                    <Field
                      id="contactEmail"
                      name="contactEmail"
                      type="email"
                      className={inputClass}
                      onChange={(e) => {
                        setFieldValue("contactEmail", e.target.value);
                        setFieldValue("_modifiedContactEmail", true);
                      }}
                    />
                    <ErrorMessage name="contactEmail" component="div" className={errorClass} />
                  </div>
                  {renderField("alternateEmail", "Alternate Email", "email")}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="productOrService" className={labelClass}>
                      Product/Services
                    </label>
                    <Field id="productOrService" name="productOrService" as="select" className={inputClass}>
                      <option value="" disabled>
                        Select Product/Service
                      </option>
                      {stockName?.products?.map((type, index) => (
                        <option key={index} value={type}>
                          {type}
                        </option>
                      ))}
                    </Field>
                    <ErrorMessage name="productOrService" component="div" className={errorClass} />
                  </div>
                  <div>
                    <label htmlFor="category" className={labelClass}>
                      Category
                    </label>
                    <Field id="category" name="category" as="select" className={inputClass}>
                      <option value="" disabled>
                        Select a Category
                      </option>
                      {productTypes?.productTypes?.map((type, index) => (
                        <option key={index} value={type}>
                          {type}
                        </option>
                      ))}
                    </Field>
                    <ErrorMessage name="category" component="div" className={errorClass} />
                  </div>
                </div>

                {renderField("productManufacture", "Product Manufacture")}
                {renderField("additionalInfo", "Additional Information")}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {renderField("bankName", "Bank Name")}
                  {renderField("branchName", "Branch Name")}
                  {renderField("ifscCode", "IFSC Code")}
                  {renderField("bankingName", "Banking Name")}
                </div>

                <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4 border-t">
                  <button
                    type="button"
                    onClick={closeDialog}
                    className="px-5 py-2.5 rounded-lg border border-slate-300 font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 rounded-lg bg-[#3D9DB8] font-semibold text-white hover:bg-[#328FA9] disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {submitting ? "Saving..." : existing ? "Update" : "Add Vendor"}
                  </button>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      </div>
    </div>
  );
};

export default Dialog;
