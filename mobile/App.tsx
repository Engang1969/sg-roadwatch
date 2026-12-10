import { useEffect, useState } from "react";
import {
  View,
  StyleSheet,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import axios from "axios";

const getPinColor = (type: string) => {
  switch (type) {
    case "Accident":
      return "red";

    case "Vehicle breakdown":
      return "orange";

    case "Roadwork":
      return "blue";

    case "Obstacle":
      return "purple";

    case "Heavy Traffic":
      return "yellow";

    default:
      return "green";
  }
};

export default function App() {
  const [incidents, setIncidents] = useState<any[]>([]);
  const [cameras, setCameras] = useState<any[]>([]);
  const [selectedCamera, setSelectedCamera] = useState<any>(null);
  const [showExpressways, setShowExpressways] = useState(false);

  const accidents = incidents.filter(
    (i) => i.Type === "Accident"
  ).length;

  const breakdowns = incidents.filter(
    (i) => i.Type === "Vehicle breakdown"
  ).length;

  const roadworks = incidents.filter(
    (i) => i.Type === "Roadwork"
  ).length;

  const heavyTraffic = incidents.filter(
    (i) => i.Type === "Heavy Traffic"
  ).length;
const expressways = [
  "PIE",
  "CTE",
  "AYE",
  "BKE",
  "ECP",
  "KPE",
  "TPE",
  "SLE",
  "KJE",
];

const expresswayStatus = expressways.map((road) => {
  const related = incidents.filter(
    (i) =>
      i.Message &&
      i.Message.toUpperCase().includes(road)
  );

  if (
    related.some((i) => i.Type === "Heavy Traffic")
  ) {
    return {
      road,
      status: "🔴 Heavy Traffic",
    };
  }

  if (
    related.some((i) => i.Type === "Accident")
  ) {
    return {
      road,
      status: "🟠 Accident",
    };
  }

  if (
    related.some((i) => i.Type === "Roadwork")
  ) {
    return {
      road,
      status: "🟡 Road Works",
    };
  }

  return {
    road,
    status: "🟢 Normal",
  };
});



  useEffect(() => {
    loadIncidents();
    loadCameras();

    const interval = setInterval(() => {
      loadIncidents();
      loadCameras();
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const loadIncidents = async () => {
    try {
      const response = await axios.get(
        "http://192.168.86.42:3000/api/incidents"
      );

      setIncidents(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const loadCameras = async () => {
    try {
      const response = await axios.get(
        "http://192.168.86.42:3000/api/cameras"
      );

      setCameras(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.dashboard}>
        <Text style={styles.stat}>🚨 {accidents}</Text>
        <Text style={styles.stat}>🚗 {breakdowns}</Text>
        <Text style={styles.stat}>🚧 {roadworks}</Text>
        <Text style={styles.stat}>🚦 {heavyTraffic}</Text>
        <Text style={styles.stat}>📷 {cameras.length}</Text>
      </View>

<View style={styles.expresswayPanel}>
  <Text
    style={styles.expresswayTitle}
    onPress={() =>
      setShowExpressways(!showExpressways)
    }
  >
    🚦 Expressway Status {showExpressways ? "▲" : "▼"}
  </Text>

  {showExpressways &&
    expresswayStatus.map((item) => (
      <Text
        key={item.road}
        style={styles.expresswayText}
      >
        {item.road}: {item.status}
      </Text>
    ))}
</View>

      <MapView
        style={styles.map}
        initialRegion={{
          latitude: 1.3521,
          longitude: 103.8198,
          latitudeDelta: 0.15,
          longitudeDelta: 0.15,
        }}
      >
        {incidents.map((incident, index) => (
          <Marker
            key={`incident-${index}`}
            pinColor={getPinColor(incident.Type)}
            coordinate={{
              latitude: Number(incident.Latitude),
              longitude: Number(incident.Longitude),
            }}
            title={incident.Type}
            description={incident.Message}
          />
        ))}

        {cameras.map((camera, index) => (
          <Marker
            key={`camera-${index}`}
            pinColor="black"
            coordinate={{
              latitude: Number(camera.Latitude),
              longitude: Number(camera.Longitude),
            }}
            title={`📷 Camera ${camera.CameraID}`}
            description="Tap to view camera"
            onPress={() => setSelectedCamera(camera)}
          />
        ))}
      </MapView>

      {selectedCamera && (
        <View style={styles.preview}>
          <View
  style={{
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  }}
>
  <Text style={styles.previewTitle}>
    📷 Camera {selectedCamera.CameraID}
  </Text>

  <Text
    onPress={() => setSelectedCamera(null)}
    style={{
      color: "red",
      fontWeight: "bold",
      fontSize: 16,
    }}
  >
    ✕ Close
  </Text>
</View>

          <Image
            source={{ uri: selectedCamera.ImageLink }}
            style={styles.image}
            resizeMode="cover"
          />
        </View>
      )}

      <View style={styles.cameraStrip}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          {cameras.map((camera, index) => (
            <View
              key={index}
              style={styles.cameraCard}
            >
              <Text style={styles.cameraTitle}>
                📷 {camera.CameraID}
              </Text>

              <Image
                source={{ uri: camera.ImageLink }}
                style={styles.cameraThumbnail}
              />
            </View>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  dashboard: {
    position: "absolute",
    top: 60,
    left: 10,
    right: 10,
    zIndex: 1000,
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "white",
    borderRadius: 12,
    padding: 12,
    elevation: 5,
  },

  stat: {
    fontSize: 16,
    fontWeight: "bold",
  },

  map: {
    flex: 1,
  },

  preview: {
    position: "absolute",
    left: 10,
    right: 10,
    bottom: 150,
    backgroundColor: "white",
    borderRadius: 12,
    padding: 10,
    elevation: 10,
  },

  previewTitle: {
    fontWeight: "bold",
    marginBottom: 8,
  },

  image: {
    width: "100%",
    height: 220,
    borderRadius: 10,
  },

  cameraStrip: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "white",
    paddingVertical: 10,
  },

  cameraCard: {
    width: 200,
    marginHorizontal: 8,
  },

  cameraTitle: {
    fontWeight: "bold",
    marginBottom: 4,
  },

  cameraThumbnail: {
    width: 200,
    height: 120,
    borderRadius: 8,
  },
expresswayPanel: {
  position: "absolute",
  top: 110,
  left: 10,
  width: 180,
  backgroundColor: "white",
  borderRadius: 12,
  padding: 10,
  zIndex: 999,
  elevation: 5,
},

expresswayTitle: {
  fontWeight: "bold",
  marginBottom: 6,
},

expresswayText: {
  fontSize: 12,
  marginBottom: 2,
},

});