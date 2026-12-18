import { useState } from "react";
import { useRecoilState } from "recoil";
import conf from "../../../config/index";
import useFetch from "../../../hooks/useFetch";
import { toast } from "react-toastify";
import {
  unitsListAtom,
  unitByIdAtom,
  uqcListAtom,
  unitsDropdownAtom,
  simpleUnitsAtom,
} from "../../../state/inventory/unitsOfMeasurementState";

const getDropdownList = (res) => {
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  return [];
};

export const useUnitsOfMeasurement = () => {
  const [fetchData] = useFetch();
  const [loading, setLoading] = useState(false);
  const [unitsList, setUnitsList] = useRecoilState(unitsListAtom);
  const [unitById, setUnitById] = useRecoilState(unitByIdAtom);
  const [uqcList, setUqcList] = useRecoilState(uqcListAtom);
  const [unitsDropdown, setUnitsDropdown] = useRecoilState(unitsDropdownAtom);
  const [simpleUnits, setSimpleUnits] = useRecoilState(simpleUnitsAtom);

  const fetchUnitsList = async (page = 1, limit = 10, searchTerm = "") => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(searchTerm && { search: searchTerm }),
      });

      const res = await fetchData({
        method: "GET",
        url: `${conf.apiBaseUrl}units?${params}`,
      });

      if (res) {
        setUnitsList(res);
      }
    } catch (error) {
      console.error("Error while fetching Units List:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUnitById = async (id) => {
    setLoading(true);
    try {
      const res = await fetchData({
        method: "GET",
        url: `${conf.apiBaseUrl}units/${id}`,
      });
      const unit = res?.data ?? res ?? null;
      if (unit) {
        setUnitById(unit);
      }
      return unit;
    } catch (error) {
      console.error("Error while fetching Unit by ID:", error);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const createUnit = async (data) => {
    setLoading(true);
    try {
      const res = await fetchData({
        method: "POST",
        url: `${conf.apiBaseUrl}units`,
        data: data,
      });
      if (res?.success) {
        toast.success(res?.message || "Unit created");
        return true;
      }
      throw new Error(res?.message || "Failed to create unit");
    } catch (error) {
      console.error("Error creating Unit:", error);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "An unexpected error occurred";
      toast.error(errorMessage);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateUnit = async (id, data) => {
    setLoading(true);
    try {
      const res = await fetchData({
        method: "PUT",
        url: `${conf.apiBaseUrl}units/${id}`,
        data: data,
      });
      if (res?.success) {
        toast.success(res?.message || "Unit updated");
        return true;
      }
      throw new Error(res?.message || "Failed to update unit");
    } catch (error) {
      console.error("Error updating Unit:", error);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "An unexpected error occurred";
      toast.error(errorMessage);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const fetchUqcList = async () => {
    setLoading(true);
    try {
      const res = await fetchData({
        method: "GET",
        url: `${conf.apiBaseUrl}units/uqc-list`,
      });
      if (res) {
        setUqcList(getDropdownList(res));
      }
    } catch (error) {
      console.error("Error while fetching UQC List:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUnitsDropdown = async () => {
    setLoading(true);
    try {
      const res = await fetchData({
        method: "GET",
        url: `${conf.apiBaseUrl}units/dropdown`,
      });
      if (res) {
        setUnitsDropdown(getDropdownList(res));
      }
    } catch (error) {
      console.error("Error while fetching Units Dropdown:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSimpleUnits = async () => {
    setLoading(true);
    try {
      const res = await fetchData({
        method: "GET",
        url: `${conf.apiBaseUrl}units/simple-units`,
      });
      if (res) {
        setSimpleUnits(getDropdownList(res));
      }
    } catch (error) {
      console.error("Error while fetching Simple Units:", error);
    } finally {
      setLoading(false);
    }
  };

  const resetUnitById = () => {
    setUnitById(null);
  };

  return {
    loading,
    unitsList,
    unitById,
    uqcList,
    unitsDropdown,
    simpleUnits,
    fetchUnitsList,
    fetchUnitById,
    createUnit,
    updateUnit,
    fetchUqcList,
    fetchUnitsDropdown,
    fetchSimpleUnits,
    resetUnitById,
  };
};

export default useUnitsOfMeasurement;
