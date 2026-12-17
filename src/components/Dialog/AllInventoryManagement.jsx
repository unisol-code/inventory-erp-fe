import { useEffect, useState } from "react";
import Table from "../common/Table";
import { IoMdClose } from "react-icons/io";
import Pagination from "../../components/common/Pagination";
import useWarehouseManagement from "../../hooks/warehouseManagement/useWarehouseManagement";

const AllInventoryManagement = ({ data, columns, onClose }) => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const { fetchinventoryManagement, inventoryManagement } = useWarehouseManagement();

  useEffect(() => {
    fetchinventoryManagement();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onPageChange = (newPage) => {
    setPage(newPage);
    fetchinventoryManagement(newPage, limit);
  };

  const onItemsPerPageChange = (newLimit) => {
    setLimit(newLimit);
    setPage(1);
    fetchinventoryManagement(1, newLimit);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="All inventory"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="rounded-xl bg-white shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex justify-between items-center px-4 sm:px-6 h-16 bg-[#CED2E7] shrink-0">
          <h2 className="text-lg sm:text-xl font-semibold text-black">Inventory Management</h2>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="p-1 hover:bg-white/40 rounded-lg">
            <IoMdClose size={26} />
          </button>
        </div>
        <div className="overflow-auto p-3 sm:p-4 flex-1">
          <Table data={data || []} columns={columns || []} emptyMessage="No inventory found." />
        </div>
        <div className="shrink-0">
          <Pagination
            currentPage={inventoryManagement?.data?.pagination?.currentPage || page}
            totalPages={inventoryManagement?.data?.pagination?.totalPages || 1}
            totalItems={inventoryManagement?.data?.pagination?.totalItems || (data?.length || 0)}
            itemsPerPage={limit}
            onPageChange={onPageChange}
            onItemsPerPageChange={onItemsPerPageChange}
          />
        </div>
      </div>
    </div>
  );
};

export default AllInventoryManagement;
