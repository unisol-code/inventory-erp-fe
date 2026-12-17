import { useEffect, useState } from "react";
import { MdAddCircleOutline } from "react-icons/md";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  LabelList,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import AddNewWarehouse from "../../../components/Dialog/AddNewWarehouse";
import AllInventoryManagement from "../../../components/Dialog/AllInventoryManagement";
import AllOrders from "../../../components/Dialog/AllOrders";
import AllShipmentList from "../../../components/Dialog/AllShipmentList";
import useWarehouseManagement from "../../../hooks/warehouseManagement/useWarehouseManagement";
import BreadCrumb from "../../../components/common/BreadCrumb";
import { useTheme } from "../../../hooks/theme/useTheme";

const orderTrendData = [
  { name: "Mon", orders: 12 },
  { name: "Tue", orders: 18 },
  { name: "Wed", orders: 15 },
  { name: "Thu", orders: 22 },
  { name: "Fri", orders: 19 },
  { name: "Sat", orders: 9 },
  { name: "Sun", orders: 6 },
];

const shipmentPieData = [
  { name: "Pending", value: 5 },
  { name: "In-Transit", value: 12 },
  { name: "Delivered", value: 45 },
];
const PIE_COLORS = ["#F59E0B", "#3B82F6", "#10B981"];

const inventoryColumns = [
  { key: "productName", label: "Item Name", minWidth: 60, align: "center" },
  { key: "quantity", label: "Quantity", minWidth: 60, align: "center" },
  { key: "status", label: "Status", minWidth: 60, align: "center" },
];

const ordersColumns = [
  { key: "orderId", label: "Order Id", minWidth: 60, align: "center" },
  { key: "customerName", label: "Customer Name", minWidth: 60, align: "center" },
  { key: "orderDate", label: "Order Date", minWidth: 60, align: "center" },
  { key: "status", label: "Status", minWidth: 60, align: "center" },
  { key: "totalItems", label: "Total Items", minWidth: 60, align: "center" },
];

const shipmentColumns = [
  { key: "trackingId", label: "Tracking ID", minWidth: 60, align: "center" },
  { key: "destination", label: "Destination", minWidth: 60, align: "center" },
  { key: "shipmentDate", label: "Shipment Date", minWidth: 60, align: "center" },
  { key: "status", label: "Status", minWidth: 60, align: "center" },
  { key: "totalItems", label: "Total Items", minWidth: 60, align: "center" },
];

