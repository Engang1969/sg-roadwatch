import axios from "axios";

export async function searchLocation(searchVal: string) {
  const response = await axios.get(
    `${process.env.ONEMAP_BASE_URL}/api/common/elastic/search`,
    {
      params: {
        searchVal,
        returnGeom: "Y",
        getAddrDetails: "Y",
        pageNum: 1,
      },
    }
  );

  return response.data.results;
}