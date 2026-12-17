import { useRecoilState } from "recoil";
import conf from "../../config/index";
import { useState, useMemo } from "react";
import useFetch from "../useFetch";
import { debounce } from "lodash";
import {
  topSellingProductsAtom,
  ReplenishmentProductByIdAtom,
} from "../../state/replenishment/replenishmentState";
import { toast } from "react-toastify";
const useReplenishment = () => {
  const [fetchData] = useFetch();
  const [loading, setLoading] = useState(false);
  const [topSellingProducts, setTopSellingProducts] = useRecoilState(
    topSellingProductsAtom
  );
  const [replenishmentProductById, setReplenishmentProductById] =
    useRecoilState(ReplenishmentProductByIdAtom);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchTopSellingProducts = useMemo(
    () => debounce(async () => {
      setLoading(true);
      try {
        const res = await fetchData({
          method: "GET",
          url: `${conf.apiBaseUrl}replenishment/getTopSellingProducts?productName=${searchTerm}`,
        });
        if (res) {
          setTopSellingProducts(res);
        }
      } catch (error) {
        console.error("Error fetching top selling products:", error);
      } finally {
        setLoading(false);
      }
    }, 500),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fetchData and recoil setter are stable
    [searchTerm]
  );

  const fetchReplenishmentProductById = async (id) => {
    setLoading(true);
    try {
      const res = await fetchData({
        method: "GET",
        url: `${conf.apiBaseUrl}replenishment/getReplenishmentProductById/${id}`,
      });
      if (res) {
        setReplenishmentProductById(res);
      }
      return res || null;
    } catch (error) {
      console.error("Error fetching replenishment product:", error);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const createReplenishment = async (data) => {
    setLoading(true);
    try {
      const res = await fetchData({
        method: "POST",
        url: `${conf.apiBaseUrl}replenishment/AddNewReplenishment`,
        data: data,
      });
      if (res) {
        toast.success(res?.message || "Replenishment created successfully.");
      }
      return res || null;
    } catch (error) {
      console.error("Error creating replenishment:", error);
      toast.error(error?.message || "Failed to create replenishment.");
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    fetchTopSellingProducts,
    fetchReplenishmentProductById,
    createReplenishment,
    loading,
    topSellingProducts,
    replenishmentProductById,
    setSearchTerm,
    searchTerm,
  };
};
export default useReplenishment;
