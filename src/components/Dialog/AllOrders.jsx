import { useEffect, useState } from "react";
import Table from "../common/Table";
import { IoMdClose } from "react-icons/io";
import useWarehouseManagement from "../../hooks/warehouseManagement/useWarehouseManagement";
import Pagination from "../../components/common/Pagination";

const AllOrders = ({ data, columns, onClose }) => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const { fetchOrdersAndShipmentsTypes, ordersAndShipments } = useWarehouseManagement();

  useEffect(() => {
    fetchOrdersAndShipmentsTypes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onPageChange = (newPage) => {
    setPage(newPage);
    fetchOrdersAndShipmentsTypes(newPage, limit);
  };

  const onItemsPerPageChange = (newLimit) => {
    setLimit(newLimit);
    setPage(1);
    fetchOrdersAndShipmentsTypes(1, newLimit);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="All orders"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="rounded-xl bg-white shadow-xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex justify-between items-center px-4 sm:px-6 h-16 bg-[#CED2E7] shrink-0">
          <h2 className="text-lg sm:text-xl font-semibold text-black">Order and Shipping Table</h2>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="p-1 hover:bg-white/40 rounded-lg">
            <IoMdClose size={26} />
          </button>
        </div>
        <div className="overflow-auto p-3 sm:p-4 flex-1">
          <Table data={data || []} columns={columns || []} emptyMessage="No orders found." />
        </div>
        <div className="shrink-0">
          <Pagination
            currentPage={ordersAndShipments?.data?.pagination?.currentPage || page}
            totalPages={ordersAndShipments?.data?.pagination?.totalPages || 1}
            totalItems={ordersAndShipments?.data?.pagination?.totalItems || (data?.length || 0)}
            itemsPerPage={limit}
            onPageChange={onPageChange}
            onItemsPerPageChange={onItemsPerPageChange}
          />
        </div>
      </div>
    </div>
  );
};

export default AllOrders;
