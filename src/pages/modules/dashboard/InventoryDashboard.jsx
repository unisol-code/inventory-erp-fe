import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { GoAlert } from "react-icons/go";
import Horizontal3DBarGraph from "../../../components/common/3DbarGraph";
import Pagination from "../../../components/common/Pagination";
import Table from "../../../components/common/Table";
import FilterByDateRange from "../../../components/common/FilterByDateRange";
import AddNewProductDialog from "../../../components/Dialog/AddNewProductDialog";
import AddNewPurchaseDialog from "../../../components/Dialog/AddNewPurchaseDialog";
import PieChart from "../../../components/common/DonutPieChart";
import totalInventoryIcon from "../../../assets/icons/rupees.png";
import totalOrders from "../../../assets/icons/total orders.png";
import pendingOrders from "../../../assets/icons/pending orders.png";
import recentOrdersLogo from "../../../assets/icons/recent orders.png";
import replenishmentActionsLogo from "../../../assets/icons/replenishment actions.jpg";
import useDashboard from "../../../hooks/dashboard/useDashboard";
import { useTheme } from "../../../hooks/theme/useTheme";
import useProductManagement from "../../../hooks/inventory/StockItem/useProductManagement";

const EMPTY_FILTERS = { fromDate: "", toDate: "" };

const formatValue = (value) => {
  if (value === undefined || value === null || value === "") return "—";
  return value;
};

const productColumns = [
  { field: "srNo", header: "Product Id", minWidth: "90px" },
  { field: "productName", header: "Product Name", minWidth: "160px" },
  { field: "quantity", header: "Quantity", minWidth: "90px" },
  { field: "date", header: "Date", minWidth: "110px" },
  { field: "companyPrice", header: "Price", minWidth: "90px" },
];

const quotationColumns = [
  { key: "quotationNo", label: "Quotation ID", align: "center" },
  { key: "quotationDate", label: "Date", align: "center" },
  { key: "productName", label: "Product Name", align: "center" },
  { key: "quantity", label: "Quantity", align: "center" },
  { key: "companyAddress", label: "Location", align: "center" },
];

const tenderColumns = [
  { key: "tenderID", label: "Tender ID", align: "center" },
  { key: "issueDate", label: "Date", align: "center" },
  { key: "stockName", label: "Product Name", align: "center" },
  { key: "quantity", label: "Quantity", align: "center" },
  { key: "location", label: "Location", align: "center" },
];

