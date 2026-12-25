import locations from "../backend/seeds/locations.json";

export type LocationSelection = { provinceId: string; cityId: string };

export type IranCity = {
  id: string;
  name: string;
  lat: number;
  lng: number;
};

export type IranProvince = {
  id: string;
  name: string;
  cities: readonly IranCity[];
};

// Local selection of provincial capitals and other cities, with Persian labels.
// Coordinates and provincial assignments adapted from GeoNames (CC BY 4.0).
// https://download.geonames.org/export/dump/IR.zip
// https://www.geonames.org/IR/administrative-division-iran.html
// https://creativecommons.org/licenses/by/4.0/
export const provinces: readonly IranProvince[] = locations;

export function findProvince(id: string) {
  return provinces.find((province) => province.id === id);
}

export function findCity(provinceId: string, cityId: string) {
  return findProvince(provinceId)?.cities.find((city) => city.id === cityId);
}
