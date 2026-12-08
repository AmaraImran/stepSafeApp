# Safe Walk

A personal safety app built with React Native and Expo. It helps users find nearby police stations and hospitals, see their location and contact people they trust.

## Features

- **Sign up and login:** create an account, log in and log out.
- **SOS message:** prepares an SMS with your location for your emergency contacts. Start it with a button, or shake the phone while the SOS screen is open.
- **Emergency calls:** call your first saved contact, 15 (Police) or 1122 (Rescue).
- **Nearby safe spots:** shows police stations and hospitals within 2 km on a map, nearest first (straight-line distance), with walking directions in Google Maps. Recent results are saved and reused within 1 km of where they were fetched.
- **My location:** shows a live marker, GPS accuracy and a nearby address. You can recenter the map or share your current location.
- **Emergency contacts:** add, edit and delete contacts, or import them from your phone with name and number search.
- **Profile:** change your name and photo, or log out.

## Screenshots

<p>
  <img src="screenshots/sos.png" width="200" alt="SOS screen" />
  <img src="screenshots/safe-spots.png" width="200" alt="Safe spots map" />
  <img src="screenshots/contacts.png" width="200" alt="Emergency contacts screen" />
  <img src="screenshots/addcontacts.png" width="200" alt="ADD contacts screen" />
</p>

## Tech Stack

- React Native and Expo
- React Navigation
- Leaflet with OpenStreetMap tiles, shown in a WebView
- Geoapify Places API
- AsyncStorage
- Expo modules: Location, SMS, Sensors, Contacts and Image Picker

## Getting Started

### Requirements

- Node.js (a version supported by your Expo SDK)
- A physical phone for testing SMS, calls, shake detection and GPS
- A [Geoapify](https://www.geoapify.com/) API key

### Installation

From the project folder, install the dependencies:

```bash
npm install
```

If a package used by the screens is missing from `package.json`, add it:

```bash
npx expo install expo-location expo-sms expo-sensors expo-contacts expo-image-picker @react-native-async-storage/async-storage react-native-webview @expo/vector-icons
npx expo install @react-navigation/native react-native-vector-icons
```

`react-native-vector-icons` may need extra native setup, depending on your project.

### Environment Variables

Create a `.env` file in the project root:

```env
EXPO_PUBLIC_GEOAPIFY_KEY=your_api_key_here
```

Add `.env` to `.gitignore`. Variables starting with `EXPO_PUBLIC_` are included in the app and can be extracted. For production, keep the key on a backend that makes the Geoapify requests.

### Run

```bash
npx expo start -c
```

## Permissions

| Permission or sensor | Used for |
|---|---|
| Location | Map, nearby places, SOS message and location sharing |
| Contacts | Importing emergency contacts |
| Photos | Choosing a profile picture |
| Motion sensor | Shake detection |

Standalone builds may need extra permission settings in the Expo app config.

## Good to Know

- You may need to press **Send** in your SMS app to send an SOS. Shake detection is intended for use while the SOS screen is open.
- Location sharing sends a one-time link, not live tracking.
- Fresh place results need internet, and place data may be incomplete or outdated.
- Phone validation and emergency numbers are set up for Pakistan. Check that 1122 serves your area.

## Future Work

- **Safe Walk timer:** set an arrival time, confirm "I'm safe", and get a prompt to alert a contact if you don't.
- **Automatic alerts and live tracking:** use a backend to alert contacts and share live location.
- **Background safety features:** explore shake detection and tracking when the app is not on screen.
- **Faster, more dependable safe spots:** serve checked place data from our own backend.
- **Secure API access:** move the Geoapify key to the backend.
- **Profile sync:** save the name and photo to a server.

## Privacy

The app handles location and contact details. Location is sent to Geoapify for place searches. Map content loads from OpenStreetMap and unpkg, and address lookup may use the phone platform's geocoding service. SOS messages, location sharing and directions pass location to the apps you use for them.

## Testing

- Test SOS only with your own number or a consenting contact's number.
- Do not place test calls to emergency numbers.
- Try the app with GPS off, location permission denied and no internet.

## Attribution

Place search is powered by [Geoapify](https://www.geoapify.com/). Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

> **Disclaimer:** This app is a support tool and does not guarantee safety or emergency help. In an emergency, contact emergency services directly.
