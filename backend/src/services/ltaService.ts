import axios from "axios";

export async function getTrafficIncidents() {
  const response = await axios.get(
    "https://datamall2.mytransport.sg/ltaodataservice/TrafficIncidents",
    {
      headers: {
        AccountKey: process.env.LTA_ACCOUNT_KEY,
        accept: "application/json",
      },
    }
  );

  return response.data.value;
}