const WarehouseManagement = () => {
  const { theme } = useTheme();
  const [warehouse, setWarehouse] = useState(false);
  const [allInventory, setAllInventory] = useState(false);
  const [allOrder, setAllOrder] = useState(false);
  const [allShipment, setAllShipment] = useState(false);
  const [warehouseType, setWarehouseType] = useState("");

  const {
    loading,
    fetchAllWareHouses,
    allWareHouse,
    fetchinventoryManagement,
    inventoryManagement,
    fetchOrdersAndShipmentsTypes,
    ordersAndShipments,
    fetchWarehouseInventoryStats,
    inventoryLevel,
  } = useWarehouseManagement();

  useEffect(() => {
    fetchAllWareHouses();
    fetchinventoryManagement();
    fetchOrdersAndShipmentsTypes();
    fetchWarehouseInventoryStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectChange = (e) => {
    const selectedValue = e.target.value;
    setWarehouseType(selectedValue);
    fetchWarehouseInventoryStats(selectedValue);
  };

  const stats = inventoryLevel?.stats || {};
  const barData = [
    { name: "Low Stock", value: stats.lowStock ?? 0 },
    { name: "High Stock", value: stats.highStock ?? 0 },
    { name: "Out of Stock", value: stats.outOfStock ?? 0 },
  ];
  const barColors = ["#5DADE2", "#58D68D", "#EC7063"];

  const orderRows = ordersAndShipments?.data?.ordersandshipments || [];
  // The backend has no shipment-list endpoint yet, so this list stays empty.
  const shipmentRows = [];
  const inventoryRows = inventoryManagement?.data || [];

  const cardStyle = {
    backgroundColor: theme?.cardBg || "#FFFFFF",
    borderColor: theme?.cardBorder || "#E5EAF0",
  };

  return (
    <div className="space-y-4">
      <BreadCrumb paths={[{ label: "Warehouse Management" }]} />

      <div
        className="rounded-2xl border shadow-sm p-4 sm:px-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
        style={cardStyle}
      >
        <h1 className="text-xl sm:text-2xl font-bold" style={{ color: theme?.pageTitle || "#17365D" }}>
          Warehouse Management
        </h1>
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
          <div className="flex items-center gap-2">
            <label htmlFor="warehouse-select" className="text-sm font-semibold text-slate-700">
              Warehouse:
            </label>
            <select
              id="warehouse-select"
              value={warehouseType}
              onChange={handleSelectChange}
              className="h-9 min-w-[160px] px-3 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#56AAC5]/40"
            >
              <option value="">Select Warehouse</option>
              {allWareHouse?.wareHouses?.map((item, index) => (
                <option key={item._id || index} value={item.warehouseName || item}>
                  {item.warehouseName || item}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => setWarehouse(true)}
            className="flex items-center justify-center gap-2 h-9 px-4 border border-[#BDC3C9] rounded-lg text-sm font-semibold text-[#1783A8] hover:bg-slate-50"
          >
            <MdAddCircleOutline size={16} /> New Warehouse
          </button>
        </div>
        {warehouse && <AddNewWarehouse onClose={() => setWarehouse(false)} />}
      </div>

      {/* Analytics cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div className="rounded-2xl border shadow-sm p-4 min-w-0" style={cardStyle}>
          <h2 className="text-sm font-semibold" style={{ color: theme?.headingColor || "#17365D" }}>
            Current Inventory Levels
          </h2>
          <div className="mt-2 rounded-lg bg-slate-50 px-3 py-2 flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-600">
            <p>Total Items - {stats.totalItems ?? "—"} items</p>
            <p>Low Stock - {stats.lowStock ?? "—"} items</p>
            <p>High Stock - {stats.highStock ?? "—"} items</p>
            <p>Out Of Stock - {stats.outOfStock ?? "—"} items</p>
          </div>
          <p className="text-xs font-semibold text-slate-500 mt-4 mb-2">
            Inventory Distribution by Stock Level
          </p>
          <div className="w-full h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" name="Items">
                  {barData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={barColors[index]} />
                  ))}
                  <LabelList dataKey="value" position="top" style={{ fontSize: 11 }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border shadow-sm p-4 min-w-0" style={cardStyle}>
          <h2 className="text-sm font-semibold" style={{ color: theme?.headingColor || "#17365D" }}>
            Order Status
          </h2>
          <div className="mt-2 rounded-lg bg-slate-50 px-3 py-2 flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-600">
            <p>Total Orders - {ordersAndShipments?.stats?.totalOrders ?? orderRows.length}</p>
            <p>Pending - {ordersAndShipments?.stats?.pendingOrders ?? "—"}</p>
            <p>Completed - {ordersAndShipments?.stats?.completedOrders ?? "—"}</p>
          </div>
          <p className="text-xs font-semibold text-slate-500 mt-4 mb-2">
            Daily Order Trends for the Month
          </p>
          <div className="w-full h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={orderTrendData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="orders"
                  name="Orders"
                  stroke="#8884d8"
                  strokeWidth={2}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border shadow-sm p-4 min-w-0" style={cardStyle}>
          <h2 className="text-sm font-semibold" style={{ color: theme?.headingColor || "#17365D" }}>
            Tracking Item Status
          </h2>
          <div className="mt-2 rounded-lg bg-slate-50 px-3 py-2 flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-600">
            <p>Total Shipments - {shipmentRows.length}</p>
            <p>Pending - —</p>
            <p>Delivered - —</p>
          </div>
          <p className="text-xs font-semibold text-slate-500 mt-4 mb-2">
            Distribution of Shipment Status
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 py-2">
            <PieChart width={160} height={160}>
              <Pie
                data={shipmentPieData}
                cx={80}
                cy={80}
                innerRadius={42}
                outerRadius={72}
                fill="#8884d8"
                paddingAngle={4}
                dataKey="value"
              >
                {shipmentPieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                ))}
              </Pie>
            </PieChart>
            <div className="flex flex-col gap-2">
              {shipmentPieData.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-2">
                  <span
                    className="inline-block w-3 h-3 rounded-sm"
                    style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}
                  />
                  <span className="text-xs font-medium text-slate-700">
                    {entry.name} ({entry.value})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tables */}
      <div className="rounded-2xl border shadow-sm p-4 space-y-5" style={cardStyle}>
        {/* Inventory */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <h3 className="text-sm font-semibold" style={{ color: theme?.headingColor || "#17365D" }}>
              Inventory Management
            </h3>
            <button
              type="button"
              onClick={() => setAllInventory(true)}
              className="text-blue-600 text-xs font-medium hover:underline"
            >
              See All &raquo;
            </button>
          </div>
          <div className="overflow-x-auto rounded-lg bg-slate-50 p-2">
            <table className="w-full min-w-[520px] text-sm">
              <thead className="border-b-2 border-slate-200 text-left text-slate-500">
                <tr>
                  <th className="px-3 py-2 font-medium">Item Name</th>
                  <th className="px-3 py-2 font-medium">Quantity</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {loading && inventoryRows.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-3 py-6 text-center text-slate-500">
                      Loading...
                    </td>
                  </tr>
                ) : inventoryRows.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-3 py-6 text-center text-slate-500">
                      No inventory records found.
                    </td>
                  </tr>
                ) : (
                  inventoryRows.slice(0, 5).map((item, index) => (
                    <tr key={index} className="border-b border-slate-200">
                      <td className="px-3 py-2">{item.productName || "—"}</td>
                      <td className="px-3 py-2">{item.quantity ?? "—"}</td>
                      <td className="px-3 py-2">{item.status || "—"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {allInventory && (
            <AllInventoryManagement
              data={inventoryManagement?.data}
              columns={inventoryColumns}
              onClose={() => setAllInventory(false)}
            />
          )}
        </div>

        {/* Orders */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <h3 className="text-sm font-semibold" style={{ color: theme?.headingColor || "#17365D" }}>
              Orders and Shipments
            </h3>
            <button
              type="button"
              onClick={() => setAllOrder(true)}
              className="text-blue-600 text-xs font-medium hover:underline"
            >
              See All &raquo;
            </button>
          </div>
          <div className="overflow-x-auto rounded-lg bg-slate-50 p-2">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="border-b-2 border-slate-200 text-left text-slate-500">
                <tr>
                  <th className="px-3 py-2 font-medium">Order ID</th>
                  <th className="px-3 py-2 font-medium">Customer Name</th>
                  <th className="px-3 py-2 font-medium">Order Date</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="px-3 py-2 font-medium">Total Items</th>
                </tr>
              </thead>
              <tbody>
                {orderRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-3 py-6 text-center text-slate-500">
                      No orders found.
                    </td>
                  </tr>
                ) : (
                  orderRows.slice(0, 5).map((item, index) => (
                    <tr key={index} className="border-b border-slate-200">
                      <td className="px-3 py-2">{item.orderId || "—"}</td>
                      <td className="px-3 py-2">{item.customerName || "—"}</td>
                      <td className="px-3 py-2">
                        {item.orderDate ? String(item.orderDate).split("T")[0] : "—"}
                      </td>
                      <td className="px-3 py-2">{item.status || "—"}</td>
                      <td className="px-3 py-2">{item.totalItems ?? "—"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {allOrder && (
            <AllOrders
              data={orderRows}
              columns={ordersColumns}
              onClose={() => setAllOrder(false)}
            />
          )}
        </div>

        {/* Shipments */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <h3 className="text-sm font-semibold" style={{ color: theme?.headingColor || "#17365D" }}>
              Shipment List
            </h3>
            <button
              type="button"
              onClick={() => setAllShipment(true)}
              className="text-blue-600 text-xs font-medium hover:underline"
            >
              See All &raquo;
            </button>
          </div>
          <div className="overflow-x-auto rounded-lg bg-slate-50 p-2">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="border-b-2 border-slate-200 text-left text-slate-500">
                <tr>
                  <th className="px-3 py-2 font-medium">Tracking ID</th>
                  <th className="px-3 py-2 font-medium">Destination</th>
                  <th className="px-3 py-2 font-medium">Shipment Date</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="px-3 py-2 font-medium">Total Items</th>
                </tr>
              </thead>
              <tbody>
                {shipmentRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-3 py-6 text-center text-slate-500">
                      No shipments found.
                    </td>
                  </tr>
                ) : (
                  shipmentRows.slice(0, 5).map((item, index) => (
                    <tr key={item._id || index} className="border-b border-slate-200">
                      <td className="px-3 py-2">{item.trackingId || "—"}</td>
                      <td className="px-3 py-2">{item.destination || "—"}</td>
                      <td className="px-3 py-2">
                        {item.shipmentDate ? String(item.shipmentDate).split("T")[0] : "—"}
                      </td>
                      <td className="px-3 py-2">{item.status || "—"}</td>
                      <td className="px-3 py-2">{item.totalItems ?? "—"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {allShipment && (
            <AllShipmentList
              data={shipmentRows}
              columns={shipmentColumns}
              onClose={() => setAllShipment(false)}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default WarehouseManagement;
