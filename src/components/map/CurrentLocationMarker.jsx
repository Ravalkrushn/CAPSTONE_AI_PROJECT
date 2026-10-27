import React, { useEffect, useState } from 'react';
import { Marker, Popup, useMap } from 'react-leaflet';

export default function CurrentLocationMarker() {
  const [position, setPosition] = useState(null);
  const map = useMap();

  useEffect(() => {
    map.locate().on("locationfound", function (e) {
      setPosition(e.latlng);
    });
  }, [map]);

  return position === null ? null : (
    <Marker position={position}>
      <Popup>Your Current Location</Popup>
    </Marker>
  );
}
