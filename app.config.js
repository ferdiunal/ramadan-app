module.exports = ({ config }) => {
  const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (apiKey) {
    config.plugins.push(["react-native-maps", { androidGoogleMapsApiKey: apiKey }]);
  }
  return config;
};
