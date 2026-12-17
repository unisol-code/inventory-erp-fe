import { useState } from "react";
import Table from "../common/Table";
import { IoMdClose } from "react-icons/io";
import Pagination from "../../components/common/Pagination";

const AllShipmentList = ({ data, columns, onClose }) => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const onPageChange = (newPage) => {
    setPage(newPage);
  };

  const onItemsPerPageChange = (newLimit) => {
    setLimit(newLimit);
    setPage(1);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="All shipments"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="rounded-xl bg-white shadow-xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex justify-between items-center px-4 sm:px-6 h-16 bg-[#CED2E7] shrink-0">
          <h2 className="text-lg sm:text-xl font-semibold text-black">Shipment List</h2>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="p-1 hover:bg-white/40 rounded-lg">
            <IoMdClose size={26} />
          </button>
        </div>
        <div className="overflow-auto p-3 sm:p-4 flex-1">
          <Table data={data || []} columns={columns || []} emptyMessage="No shipments found." />
        </div>
        <div className="shrink-0">
          <Pagination
            currentPage={page}
            totalPages={Math.max(1, Math.ceil((data?.length || 0) / limit))}
            totalItems={data?.length || 0}
            itemsPerPage={limit}
            onPageChange={onPageChange}
            onItemsPerPageChange={onItemsPerPageChange}
          />
        </div>
      </div>
    </div>
  );
};

export default AllShipmentList;
