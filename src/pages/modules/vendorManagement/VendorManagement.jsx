import { useEffect, useState } from "react";
import { FaSearch } from "react-icons/fa";
import Dialog from "../../../components/Dialog/Dialog";
import useVendor from "../../../hooks/vendor/useVendor";
import Pagination from "../../../components/common/Pagination";
import Table from "../../../components/common/Table";
import Button from "../../../components/common/Button";
import BreadCrumb from "../../../components/common/BreadCrumb";
import { useTheme } from "../../../hooks/theme/useTheme";

const VendorManagement = () => {
  const { theme } = useTheme();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);

  const { loading, fetchVendorDetails, fetchVendorAllDetails, vendorAllDetails } = useVendor();

  useEffect(() => {
    fetchVendorAllDetails(page, limit, search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, search]);

  const vendors = vendorAllDetails?.data?.vendors || [];
  const pagination = vendorAllDetails?.data?.pagination;

  const openCreateDialog = () => {
    setEditingVendor(null);
    setIsDialogOpen(true);
  };

  const openEditDialog = async (id) => {
    const res = await fetchVendorDetails(id);
    if (res) {
      setEditingVendor(res);
      setIsDialogOpen(true);
    }
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingVendor(null);
    fetchVendorAllDetails(page, limit, search);
  };

  const columns = [
    {
      field: "vendorId",
      header: "Vendor ID",
      sortable: true,
      body: (row) => row?.vendorId || "-",
    },
    {
      field: "vendorName",
      header: "Vendor Name",
      sortable: true,
      body: (row) => row?.vendorName || "-",
    },
    {
      field: "contactNumber",
      header: "Contact Number",
      body: (row) => row?.contactNumber || "-",
    },
    {
      field: "category",
      header: "Category",
      sortable: true,
      body: (row) => row?.category || "-",
    },
    {
      field: "_id",
      header: "Action",
      body: (row) => (
        <Button
          label="View Details"
          variant="primary"
          className="!py-1.5 !px-3 !text-sm whitespace-nowrap"
          onClick={() => openEditDialog(row?._id)}
        />
      ),
    },
  ];

  return (
    <div className="w-full space-y-4">
      <BreadCrumb paths={[{ label: "Vendor Management" }]} />

      <div
        className="rounded-2xl border p-4 sm:p-5 shadow-sm"
        style={{
          backgroundColor: theme?.cardBg || "#FFFFFF",
          borderColor: theme?.cardBorder || "#E5EAF0",
        }}
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1
              className="text-xl sm:text-2xl font-bold"
              style={{ color: theme?.pageTitle || "#17365D" }}
            >
              Vendors Management
            </h1>
            <p className="text-sm mt-1" style={{ color: theme?.pageDescription || "#64748B" }}>
              View, search and manage all vendors.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
            <div className="relative w-full sm:w-72">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
              <input
                type="text"
                name="vendorName"
                aria-label="Search by vendor name"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by Vendor Name"
                className="w-full rounded-lg border bg-white pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2"
                style={{
                  borderColor: theme?.inputBorder || "#CBD5E1",
                  color: theme?.inputText || "#334155",
                  "--tw-ring-color": theme?.focusRing || "#4FA8E533",
                }}
              />
            </div>
            <Button
              label="Create Vendor"
              icon="pi pi-plus"
              variant="primary"
              className="whitespace-nowrap"
              onClick={openCreateDialog}
            />
          </div>
        </div>
      </div>

      <div
        className="rounded-2xl border p-4 sm:p-5 shadow-sm"
        style={{
          backgroundColor: theme?.cardBg || "#FFFFFF",
          borderColor: theme?.cardBorder || "#E5EAF0",
        }}
      >
        <Table
          data={vendors}
          columns={columns}
          loading={loading}
          emptyMessage={search ? "No vendors match your search." : "No vendors found."}
        />

        <div className="mt-4">
          <Pagination
            currentPage={pagination?.currentPage || 1}
            totalPages={pagination?.totalPages || 1}
            totalItems={pagination?.totalItems || vendors.length}
            itemsPerPage={limit}
            showRowPerPage
            onPageChange={(newPage) => setPage(newPage)}
            onItemsPerPageChange={(newLimit) => {
              setLimit(newLimit);
              setPage(1);
            }}
          />
        </div>
      </div>

      {isDialogOpen && (
        <Dialog
          key={editingVendor?.vendor?._id || "create"}
          vendo={editingVendor}
          openDialog={isDialogOpen}
          closeDialog={closeDialog}
        />
      )}
    </div>
  );
};

export default VendorManagement;
