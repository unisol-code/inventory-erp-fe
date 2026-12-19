import { useState } from "react";
import { useRecoilState } from "recoil";
import conf from "../../../config/index";
import useFetch from "../../../hooks/useFetch";
import { toast } from "react-toastify";
import {
  stockItemsListAtom,
  stockItemByIdAtom,
} from "../../../state/inventory/stockItemState";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

export const useStockManagment = () => {
  const [fetchData] = useFetch();
  const [loading, setLoading] = useState(false);
  const [stockItemsList, setStockItemsList] = useRecoilState(
    stockItemsListAtom
  );
  const [stockItemById, setStockItemById] =
    useRecoilState(stockItemByIdAtom);

  const fetchStockItems = async (page = 1, limit = 10, productName = "") => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(productName && { productName }),
      });

      const res = await fetchData({
        method: "GET",
        url: `${conf.apiBaseUrl}products/getProducts?${params}`,
      });

      if (res) {
        setStockItemsList(res);
      }
    } catch (error) {
      console.error("Error while fetching Stock Items List:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStockItemById = async (id) => {
    setLoading(true);
    try {
      const res = await fetchData({
        method: "GET",
        url: `${conf.apiBaseUrl}products/getProductById/${id}`,
      });
      const item = res?.data ?? res?.product ?? res ?? null;
      if (item) {
        setStockItemById(item);
      }
      return item;
    } catch (error) {
      console.error("Error while fetching Stock Item by ID:", error);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const createStockItem = async (data) => {
    setLoading(true);
    try {
      const res = await fetchData({
        method: "POST",
        url: `${conf.apiBaseUrl}products/createProduct`,
        data: data,
      });
      if (res?.success) {
        toast.success(res?.message || "Stock item created");
        return true;
      }
      throw new Error(res?.message || "Failed to create stock item");
    } catch (error) {
      console.error("Error creating Stock Item:", error);
      toast.error(getErrorMessage(error, "An unexpected error occurred"));
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateStockItem = async (id, data) => {
    setLoading(true);
    try {
      const res = await fetchData({
        method: "PUT",
        url: `${conf.apiBaseUrl}products/updateProduct/${id}`,
        data: data,
      });
      if (res?.success) {
        toast.success(res?.message || "Stock item updated");
        return true;
      }
      throw new Error(res?.message || "Failed to update stock item");
    } catch (error) {
      console.error("Error updating Stock Item:", error);
      toast.error(getErrorMessage(error, "An unexpected error occurred"));
      return false;
    } finally {
      setLoading(false);
    }
  };

  const resetStockItemById = () => {
    setStockItemById(null);
  };

  const fetchWarehouseDropdown = async () => {
    try {
      const res = await fetchData({
        method: "GET",
        url: `${conf.apiBaseUrl}warehouse/dropdown`,
      });
      return res?.data ?? res ?? [];
    } catch (error) {
      console.error("Error fetching Warehouse Dropdown:", error);
      return [];
    }
  };

  const fetchVendorDropdown = async () => {
    try {
      const res = await fetchData({
        method: "GET",
        url: `${conf.apiBaseUrl}vendor/dropdown`,
      });
      return res?.data ?? res ?? [];
    } catch (error) {
      console.error("Error fetching Vendor Dropdown:", error);
      return [];
    }
  };

  return {
    loading,
    stockItemsList,
    stockItemById,
    fetchStockItems,
    fetchStockItemById,
    createStockItem,
    updateStockItem,
    resetStockItemById,
    fetchWarehouseDropdown,
    fetchVendorDropdown,
  };
};

export default useStockManagment;
