import { useState } from "react";
import { useRecoilState } from "recoil";
import conf from "../../../config/index";
import useFetch from "../../../hooks/useFetch";
import { toast } from "react-toastify";
import {
  stockGroupListAtom,
  stockGroupByIdAtom,
  stockGroupDropdownAtom,
} from "../../../state/inventory/stockGroupState";

export const useStockGroup = () => {
  const [fetchData] = useFetch();
  const [loading, setLoading] = useState(false);
  const [stockGroupList, setStockGroupList] = useRecoilState(stockGroupListAtom);
  const [stockGroupDetails, setStockGroupDetails] =
    useRecoilState(stockGroupByIdAtom);
  const [stockGroupDropdown, setStockGroupDropdown] = useRecoilState(
    stockGroupDropdownAtom
  );

  const fetchStockGroupList = async (page = 1, limit = 10, search = "") => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page,
        limit: limit,
        search: search,
      });

      const res = await fetchData({
        method: "GET",
        url: `${conf.apiBaseUrl}stock-groups?${params}`,
      });

      if (res) {
        setStockGroupList(res?.data ?? res);
      }
    } catch (error) {
      console.error("Error while fetching Stock Group List:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStockGroupById = async (id) => {
    setLoading(true);
    try {
      const res = await fetchData({
        method: "GET",
        url: `${conf.apiBaseUrl}stock-groups/${id}`,
      });
      if (res) {
        const item = res?.data ?? res;
        setStockGroupDetails(item);
        return item;
      }
      return null;
    } catch (error) {
      console.error("Error while fetching Stock Group by ID:", error);
    } finally {
      setLoading(false);
    }
  };

  const createStockGroup = async (data, onRefresh) => {
    setLoading(true);
    try {
      const response = await fetchData({
        method: "POST",
        url: `${conf.apiBaseUrl}stock-groups`,
        data: data,
      });
      if (response?.success) {
        toast.success(response?.message || "Stock Group created");
        if (onRefresh) onRefresh();
      } else {
        throw new Error(response?.message || "Failed to create stock group");
      }
    } catch (error) {
      console.error("Error creating Stock Group:", error);
      const errorMessage =
        error?.response?.data?.message || "An unexpected error occurred";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateStockGroup = async (id, data, onRefresh) => {
    setLoading(true);
    try {
      const res = await fetchData({
        method: "PUT",
        url: `${conf.apiBaseUrl}stock-groups/${id}`,
        data: data,
      });
      if (res?.success) {
        toast.success(res?.message || "Stock Group updated");
        if (onRefresh) onRefresh();
      } else {
        throw new Error(res?.message || "Failed to update stock group");
      }
    } catch (error) {
      console.error("Error updating Stock Group:", error);
      const errorMessage =
        error?.response?.data?.message || "An unexpected error occurred";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const fetchStockGroupDropdown = async () => {
    setLoading(true);
    try {
      const res = await fetchData({
        method: "GET",
        url: `${conf.apiBaseUrl}stock-groups/dropdown`,
      });
      if (res) {
        setStockGroupDropdown(res?.data ?? res);
      }
    } catch (error) {
      console.error("Error while fetching Stock Group Dropdown:", error);
    } finally {
      setLoading(false);
    }
  };

  const resetStockGroup = () => {
    setStockGroupDetails(null);
  };

  return {
    loading,
    stockGroupList,
    stockGroupDetails,
    stockGroupDropdown,
    fetchStockGroupList,
    fetchStockGroupById,
    createStockGroup,
    updateStockGroup,
    fetchStockGroupDropdown,
    resetStockGroup,
  };
};
