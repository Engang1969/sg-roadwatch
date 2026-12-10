import axios from "axios";

export async function getTrafficCameras() {
  const response = await axios.get(
    "https://datamall2.mytransport.sg/ltaodataservice/Traffic-Imagesv2",
    {
      headers: {
        AccountKey: process.env.LTA_ACCOUNT_KEY,
        accept: "application/json",
      },
    }
  );

  return response.data.value;
}