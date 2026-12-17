import { Download, Printer } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect, useMemo, useRef } from "react";
import { toast } from "react-toastify";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import useReports from "../../../hooks/reports/useReports";
import Table from "../../../components/common/Table";
import Button from "../../../components/common/Button";
import BreadCrumb from "../../../components/common/BreadCrumb";
import { useTheme } from "../../../hooks/theme/useTheme";

const columns = [
  { field: "name", header: "Sales Person", sortable: true, body: (r) => r?.name || "—" },
  { field: "distributer", header: "Distributer", sortable: true, body: (r) => r?.distributer || "—" },
  { field: "Product", header: "Product", sortable: true, body: (r) => r?.Product || "—" },
  { field: "date", header: "Date", body: (r) => r?.date || "—" },
  { field: "noOfProduct", header: "No. of Products Sold", body: (r) => r?.noOfProduct ?? "—" },
  { field: "region", header: "Region", sortable: true, body: (r) => r?.region || "—" },
  { field: "company", header: "Company", sortable: true, body: (r) => r?.company || "—" },
];

const Reports = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { loading, fetchAllReports, allReport } = useReports();
  const pdfRef = useRef(null);

  useEffect(() => {
    fetchAllReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reports = useMemo(() => (Array.isArray(allReport) ? allReport : []), [allReport]);

  const handleDownloadPDF = async () => {
    const target = pdfRef.current;
    if (!target) {
      toast.error("Report content not found.");
      return;
    }
    const toastId = toast.loading("Generating PDF...");
    try {
      const canvas = await html2canvas(target, {
        scale: 1.8,
        useCORS: true,
        logging: false,
        imageTimeout: 0,
        allowTaint: true,
      });
      const imageData = canvas.toDataURL("image/jpeg", 0.7);
      const pdf = new jsPDF("l", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imageAspectRatio = canvas.width / canvas.height;
      const pdfAspectRatio = pdfWidth / pdfHeight;

      let finalWidth;
      let finalHeight;
      if (imageAspectRatio > pdfAspectRatio) {
        finalWidth = pdfWidth;
        finalHeight = pdfWidth / imageAspectRatio;
      } else {
        finalHeight = pdfHeight;
        finalWidth = pdfHeight * imageAspectRatio;
      }
      const x = (pdfWidth - finalWidth) / 2;
      const y = (pdfHeight - finalHeight) / 2;

      pdf.addImage(imageData, "JPEG", x, y, finalWidth, finalHeight);
      pdf.save("sales-reports.pdf");
      toast.update(toastId, {
        render: "PDF downloaded.",
        type: "success",
        isLoading: false,
        autoClose: 2500,
      });
    } catch {
      toast.update(toastId, {
        render: "Failed to generate PDF.",
        type: "error",
        isLoading: false,
        autoClose: 3000,
      });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const cardStyle = {
    backgroundColor: theme?.cardBg || "#FFFFFF",
    borderColor: theme?.cardBorder || "#E5EAF0",
  };

  return (
    <div className="space-y-4">
      <BreadCrumb paths={[{ label: "Reports" }]} />

      <div
        className="rounded-2xl border shadow-sm p-4 sm:p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        style={cardStyle}
      >
        <h1 className="text-xl sm:text-2xl font-bold" style={{ color: theme?.pageTitle || "#17365D" }}>
          All Reports
        </h1>
        <div className="flex flex-wrap gap-2">
          <Button
            label="View in Graph"
            variant="primary"
            onClick={() => navigate("/reports/sellsreports")}
          />
        </div>
      </div>

      <div ref={pdfRef} id="pdf-content" className="rounded-2xl border shadow-sm p-4 space-y-4" style={cardStyle}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold" style={{ color: theme?.headingColor || "#17365D" }}>
            Sales Reports
          </h2>
          <div className="flex flex-wrap gap-2 print:hidden">
            <button
              type="button"
              onClick={handleDownloadPDF}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-100 text-sm font-semibold text-rose-900 hover:bg-rose-200"
            >
              PDF <Download size={14} />
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-100 text-sm font-semibold text-emerald-900 hover:bg-emerald-200"
            >
              Print <Printer size={14} />
            </button>
          </div>
        </div>

        <Table
          data={reports}
          columns={columns}
          loading={loading}
          emptyMessage="No reports found."
        />
      </div>
    </div>
  );
};

export default Reports;