const InventoryDashboard = () => {
  const navigate = useNavigate();
  const { switchTheme, theme } = useTheme();
  const primaryColor = theme?.buttonPrimary || theme?.primaryColor || "#4FA8E5";
  const accentColor = theme?.accentColor || "#1C5CD6";

  const [timeframe, setTimeframe] = useState("Monthly");
  const [selectedCompanyName, setSelectedCompanyName] = useState(
    sessionStorage.getItem("selectedCompanyName") || ""
  );
  const [activities, setActivities] = useState("latestTenders");
  const [graphToggle, setGraphToggle] = useState("inventoryLevels");
  const [productPage, setProductPage] = useState(1);
  const [productLimit, setProductLimit] = useState(10);
  const [quotationPage, setQuotationPage] = useState(1);
  const [quotationLimit, setQuotationLimit] = useState(5);
  const [tenderPage, setTenderPage] = useState(1);
  const [tenderLimit, setTenderLimit] = useState(5);
  const [isAddProductDialogOpen, setIsAddProductDialogOpen] = useState(false);
  const [isAddPurchaseDialogOpen, setIsAddPurchaseDialogOpen] = useState(false);
  const [, setTotalOrderFilters] = useState(EMPTY_FILTERS);
  const [, setRecentOrderFilters] = useState(EMPTY_FILTERS);
  const [, setLowInventoryFilters] = useState(EMPTY_FILTERS);
  const [, setReplenishmentFilters] = useState(EMPTY_FILTERS);

  const {
    fetchAllCompany,
    fetchTotalInventoryValue,
    fetchTotalOrder,
    fetchRecentOrders,
    fetchReplenishmentActions,
    fetchLowInventoryProduct,
    fetchLatestQuotation,
    fetchLatestTender,
    allCompany,
    totalInventoryValue,
    totalOrder,
    recentOrders,
    replenishmentActions,
    lowInventoryProduct,
    latestQuotation,
    latestTender,
  } = useDashboard();
  const { fetchAllProducts, allProducts } = useProductManagement();

  useEffect(() => {
    fetchTotalOrder(EMPTY_FILTERS);
    fetchRecentOrders(EMPTY_FILTERS);
    fetchReplenishmentActions(EMPTY_FILTERS);
    fetchLowInventoryProduct(EMPTY_FILTERS);
    fetchLatestQuotation(quotationPage, quotationLimit);
    fetchLatestTender(tenderPage, tenderLimit);
    fetchAllProducts(productPage, productLimit);
    fetchAllCompany();
    fetchTotalInventoryValue();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-select the logged-in company and apply its theme
  useEffect(() => {
    if (!allCompany || allCompany.length === 0) return;
    const loggedInCompanyId = sessionStorage.getItem("selectedCompanyId");
    const loggedInCompanyName = sessionStorage.getItem("selectedCompanyName");
    if (loggedInCompanyId && loggedInCompanyName) {
      const matchedCompany = allCompany.find(
        (c) => c._id === loggedInCompanyId || c.name === loggedInCompanyName
      );
      if (matchedCompany) {
        sessionStorage.setItem("theme", matchedCompany.name);
        sessionStorage.setItem("companyId", matchedCompany._id);
        sessionStorage.setItem("companyName", matchedCompany.name);
        sessionStorage.setItem("selectedCompanyId", matchedCompany._id);
        sessionStorage.setItem("selectedCompanyName", matchedCompany.name);
        setSelectedCompanyName(matchedCompany.name);
        switchTheme(matchedCompany.name);
      }
    }
  }, [allCompany, switchTheme]);

  const handleCompanySelect = (e) => {
    const selectedOption = e.target.options[e.target.selectedIndex];
    const newCompanyId = selectedOption.id || selectedOption.dataset.id;
    const newCompanyName = e.target.value;
    sessionStorage.setItem("theme", newCompanyName);
    sessionStorage.setItem("companyId", newCompanyId);
    sessionStorage.setItem("companyName", newCompanyName);
    sessionStorage.setItem("selectedCompanyId", newCompanyId);
    sessionStorage.setItem("selectedCompanyName", newCompanyName);
    setSelectedCompanyName(newCompanyName);
    switchTheme(newCompanyName);
    // Refresh dashboard data for the newly selected company
    fetchTotalOrder(EMPTY_FILTERS);
    fetchRecentOrders(EMPTY_FILTERS);
    fetchReplenishmentActions(EMPTY_FILTERS);
    fetchLowInventoryProduct(EMPTY_FILTERS);
    fetchLatestQuotation(quotationPage, quotationLimit);
    fetchLatestTender(tenderPage, tenderLimit);
    fetchAllProducts(productPage, productLimit);
    fetchTotalInventoryValue();
  };

  const handleFilterChange = (filterName, selectedDates) => {
    const update = (setter, fetcher) => {
      const next = { ...EMPTY_FILTERS, ...selectedDates };
      setter(next);
      fetcher(next);
    };
    if (filterName === "totalOrder") update(setTotalOrderFilters, fetchTotalOrder);
    if (filterName === "recentOrder") update(setRecentOrderFilters, fetchRecentOrders);
    if (filterName === "lowInventoryProduct")
      update(setLowInventoryFilters, fetchLowInventoryProduct);
    if (filterName === "replenishmentActions")
      update(setReplenishmentFilters, fetchReplenishmentActions);
  };
  const handleActivities = (value) => setActivities(value);

  const onPageChange = async (data) => {
    if (activities === "latestQuotations") {
      setQuotationPage(data);
      await fetchLatestQuotation(data, quotationLimit);
    } else {
      setTenderPage(data);
      await fetchLatestTender(data, tenderLimit);
    }
  };

  const onItemsPerPageChange = async (data) => {
    if (activities === "latestQuotations") {
      setQuotationPage(1);
      setQuotationLimit(data);
      await fetchLatestQuotation(1, data);
    } else {
      setTenderPage(1);
      setTenderLimit(data);
      await fetchLatestTender(1, data);
    }
  };

  const onProductPageChange = (data) => {
    setProductPage(data);
    fetchAllProducts(data, productLimit);
  };

  const onProductItemsPerPageChange = (data) => {
    setProductPage(1);
    setProductLimit(data);
    fetchAllProducts(1, data);
  };

  const statCards = [
    {
      key: "inventory",
      label: "Total Inventory Value",
      value: totalInventoryValue?.totalValue,
      icon: (
        <img src={totalInventoryIcon} alt="" className="h-8 w-8 object-cover" />
      ),
    },
    {
      key: "orders",
      label: "Total Orders",
      value: totalOrder?.totalOrder,
      icon: <img src={totalOrders} alt="" className="h-8 w-8 object-cover" />,
      filter: "totalOrder",
    },
    {
      key: "pending",
      label: "Pending Orders",
      value: null,
      icon: <img src={pendingOrders} alt="" className="h-8 w-8 object-cover" />,
    },
    {
      key: "recent",
      label: "Recent Orders",
      value: recentOrders?.data,
      icon: <img src={recentOrdersLogo} alt="" className="h-8 w-8 object-cover" />,
      filter: "recentOrder",
    },
    {
      key: "low",
      label: "Low Stock Alerts",
      value: lowInventoryProduct?.data,
      icon: <GoAlert className="h-8 w-8 text-red-600" aria-hidden="true" />,
      filter: "lowInventoryProduct",
    },
    {
      key: "replenish",
      label: "Replenishment Actions",
      value: replenishmentActions?.replenishablestock,
      icon: <img src={replenishmentActionsLogo} alt="" className="h-8 w-8 object-cover" />,
      filter: "replenishmentActions",
    },
  ];

  const activeColumns =
    activities === "latestTenders" ? tenderColumns : quotationColumns;
  const activityRows =
    (activities === "latestTenders" ? latestTender?.data?.tenders : latestQuotation?.data) ||
    [];

  const toggleClass = (active) =>
    `px-4 h-8 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
      active ? "text-white shadow-sm" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
    }`;

  const cardStyle = {
    backgroundColor: theme?.cardBg || "#FFFFFF",
    borderColor: theme?.cardBorder || "#E5EAF0",
  };

  return (
    <div className="space-y-4 pb-4">
      {/* Page header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold" style={{ color: theme?.pageTitle || "#17365D" }}>
            Inventory Dashboard
          </h1>
          <p className="text-sm font-medium" style={{ color: theme?.pageDescription || "#64748B" }}>
            Hi, Welcome!
          </p>
        </div>
        <div className="w-full sm:w-auto">
          <label htmlFor="companyList" className="block text-xs font-medium text-slate-600 mb-1">
            Company
          </label>
          <select
            id="companyList"
            name="companyList"
            className="w-full sm:w-56 h-11 px-3 rounded-xl border text-sm focus:outline-none focus:ring-2"
            style={{
              backgroundColor: theme?.inputBg || "#FFFFFF",
              borderColor: theme?.inputBorder || "#CBD5E1",
              color: theme?.inputText || "#334155",
            }}
            onChange={handleCompanySelect}
            value={selectedCompanyName}
          >
            <option value="" disabled>
              Select Company
            </option>
            {allCompany?.map((c) => (
              <option key={c?._id} id={c?._id} data-id={c?._id} value={c?.name}>
                {c?.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-3">
        {statCards.map((card) => (
          <div
            key={card.key}
            className="relative flex flex-col items-center gap-1 rounded-xl border p-4 shadow-sm"
            style={cardStyle}
          >
            {card.icon}
            <h3 className="text-xs font-semibold text-center text-slate-600">{card.label}</h3>
            <h2
              className="text-xl font-bold break-all text-center"
              style={{ color: theme?.headingColor || "#17365D" }}
            >
              {formatValue(card.value)}
            </h2>
            {card.filter && (
              <FilterByDateRange filterName={card.filter} onFilterChange={handleFilterChange} />
            )}
          </div>
        ))}
      </div>

      {/* Visualizations + quick actions */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-3">
        <div className="xl:col-span-3 flex flex-col">
          <p className="text-sm font-medium text-slate-500 mb-1">Data Visualizations</p>
          <div
            className="relative rounded-xl border p-3 pt-14 flex-1 min-h-[300px]"
            style={{ ...cardStyle, borderColor: theme?.cardBorder || "#E5EAF0" }}
          >
            <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                className={toggleClass(graphToggle === "inventoryLevels")}
                style={graphToggle === "inventoryLevels" ? { backgroundColor: primaryColor } : undefined}
                onClick={() => setGraphToggle("inventoryLevels")}
              >
                Inventory Levels
              </button>
              <button
                type="button"
                className={toggleClass(graphToggle === "orderTrends")}
                style={graphToggle === "orderTrends" ? { backgroundColor: primaryColor } : undefined}
                onClick={() => setGraphToggle("orderTrends")}
              >
                Order Trends
              </button>
              <span className="flex-1" />
              <label htmlFor="timeframe" className="sr-only">
                Timeframe
              </label>
              <select
                id="timeframe"
                className="rounded-lg h-8 px-2 text-xs border bg-white"
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
              >
                <option value="Monthly">Monthly</option>
                <option value="Yearly">Yearly</option>
              </select>
            </div>
            <div className="h-[260px] w-full">
              <Horizontal3DBarGraph />
            </div>
          </div>
        </div>

        <div className="xl:col-span-2 flex flex-col">
          <p className="text-sm font-medium text-slate-500 mb-1">Quick Actions</p>
          <div className="rounded-xl border p-3 shadow-sm flex flex-col gap-3 flex-1" style={cardStyle}>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium"
                onClick={() => setIsAddProductDialogOpen(true)}
              >
                Add New Product
              </button>
              <button
                type="button"
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium"
                onClick={() => setIsAddPurchaseDialogOpen(true)}
              >
                Create New Order
              </button>
              <span className="flex-1" />
              <button
                type="button"
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-white"
                style={{ backgroundColor: accentColor }}
                onClick={() => navigate("/reports/sellsreports")}
              >
                Generate Report
              </button>
            </div>
            {isAddProductDialogOpen && (
              <AddNewProductDialog onClose={() => setIsAddProductDialogOpen(false)} />
            )}
            {isAddPurchaseDialogOpen && (
              <AddNewPurchaseDialog onClose={() => setIsAddPurchaseDialogOpen(false)} />
            )}
            <div className="max-h-[240px] overflow-auto">
              <Table columns={productColumns} data={allProducts?.products || []} />
            </div>
            <Pagination
              currentPage={allProducts?.pagination?.currentPage || 1}
              totalPages={allProducts?.pagination?.totalPages || 1}
              totalItems={allProducts?.pagination?.totalItems || (allProducts?.products?.length || 0)}
              itemsPerPage={productLimit}
              onPageChange={onProductPageChange}
              onItemsPerPageChange={onProductItemsPerPageChange}
            />
          </div>
        </div>
      </div>

      {/* Activities */}
      <p className="text-sm font-medium text-slate-500">Activities</p>
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-3">
        <div
          className="xl:col-span-3 rounded-xl border shadow-sm flex flex-col min-w-0"
          style={cardStyle}
        >
          <div className="px-4 py-3 flex flex-wrap items-center gap-2 border-b">
            <button
              type="button"
              className={toggleClass(activities === "latestTenders")}
              style={activities === "latestTenders" ? { backgroundColor: primaryColor } : undefined}
              onClick={() => handleActivities("latestTenders")}
            >
              Latest Tenders
            </button>
            <button
              type="button"
              className={toggleClass(activities === "latestQuotations")}
              style={activities === "latestQuotations" ? { backgroundColor: primaryColor } : undefined}
              onClick={() => handleActivities("latestQuotations")}
            >
              Latest Quotations
            </button>
          </div>

          <div className="overflow-x-auto max-h-[320px] overflow-y-auto p-2">
            <table className="border-collapse w-full min-w-[640px]">
              <thead>
                <tr className="border-b-2 border-slate-200">
                  {activeColumns.map((column) => (
                    <th
                      key={column.key}
                      scope="col"
                      align={column.align || "left"}
                      className="px-2 py-2 text-xs font-medium text-slate-500 whitespace-nowrap"
                    >
                      {column.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {activityRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={activeColumns.length}
                      className="py-10 text-center text-sm text-slate-500"
                    >
                      No records found.
                    </td>
                  </tr>
                ) : (
                  activityRows.map((row, index) => (
                    <tr key={index} className="border-b border-slate-100">
                      {activeColumns.map((column) => {
                        let content = row[column.key];
                        if (
                          (column.key === "productName" || column.key === "quantity") &&
                          Array.isArray(row?.products)
                        ) {
                          content = (
                            <ul className="relative py-1">
                              {row.products.slice(0, 3).map((product, k) => (
                                <li key={k}>{product[column.key]}</li>
                              ))}
                              {row.products.length > 3 && (
                                <li className="font-medium text-blue-600">
                                  + {row.products.length - 3} more
                                </li>
                              )}
                            </ul>
                          );
                        } else if (
                          (column.key === "stockName" || column.key === "quantity") &&
                          Array.isArray(row?.stockItems)
                        ) {
                          content = (
                            <ul className="relative py-1">
                              {row.stockItems.slice(0, 2).map((item, k) => (
                                <li key={k}>{item[column.key]}</li>
                              ))}
                              {row.stockItems.length > 2 && (
                                <li className="font-medium text-blue-600">
                                  + {row.stockItems.length - 2} more
                                </li>
                              )}
                            </ul>
                          );
                        }
                        return (
                          <td
                            key={column.key}
                            align={column.align || "left"}
                            className="text-xs px-2 py-2 align-top"
                          >
                            {content || "—"}
                          </td>
                        );
                      })}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={
              activities === "latestTenders"
                ? latestTender?.data?.pagination?.currentPage || 1
                : latestQuotation?.currentPage || 1
            }
            totalPages={
              activities === "latestTenders"
                ? latestTender?.data?.pagination?.totalPages || 1
                : latestQuotation?.totalPages || 1
            }
            totalItems={
              activities === "latestTenders"
                ? latestTender?.data?.pagination?.totalItems || activityRows.length
                : latestQuotation?.totalItems || activityRows.length
            }
            itemsPerPage={activities === "latestTenders" ? tenderLimit : quotationLimit}
            onPageChange={onPageChange}
            onItemsPerPageChange={onItemsPerPageChange}
          />
        </div>

        <div className="rounded-xl border shadow-sm flex flex-col min-h-[340px]" style={cardStyle}>
          <h2
            className="font-semibold text-base sm:text-lg px-4 pt-4 pb-2"
            style={{ color: theme?.headingColor || "#17365D" }}
          >
            Warehouse Utilization
          </h2>
          <div className="flex-1 min-h-[280px] w-full">
            <PieChart />
          </div>
        </div>
      </div>
    </div>
  );
};

export default InventoryDashboard;
